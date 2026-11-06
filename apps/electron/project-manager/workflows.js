const crypto = require('node:crypto')
const { inspectProject } = require('./projects')

// 保存和运行都精确校验真实脚本，不接收任意命令或脚本通配符。
async function validateWorkflow(root, workflow) {
  if (!workflow || typeof workflow.name !== 'string' || !workflow.name.trim() || workflow.name.trim().length > 40 || /[\r\n\0]/.test(workflow.name)) throw new Error('流程名称需为 1-40 字，且不能换行')
  if (!Array.isArray(workflow.scripts) || !workflow.scripts.length || workflow.scripts.length > 12) throw new Error('流程需要 1-12 个脚本步骤')
  const project = await inspectProject(root)
  for (const script of workflow.scripts) {
    if (typeof script !== 'string' || !/^[\w:./@-]+$/.test(script) || !Object.hasOwn(project?.scripts || {}, script)) throw new Error(`流程脚本不存在或名称无效：${String(script)}`)
  }
  return { id: workflow.id || crypto.randomUUID(), name: workflow.name.trim(), scripts: [...workflow.scripts] }
}

// 重启只恢复历史的结束状态，不把上次进程当作当前进程，也不自动重跑。
function recoverWorkflowHistory(history) {
  let recovered = false
  for (const record of history) {
    if (!['running', 'stopping'].includes(record.state)) continue
    record.state = 'failed'
    record.error = '上次应用退出，任务流程未完成'
    record.finishedAt = new Date().toISOString()
    for (const step of record.steps) {
      if (step.state === 'running') { step.state = 'failed'; step.finishedAt = record.finishedAt }
      else if (step.state === 'pending') step.state = 'skipped'
    }
    recovered = true
  }
  return recovered
}

// 流程只编排已有任务，进程和日志继续由任务管理器统一持有。
function createWorkflowRunner({ tasks, history, save, onEvent }) {
  const active = new Map()
  let disposed = false

  // 持久化后再发布独立快照，防止页面误改记录或接收到尚未保存的结果。
  async function publish(root, record) {
    await save()
    onEvent({ type: 'workflow', root, record: structuredClone(record) })
  }

  // 每一步等待真实退出；取消可发生在保存、检查脚本或运行进程的任意阶段。
  async function execute(root, control) {
    const { record } = control
    try {
      await publish(root, record)
      for (const step of record.steps) {
        if (control.stopped) break
        step.state = 'running'
        step.startedAt = new Date().toISOString()
        await publish(root, record)
        if (control.stopped) break
        const task = await tasks.startScript(root, { script: step.script }, control.abort.signal)
        step.taskId = task.id
        if (control.stopped) tasks.stop(task.id)
        await publish(root, record)
        const result = await tasks.wait(task.id)
        Object.assign(step, { state: result.state, exitCode: result.exitCode, finishedAt: result.finishedAt })
        if (control.stopped || result.state === 'stopped') { control.stopped = true; break }
        if (result.state !== 'succeeded') throw new Error(`脚本 ${step.script} 失败，退出码 ${result.exitCode ?? '未知'}，请查看步骤日志`)
        await publish(root, record)
      }
      record.state = control.stopped ? 'stopped' : 'succeeded'
    } catch (error) {
      record.state = control.stopped ? 'stopped' : 'failed'
      record.error = control.stopped ? '' : error.message
      // 保存或启动失败时也释放已创建的当前进程，避免孤立任务继续执行。
      const step = record.steps.find(item => item.state === 'running')
      if (step?.taskId) { tasks.stop(step.taskId); await tasks.wait(step.taskId) }
    } finally {
      record.finishedAt = new Date().toISOString()
      for (const step of record.steps) {
        if (step.state === 'pending') step.state = 'skipped'
        else if (step.state === 'running') { step.state = control.stopped ? 'stopped' : 'failed'; step.finishedAt = record.finishedAt }
      }
      try { await publish(root, record) }
      finally { active.delete(root) }
    }
  }

  // 每个项目只保留一个活动流程，运行记录与方案使用独立的参数快照。
  function start(root, workflow) {
    if (disposed) throw new Error('任务流程服务已关闭')
    if (active.has(root)) throw new Error('该项目已有流程正在运行')
    const record = {
      id: crypto.randomUUID(), workflowId: workflow.id, name: workflow.name, state: 'running',
      startedAt: new Date().toISOString(), finishedAt: '', error: '',
      steps: workflow.scripts.map(script => ({ script, state: 'pending', taskId: '', exitCode: null, startedAt: '', finishedAt: '' }))
    }
    const records = history(root)
    records.unshift(record)
    records.splice(30)
    const control = { record, stopped: false, abort: new AbortController(), done: null }
    active.set(root, control)
    // 后台流程的存储错误通过事件反馈，不留下未处理的 Promise 拒绝。
    control.done = execute(root, control).catch(error => onEvent({ type: 'error', message: `任务流程保存失败：${error.message}` }))
    return structuredClone(record)
  }

  // 停止只针对这个项目当前流程的任务，重复停止和已完成记录返回 false。
  async function stop(root, id) {
    const control = active.get(root)
    if (!control || control.record.id !== id || control.record.state !== 'running') return false
    control.stopped = true
    control.abort.abort()
    control.record.state = 'stopping'
    const step = control.record.steps.find(item => item.state === 'running')
    if (step?.taskId) tasks.stop(step.taskId)
    await publish(root, control.record)
    return true
  }

  // 主进程据此阻止运行中的方案被修改，并识别隐藏项目的活动流程。
  function isRunning(root, workflowId) {
    const control = active.get(root)
    return Boolean(control && (!workflowId || control.record.workflowId === workflowId))
  }

  // 退出时先阻止后续步骤，等待当前进程和最终状态保存后再释放服务。
  async function dispose() {
    disposed = true
    const controls = [...active.entries()]
    await Promise.all(controls.map(async ([root, control]) => {
      try { await stop(root, control.record.id) }
      finally { await control.done }
    }))
  }

  return { start, stop, isRunning, dispose }
}

module.exports = { validateWorkflow, recoverWorkflowHistory, createWorkflowRunner }
