/**
 * 内置图标库：24×24 线性矢量图标。
 * 编辑器的图标节点、按钮、热点、标签页与界面工具栏共用同一份路径数据；
 * 导出 HTML 时运行时会把图标栅格化为纹理，不依赖任何外部图标字体或网络资源。
 */

export interface IconDef {
  name: string;
  label: string;
  category: IconCategory;
  body: string;
}

export type IconCategory = '方向' | '通用' | '数据' | '媒体' | '人物' | '教育' | '界面' | '业务';

interface RawIcon {
  label: string;
  category: IconCategory;
  body: string;
}

const RAW_ICONS: Record<string, RawIcon> = {
  // 方向
  arrowRight: { label: '右箭头', category: '方向', body: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>' },
  arrowLeft: { label: '左箭头', category: '方向', body: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>' },
  arrowUp: { label: '上箭头', category: '方向', body: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>' },
  arrowDown: { label: '下箭头', category: '方向', body: '<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>' },
  arrowUpRight: { label: '右上箭头', category: '方向', body: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>' },
  chevronRight: { label: '右尖角', category: '方向', body: '<path d="m9 6 6 6-6 6"/>' },
  chevronDown: { label: '下尖角', category: '方向', body: '<path d="m6 9 6 6 6-6"/>' },
  send: { label: '发送', category: '方向', body: '<path d="M21 3 3 10.5l7 3 3 7L21 3Z"/><path d="m10 13.5 4.5-4.5"/>' },

  // 通用
  check: { label: '对勾', category: '通用', body: '<path d="m5 12 5 5L20 7"/>' },
  close: { label: '关闭', category: '通用', body: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>' },
  plus: { label: '加号', category: '通用', body: '<path d="M12 5v14"/><path d="M5 12h14"/>' },
  minus: { label: '减号', category: '通用', body: '<path d="M5 12h14"/>' },
  star: { label: '星形', category: '通用', body: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>' },
  heart: { label: '爱心', category: '通用', body: '<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1Z"/>' },
  info: { label: '信息', category: '通用', body: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>' },
  warning: { label: '警告', category: '通用', body: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5"/><path d="M12 17h.01"/>' },
  flag: { label: '旗帜', category: '通用', body: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>' },
  trophy: { label: '奖杯', category: '通用', body: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4v1.5A3.5 3.5 0 0 0 7.5 11"/><path d="M16 6h4v1.5A3.5 3.5 0 0 1 16.5 11"/><path d="M12 13v4"/><path d="M8 20h8"/><path d="M9 17h6v3H9Z"/>' },
  bookmark: { label: '书签', category: '通用', body: '<path d="M6 3h12v18l-6-4-6 4V3Z"/>' },
  tag: { label: '标签', category: '通用', body: '<path d="M3 3h8l10 10-8 8L3 11V3Z"/><circle cx="7.5" cy="7.5" r="1.2"/>' },
  bell: { label: '铃铛', category: '通用', body: '<path d="M6 16V10a6 6 0 0 1 12 0v6l1.5 2.5h-15L6 16Z"/><path d="M10 21h4"/>' },
  search: { label: '搜索', category: '通用', body: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>' },
  settings: { label: '设置', category: '通用', body: '<path d="M4 6h10"/><path d="M18 6h2"/><circle cx="16" cy="6" r="2"/><path d="M4 12h4"/><path d="M12 12h8"/><circle cx="10" cy="12" r="2"/><path d="M4 18h12"/><circle cx="18" cy="18" r="2"/>' },
  shield: { label: '盾牌', category: '通用', body: '<path d="M12 3 4.5 6v5.2c0 4.4 3 8.2 7.5 9.8 4.5-1.6 7.5-5.4 7.5-9.8V6L12 3Z"/><path d="m9 12 2.2 2.2L15.5 10"/>' },
  lock: { label: '锁', category: '通用', body: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>' },
  key: { label: '钥匙', category: '通用', body: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9"/><path d="m17 6 3 3"/><path d="m14 9 2.5 2.5"/>' },
  link: { label: '链接', category: '通用', body: '<path d="M10 13a4.5 4.5 0 0 0 6.4 0l2.6-2.6a4.5 4.5 0 0 0-6.4-6.4L11 5.6"/><path d="M14 11a4.5 4.5 0 0 0-6.4 0L5 13.6a4.5 4.5 0 0 0 6.4 6.4l1.6-1.6"/>' },
  globe: { label: '地球', category: '通用', body: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z"/>' },
  clock: { label: '时钟', category: '通用', body: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>' },
  calendar: { label: '日历', category: '通用', body: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M3 10h18"/>' },
  refresh: { label: '刷新', category: '通用', body: '<path d="M20 11a8 8 0 0 0-14.5-4L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4L20 15"/><path d="M20 20v-5h-5"/>' },
  zap: { label: '闪电', category: '通用', body: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>' },
  sparkles: { label: '星光', category: '通用', body: '<path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>' },
  fire: { label: '火焰', category: '通用', body: '<path d="M12 22c4 0 7-2.8 7-7 0-3-2-5.5-4-7.5-.5 1.5-1.4 2.5-2.5 3C12 7 10.5 4 7 2c.5 3-2 5.5-2 10 0 5 3 10 7 10Z"/>' },
  layers: { label: '图层', category: '通用', body: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>' },
  grid: { label: '网格', category: '通用', body: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>' },
  list: { label: '列表', category: '通用', body: '<path d="M8 6h12"/><path d="M8 12h12"/><path d="M8 18h12"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/>' },
  edit: { label: '编辑', category: '通用', body: '<path d="M4 20h4l11-11-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>' },
  eye: { label: '查看', category: '通用', body: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>' },
  download: { label: '下载', category: '通用', body: '<path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>' },
  upload: { label: '上传', category: '通用', body: '<path d="M12 16V5"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/>' },
  share: { label: '分享', category: '通用', body: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5"/><path d="m8.2 13.2 7.6 4.5"/>' },

  // 数据
  chartBar: { label: '柱状图', category: '数据', body: '<path d="M4 20h16"/><path d="M7 20v-7"/><path d="M12 20V6"/><path d="M17 20v-10"/>' },
  chartLine: { label: '折线图', category: '数据', body: '<path d="M4 19h16"/><path d="m4 15 5-5 4 3 6-7"/>' },
  chartPie: { label: '饼图', category: '数据', body: '<path d="M12 3a9 9 0 1 0 9 9h-9V3Z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15V3.5Z"/>' },
  target: { label: '目标', category: '数据', body: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.6"/>' },
  database: { label: '数据库', category: '数据', body: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/><path d="M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>' },
  cpu: { label: '芯片', category: '数据', body: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4"/><path d="M15 2v4"/><path d="M9 18v4"/><path d="M15 18v4"/><path d="M2 9h4"/><path d="M2 15h4"/><path d="M18 9h4"/><path d="M18 15h4"/>' },
  cloud: { label: '云端', category: '数据', body: '<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5H7Z"/>' },

  // 媒体
  play: { label: '播放', category: '媒体', body: '<path d="M8 5v14l11-7L8 5Z"/>' },
  pause: { label: '暂停', category: '媒体', body: '<path d="M8 5v14"/><path d="M16 5v14"/>' },
  stop: { label: '停止', category: '媒体', body: '<rect x="6" y="6" width="12" height="12" rx="2"/>' },
  image: { label: '图片', category: '媒体', body: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5L6 20"/>' },
  music: { label: '音乐', category: '媒体', body: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>' },
  mic: { label: '麦克风', category: '媒体', body: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/><path d="M8.5 21h7"/>' },
  video: { label: '视频', category: '媒体', body: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>' },
  monitor: { label: '显示器', category: '媒体', body: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/><path d="M12 16v4"/>' },
  smartphone: { label: '手机', category: '媒体', body: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>' },

  // 人物
  user: { label: '用户', category: '人物', body: '<circle cx="12" cy="8" r="3.5"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>' },
  users: { label: '团队', category: '人物', body: '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c.5-3.5 3-5.5 6.5-5.5s6 2 6.5 5.5"/><path d="M16 5.2a3 3 0 0 1 0 5.6"/><path d="M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>' },
  thumbsUp: { label: '点赞', category: '人物', body: '<path d="M7 11v9H4v-9h3Z"/><path d="M7 11l4-7c1.3 0 2 .9 2 2v4h5.2a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 17 20H7"/>' },
  mail: { label: '邮件', category: '人物', body: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>' },
  message: { label: '消息', category: '人物', body: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1Z"/><path d="M8 10h8"/><path d="M8 13h5"/>' },

  // 教育
  lightbulb: { label: '灯泡', category: '教育', body: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3Z"/>' },
  book: { label: '书本', category: '教育', body: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z"/><path d="M4 19a2 2 0 0 1 2-2h14"/>' },
  graduationCap: { label: '学士帽', category: '教育', body: '<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v4c0 1.7 2.7 3 6 3s6-1.3 6-3v-4"/><path d="M22 9v5"/>' },
  leaf: { label: '叶片', category: '教育', body: '<path d="M20 4C10 4 4 9.5 4 17c0 1.3.2 2.3.5 3C12 20 20 14.5 20 4Z"/><path d="M4.5 19.5C8 14 12.5 10.5 17 8"/>' },
  sun: { label: '太阳', category: '教育', body: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5"/><path d="M12 19.5V22"/><path d="M2 12h2.5"/><path d="M19.5 12H22"/><path d="m4.9 4.9 1.8 1.8"/><path d="m17.3 17.3 1.8 1.8"/><path d="m19.1 4.9-1.8 1.8"/><path d="m6.7 17.3-1.8 1.8"/>' },
  flask: { label: '烧瓶', category: '教育', body: '<path d="M9 3h6"/><path d="M10 3v6l-5.2 9.2A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.8L14 9V3"/><path d="M7.5 15h9"/>' },
  rocket: { label: '火箭', category: '教育', body: '<path d="M12 3c3 1.5 5 4.5 5 8.5 0 2.2-.8 4.3-2 6l-3 2-3-2a9.9 9.9 0 0 1-2-6C7 7.5 9 4.5 12 3Z"/><circle cx="12" cy="10" r="1.6"/><path d="M8 16c-1.7.5-3 2-3.5 4 2-.2 3.5-.9 4.5-2"/><path d="M16 16c1.7.5 3 2 3.5 4-2-.2-3.5-.9-4.5-2"/>' },

  // 业务 / 界面
  briefcase: { label: '公文包', category: '业务', body: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2"/><path d="M3 12h18"/>' },
  home: { label: '首页', category: '业务', body: '<path d="m3 11 9-8 9 8"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>' },
  file: { label: '文件', category: '业务', body: '<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v4h4"/><path d="M9 12h6"/><path d="M9 16h6"/>' },
  folder: { label: '文件夹', category: '业务', body: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z"/>' },
  undo: { label: '撤销', category: '界面', body: '<path d="M9 7 4 12l5 5"/><path d="M4 12h10a5 5 0 0 1 5 5v1"/>' },
  redo: { label: '重做', category: '界面', body: '<path d="m15 7 5 5-5 5"/><path d="M20 12H10a5 5 0 0 0-5 5v1"/>' },
  trash: { label: '删除', category: '界面', body: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v5"/><path d="M14 11v5"/>' },
  copy: { label: '复制', category: '界面', body: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>' },
  duplicate: { label: '创建副本', category: '界面', body: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/><path d="M14 11v6"/><path d="M11 14h6"/>' },
  eyeOff: { label: '隐藏', category: '界面', body: '<path d="M3 3l18 18"/><path d="M10.6 5.8A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3.3 4.2"/><path d="M6.3 7.6A16.5 16.5 0 0 0 2.5 12s3.5 6.5 9.5 6.5c1.3 0 2.5-.2 3.6-.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>' },
  unlock: { label: '解锁', category: '界面', body: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-2"/>' },
  alignLeft: { label: '左对齐', category: '界面', body: '<path d="M4 4v16"/><rect x="7" y="6" width="12" height="4" rx="1"/><rect x="7" y="14" width="8" height="4" rx="1"/>' },
  alignCenter: { label: '水平居中', category: '界面', body: '<path d="M12 3v18"/><rect x="5" y="6" width="14" height="4" rx="1"/><rect x="8" y="14" width="8" height="4" rx="1"/>' },
  alignRight: { label: '右对齐', category: '界面', body: '<path d="M20 4v16"/><rect x="5" y="6" width="12" height="4" rx="1"/><rect x="9" y="14" width="8" height="4" rx="1"/>' },
  alignTop: { label: '顶对齐', category: '界面', body: '<path d="M4 4h16"/><rect x="6" y="7" width="4" height="12" rx="1"/><rect x="14" y="7" width="4" height="8" rx="1"/>' },
  alignMiddle: { label: '垂直居中', category: '界面', body: '<path d="M3 12h18"/><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="8" width="4" height="8" rx="1"/>' },
  alignBottom: { label: '底对齐', category: '界面', body: '<path d="M4 20h16"/><rect x="6" y="5" width="4" height="12" rx="1"/><rect x="14" y="9" width="4" height="8" rx="1"/>' },
  distributeH: { label: '水平分布', category: '界面', body: '<path d="M4 4v16"/><path d="M20 4v16"/><rect x="9" y="7" width="6" height="10" rx="1"/>' },
  distributeV: { label: '垂直分布', category: '界面', body: '<path d="M4 4h16"/><path d="M4 20h16"/><rect x="7" y="9" width="10" height="6" rx="1"/>' },
  group: { label: '成组', category: '界面', body: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' },
  zoomIn: { label: '放大', category: '界面', body: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/><path d="M11 8v6"/><path d="M8 11h6"/>' },
  zoomOut: { label: '缩小', category: '界面', body: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/><path d="M8 11h6"/>' },
  fit: { label: '适应窗口', category: '界面', body: '<path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/>' },
  save: { label: '保存', category: '界面', body: '<path d="M5 3h11l3 3v15H5V3Z"/><path d="M8 3v5h7V3"/><rect x="8" y="13" width="8" height="5"/>' },
  more: { label: '更多', category: '界面', body: '<path d="M5 12h.01"/><path d="M12 12h.01"/><path d="M19 12h.01"/>' },
  help: { label: '帮助', category: '界面', body: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8"/><path d="M12 17h.01"/>' },
  keyboard: { label: '快捷键', category: '界面', body: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01"/><path d="M10 10h.01"/><path d="M14 10h.01"/><path d="M18 10h.01"/><path d="M7 14h10"/>' },
  cursor: { label: '选择', category: '界面', body: '<path d="m5 3 14 8-6.5 1.5L10 19 5 3Z"/>' },
  text: { label: '文字', category: '界面', body: '<path d="M5 6V4h14v2"/><path d="M12 4v16"/><path d="M9 20h6"/>' },
  shapes: { label: '形状', category: '界面', body: '<circle cx="16.5" cy="7.5" r="4.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>' },
  components: { label: '组件', category: '界面', body: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="M17 13v8"/><path d="M13 17h8"/>' },
  blocks: { label: '区块', category: '界面', body: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>' },
  pages: { label: '页面', category: '界面', body: '<rect x="6" y="3" width="14" height="18" rx="2"/><path d="M3 8v11a2 2 0 0 0 2 2h3"/>' },
  drag: { label: '拖动', category: '界面', body: '<path d="M9 6h.01"/><path d="M15 6h.01"/><path d="M9 12h.01"/><path d="M15 12h.01"/><path d="M9 18h.01"/><path d="M15 18h.01"/>' },
  back: { label: '返回', category: '界面', body: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>' },
  rotate: { label: '旋转', category: '界面', body: '<path d="M20 11a8 8 0 1 0-2 6.3"/><path d="M20 4v7h-7"/>' },
};

/** 图标映射表，键为图标名称 */
export const ICONS: Record<string, IconDef> = Object.fromEntries(
  Object.entries(RAW_ICONS).map(([name, raw]) => [name, { name, ...raw }]),
);

/** 图标列表，按分类稳定排序，供图标选择面板展示 */
export const ICON_LIST: IconDef[] = Object.values(ICONS);

/** 内容节点图标选择面板展示的分组顺序 */
export const ICON_CATEGORIES: IconCategory[] = ['通用', '方向', '数据', '教育', '人物', '媒体', '业务'];

/** 生成完整 SVG 字符串（含描边样式），用于栅格化纹理或界面内联展示 */
export function buildIconSvg(name: string, color = '#172423', strokeWidth = 2, size = 128): string {
  const def = ICONS[name] ?? ICONS.sparkles;
  const safeColor = /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : '#172423';
  const safeStroke = Math.max(0.5, Math.min(6, strokeWidth));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${safeColor}" stroke-width="${safeStroke}" stroke-linecap="round" stroke-linejoin="round">${def.body}</svg>`;
}

/** 生成可直接用于 CSS 背景或 <img> 的 data URL */
export function buildIconDataUrl(name: string, color = '#172423', strokeWidth = 2, size = 128): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildIconSvg(name, color, strokeWidth, size))}`;
}
