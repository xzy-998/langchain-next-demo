// 时间处理
export const dateFormat = (originVal) =>{
  const dt = new Date(originVal)

  const y = dt.getFullYear()
  const m = (dt.getMonth() + 1 + '').padStart(2, '0')
  const d = (dt.getDate() + '').padStart(2, '0')

  const hh = (dt.getHours() + '').padStart(2, '0')
  const mm = (dt.getMinutes() + '').padStart(2, '0')
  const ss = (dt.getSeconds() + '').padStart(2, '0')

  return `${y}-${m}-${d} ${hh}:${mm}:${ss}`
}

// 打开一个新网页
export const openWindow = (url) => {
  const aTag = document.createElement('a')
  aTag.href = url
  aTag.target = '_blank'
  aTag.click()
}