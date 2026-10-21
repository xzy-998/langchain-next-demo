/** 节点形状选项，分别表示矩形、圆角矩形、椭圆、菱形和图片。 */
export const nodeShapeOptions = [
  { value: 'rect', label: '矩形' },
  { value: 'rounded', label: '圆角矩形' },
  { value: 'ellipse', label: '椭圆' },
  { value: 'diamond', label: '菱形' },
  { value: 'image', label: '图片' },
]

/** 从 X6 线条属性反推业务连线类型。 */
function getEdgeTypeFromLine(line = {}) {
  if (line.strokeWidth >= 4) return 'bold'
  if (line.strokeDasharray === '8 5') return 'dashed'
  if (line.strokeDasharray === '2 5') return 'dotted'
  return 'solid'
}

/** 将 X6 画布状态转换成可直接作为 v-model 回载的业务模型。 */
export function getFlowEditorModel(graph) {
  const nodes = graph.getNodes().map((node) => {
    const json = node.toJSON()
    const data = { ...(json.data || {}) }
    const type = String(data.type || 'process')
    const shape = String(data.nodeShape || 'rounded')
    const imageUrl = String(json.attrs?.nodeImage?.xlinkHref || data.imageUrl || '')
    delete data.type
    delete data.nodeShape
    delete data.imageUrl
    return {
      id: String(json.id),
      label: String(json.attrs?.label?.text || ''),
      x: Number(json.position?.x || 0),
      y: Number(json.position?.y || 0),
      width: Number(json.size?.width || 160),
      height: Number(json.size?.height || 60),
      type,
      shape,
      imageUrl,
      data,
    }
  })
  const edges = graph.getEdges().map((edge) => {
    const json = edge.toJSON()
    const data = json.data || {}
    return {
      id: String(json.id),
      source: json.source,
      target: json.target,
      label: String(data.label || json.labels?.[0]?.attrs?.label?.text || ''),
      type: data.type || getEdgeTypeFromLine(json.attrs?.line || {}),
      color: String(data.color || json.attrs?.line?.stroke || '#7b8b9a'),
    }
  })
  return { nodes, edges }
}

/** 判断异步图片读取完成后原节点是否仍处于可更新状态。 */
export function canApplyNodeImage(currentGraph, uploadGraph, selectedCellId, selectedCellType, node) {
  return currentGraph === uploadGraph
    && selectedCellType === 'node'
    && selectedCellId === node.id
    && uploadGraph.getCellById(node.id) === node
}

/** 根据节点形状和尺寸生成 SVG 路径。 */
export function getNodePath(shape = 'rounded', width = 160, height = 60) {
  const safeWidth = Math.max(Number(width) || 0, 1)
  const safeHeight = Math.max(Number(height) || 0, 1)
  const halfWidth = safeWidth / 2
  const halfHeight = safeHeight / 2

  if (shape === 'rect') return `M 0 0 H ${safeWidth} V ${safeHeight} H 0 Z`
  if (shape === 'ellipse') {
    return `M 0 ${halfHeight} A ${halfWidth} ${halfHeight} 0 1 0 ${safeWidth} ${halfHeight} A ${halfWidth} ${halfHeight} 0 1 0 0 ${halfHeight} Z`
  }
  if (shape === 'diamond') {
    return `M ${halfWidth} 0 L ${safeWidth} ${halfHeight} L ${halfWidth} ${safeHeight} L 0 ${halfHeight} Z`
  }

  const radius = Math.min(12, halfWidth, halfHeight)
  return `M ${radius} 0 H ${safeWidth - radius} Q ${safeWidth} 0 ${safeWidth} ${radius} V ${safeHeight - radius} Q ${safeWidth} ${safeHeight} ${safeWidth - radius} ${safeHeight} H ${radius} Q 0 ${safeHeight} 0 ${safeHeight - radius} V ${radius} Q 0 0 ${radius} 0 Z`
}

/** 生成自定义 X6 节点的轮廓、图片和文案属性。 */
export function getNodeAttrs({
  shape = 'rounded',
  imageUrl = '',
  label = '',
  width = 160,
  height = 60,
  style = {},
}) {
  const imageVisible = shape === 'image' && Boolean(imageUrl)
  const imageHeight = Math.max(height - 34, 20)

  return {
    body: {
      d: getNodePath(shape, width, height),
      fill: imageVisible ? '#ffffff' : style.fill,
      stroke: style.stroke,
      strokeWidth: 1.5,
    },
    nodeImage: {
      x: 8,
      y: 8,
      width: Math.max(width - 16, 20),
      height: imageHeight,
      opacity: imageVisible ? 1 : 0,
      preserveAspectRatio: 'xMidYMid meet',
      xlinkHref: imageUrl,
    },
    label: {
      refX: '0%',
      refY: '0%',
      x: width / 2,
      y: imageVisible ? height - 12 : height / 2,
      text: label,
      fill: style.text,
      fontSize: 14,
      fontWeight: 600,
      textAnchor: 'middle',
      textVerticalAnchor: 'middle',
    },
  }
}
