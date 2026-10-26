const { parseDocument } = require('htmlparser2')

// 转义 RTF 控制字符与中文，避免协议文字被当作格式指令执行。
function escapeRtf (value) {
  // 逐字符生成换行、制表、转义或 Unicode 指令，并按原顺序合并。
  return String(value).replace(/\r\n?/g, '\n').split('').map((character) => {
    const code = character.charCodeAt(0)
    if (character === '\n') return '\\line '
    if (character === '\t') return '\\tab '
    if ('\\{}'.includes(character)) return `\\${character}`
    return code >= 32 && code <= 126 ? character : `\\u${code > 32767 ? code - 65536 : code}?`
  }).join('')
}

// 读取编辑器输出的十六进制或 RGB 颜色，其他格式不生成颜色指令。
function readColor (value = '') {
  const hex = value.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i)
  if (hex) {
    // 将三位颜色的每个分量重复一次，展开成六位十六进制颜色。
    const full = hex[1].length === 3 ? hex[1].split('').map((part) => part + part).join('') : hex[1]
    // 每两位转换为一个十进制分量，依次返回红、绿、蓝数值。
    return [0, 2, 4].map((index) => parseInt(full.slice(index, index + 2), 16))
  }
  const rgb = value.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i)
  // 将 RGB 分量转换为数值，并限制在颜色表允许的最大值以内。
  return rgb ? rgb.slice(1).map((part) => Math.min(255, Number(part))) : null
}

// 将协议编辑器支持的 HTML 转为 Windows RichEdit 可直接读取的 RTF。
function createRichLicenseRtf (html) {
  const document = parseDocument(String(html))
  const colors = []

  // 登记正文颜色，返回 RTF 颜色表索引。
  function colorIndex (value) {
    const rgb = readColor(value)
    if (!rgb) return 0
    const color = `\\red${rgb[0]}\\green${rgb[1]}\\blue${rgb[2]};`
    let index = colors.indexOf(color)
    if (index === -1) index = colors.push(color) - 1
    return index + 1
  }

  // 按声明名称读取格式，限定为当前编辑器支持的样式。
  function readStyle (node) {
    // 逐项拆分属性名与属性值，过滤不包含冒号的无效声明。
    return Object.fromEntries((node.attribs?.style || '').split(';').map((item) => {
      const index = item.indexOf(':')
      return index < 0 ? [] : [item.slice(0, index).trim().toLowerCase(), item.slice(index + 1).trim()]
    }).filter((item) => item.length === 2))
  }

  // 顺序输出子节点，沿用列表深度和表格上下文。
  function childrenRtf (node, context) {
    return (node.children || []).map((child) => nodeRtf(child, context)).join('')
  }

  // 输出常规文字、段落、标题、列表与表格；不加载图片和外部资源。
  function nodeRtf (node, context = {}) {
    if (node.type === 'text') return escapeRtf(node.data)
    if (node.type !== 'tag') return ''
    const name = node.name
    if (['script', 'style', 'img', 'iframe', 'object', 'video', 'audio'].includes(name)) return ''
    if (name === 'br') return '\\line '
    if (name === 'ul' || name === 'ol') {
      let index = Number(node.attribs.start) || 1
      // 仅遍历直接列表项，为每项生成对应层级的缩进、编号或项目符号。
      return node.children.filter((child) => child.name === 'li').map((child) => {
        const depth = (context.depth || 0) + 1
        const marker = name === 'ol' ? `${index++}.` : '\\u8226?'
        return `{\\pard\\sa100\\li${depth * 360}\\fi-240 ${marker}\\tab ${childrenRtf(child, { ...context, depth, listItem: true })}\\par}\n`
      }).join('')
    }
    if (name === 'tr') {
      // 提取当前行的普通单元格和表头单元格，保持原有列顺序。
      const cells = node.children.filter((child) => child.name === 'td' || child.name === 'th')
      // 两套安装皮肤的协议区约 440 像素，表格限制在 400 像素以内。
      const width = Math.floor(6000 / Math.max(cells.length, 1))
      const borders = '\\clbrdrt\\brdrs\\brdrw10\\clbrdrl\\brdrs\\brdrw10\\clbrdrb\\brdrs\\brdrw10\\clbrdrr\\brdrs\\brdrw10'
      // 先按列生成边框和右边界，再依次输出单元格内容及行结束指令。
      return `{\\trowd\\trgaph80 ${cells.map((cell, index) => `${borders}\\cellx${width * (index + 1)}`).join('')}\n${cells.map((cell) => `\\pard\\intbl ${childrenRtf(cell, { inTable: true })}\\cell `).join('')}\\row}\n`
    }
    const style = readStyle(node)
    let controls = ({ strong: '\\b', b: '\\b', em: '\\i', i: '\\i', u: '\\ul', s: '\\strike', del: '\\strike', sup: '\\super', sub: '\\sub' })[name] || ''
    const heading = /^h([1-6])$/.exec(name)
    if (heading) controls += `\\b\\fs${[40, 32, 28, 26, 24, 22][Number(heading[1]) - 1]}`
    const size = style['font-size']?.match(/^(\d+(?:\.\d+)?)(px|pt)$/)
    if (size) controls += `\\fs${Math.round(Math.min(72, Math.max(8, Number(size[1]) * (size[2] === 'px' ? 0.75 : 1))) * 2)}`
    if (style.color) controls += `\\cf${colorIndex(style.color)}`
    if (style['background-color']) controls += `\\highlight${colorIndex(style['background-color'])}`
    const content = childrenRtf(node, context)
    const block = heading || ['p', 'div', 'blockquote'].includes(name)
    if (block) {
      const align = ({ left: '\\ql', center: '\\qc', right: '\\qr', justify: '\\qj' })[style['text-align']] || '\\ql'
      const indent = name === 'blockquote' ? '\\li360' : ''
      if (context.listItem) return `{${controls} ${content}}`
      return `{\\pard${context.inTable ? '\\intbl' : ''}${align}${indent}\\sa120${controls} ${content}\\par}\n`
    }
    return controls ? `{${controls} ${content}}` : content
  }

  const content = childrenRtf(document, {})
  return `{\\rtf1\\ansi\\ansicpg936\\deff0{\\fonttbl{\\f0\\fnil\\fcharset134 Microsoft YaHei;}}{\\colortbl;${colors.join('')}}\\viewkind4\\uc1\\pard\\lang2052\\f0\\fs22 ${content}}`
}

module.exports = { createRichLicenseRtf }
