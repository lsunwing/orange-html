export const months9 = [
  '202407', '202408', '202409', '202410', '202411',
  '202412', '202501', '202502', '202503'
]

export const months8 = months9.slice(1)

export const cityNames = [
  '南京', '无锡', '苏州', '徐州', '常州', '镇江', '扬州',
  '泰州', '南通', '盐城', '淮安', '宿迁', '连云港'
]

/* 左列：工业用电量分析 */
export const leftTrend = {
  categories: months9,
  bars: [150, 230, 275, 205, 260, 300, 225, 310, 230],
  line: [1.55, 1.95, 1.45, 2.2, 1.55, 1.45, 2.0, 1.35, 2.25]
}

export const leftRegion = {
  categories: cityNames,
  bars: [148, 172, 118, 106, 228, 158, 88, 128, 116, 112, 92, 98, 82],
  line: [1.8, 2.1, 1.4, 1.6, 2.4, 1.9, 1.2, 1.7, 1.5, 1.3, 1.0, 1.4, 0.9]
}

export const leftRank = [
  { name: '皮革制品业', value: 227 },
  { name: '烟草制品业', value: 21 },
  { name: '木材加工业', value: 12 },
  { name: '纺织服装业', value: 10 },
  { name: '化学原料业', value: 8 },
  { name: '黑色金属业', value: 8 },
  { name: '通用设备业', value: 6 },
  { name: '石油加工业', value: 5 },
  { name: '医药制造业', value: 5 },
  { name: '农副食品业', value: 4 }
]

/* 31 个制造业行业用电量（占比由用电量计算，合计 364） */
const rawIndustryRows = [
  { name: '农副食品加工业', elec: 4, yoy: 1.8, mom: 1.02 },
  { name: '食品制造业', elec: 4, yoy: 1.07, mom: 1.01 },
  { name: '酒、饮料及精制茶制造业', elec: 3, yoy: 1.05, mom: 0.92 },
  { name: '烟草制品业', elec: 21, yoy: 1.03, mom: 0.83 },
  { name: '纺织业', elec: 1, yoy: 1.01, mom: 0.65 },
  { name: '纺织服装、服饰业', elec: 10, yoy: 0.9, mom: 0.46 },
  { name: '皮革、毛皮、羽毛及其制品和制鞋业', elec: 227, yoy: 0.01, mom: -0.01 },
  { name: '木材加工和木、竹、藤、棕、草制品业', elec: 12, yoy: -0.4, mom: 0.49 },
  { name: '家具制造业', elec: 3, yoy: -0.45, mom: 0.12 },
  { name: '造纸和纸制品业', elec: 4, yoy: -0.52, mom: -0.08 },
  { name: '印刷和记录媒介复制业', elec: 2, yoy: -0.58, mom: 0.26 },
  { name: '文教、工美、体育和娱乐用品制造业', elec: 3, yoy: -0.63, mom: -0.16 },
  { name: '石油、煤炭及其他燃料加工业', elec: 5, yoy: -0.7, mom: 0.35 },
  { name: '化学原料和化学制品制造业', elec: 8, yoy: -0.76, mom: -0.24 },
  { name: '医药制造业', elec: 5, yoy: -0.82, mom: 0.18 },
  { name: '化学纤维制造业', elec: 3, yoy: -0.88, mom: -0.11 },
  { name: '橡胶和塑料制品业', elec: 4, yoy: -0.95, mom: 0.29 },
  { name: '非金属矿物制品业', elec: 4, yoy: -1.02, mom: -0.19 },
  { name: '黑色金属冶炼和压延加工业', elec: 8, yoy: -1.08, mom: 0.33 },
  { name: '有色金属冶炼和压延加工业', elec: 3, yoy: -1.15, mom: -0.27 },
  { name: '金属制品业', elec: 4, yoy: -1.22, mom: 0.14 },
  { name: '通用设备制造业', elec: 6, yoy: -1.3, mom: -0.09 },
  { name: '专用设备制造业', elec: 3, yoy: -1.36, mom: 0.22 },
  { name: '汽车制造业', elec: 4, yoy: -1.44, mom: -0.21 },
  { name: '铁路、船舶、航空航天和其他运输设备制造业', elec: 2, yoy: -1.5, mom: 0.31 },
  { name: '电气机械和器材制造业', elec: 2, yoy: -1.58, mom: -0.17 },
  { name: '计算机、通信和其他电子设备制造业', elec: 4, yoy: -1.65, mom: 0.25 },
  { name: '仪器仪表制造业', elec: 2, yoy: -1.72, mom: -0.13 },
  { name: '其他制造业', elec: 1, yoy: -1.8, mom: 0.19 },
  { name: '废弃资源综合利用业', elec: 1, yoy: -1.88, mom: -0.23 },
  { name: '金属制品、机械和设备修理业', elec: 1, yoy: -1.95, mom: 0.28 }
]

const totalElec = rawIndustryRows.reduce((sum, row) => sum + row.elec, 0)

export const industryRows = rawIndustryRows.map((row) => ({
  ...row,
  share: Number(((row.elec / totalElec) * 100).toFixed(2))
}))

/* 中列：工业增加值分析 */
export const addedValue = {
  categories: months9,
  yoy: [0, -0.8, 0.3, -0.9, 0.9, 3.1, 1.8, -0.5, -0.9],
  cumulative: [1.2, 1.7, 0.95, 1.95, 1.4, 1.55, 1.15, 1.6, 2.2]
}

export const industryAdded = {
  categories: months9,
  yoy: [1.2, 1.3, 1.5, 1.4, 1.55, 1.7, 1.85, 1.9, 2.25],
  cumulative: [0, -0.12, -0.05, -0.2, -0.15, -0.08, 0, -0.12, -0.2]
}

export const majorOutput = {
  categories: months9,
  bars: [140, 215, 255, 190, 245, 285, 210, 290, 205],
  yoy: [1.0, 1.5, 1.2, 1.7, 1.3, 1.45, 1.2, 1.6, 2.0]
}

/* 右列：江苏省先进制造业用电分析 */
export const advanced = {
  categories: months8,
  bars: [150, 240, 285, 205, 265, 290, 240, 320],
  yoy: [1.6, 1.9, 1.5, 2.2, 1.6, 1.5, 2.0, 2.3]
}

export const advancedCities = {
  categories: cityNames,
  bars: [42, 41, 51, 51, 68, 68, 78, 78, 78, 57, 77, 53, 53]
}

export const industryElec = {
  categories: months8,
  bars: [175, 255, 285, 215, 275, 290, 230, 330],
  yoy: [1.5, 1.75, 1.4, 2.0, 1.6, 1.5, 1.85, 2.0]
}

/* 工业增加值明细数据（弹框） */
export const addedValueDetails = [
  { month: '2026年9月', key: '2026-09', value: 5.5 },
  { month: '2026年8月', key: '2026-08', value: 5.2 },
  { month: '2026年7月', key: '2026-07', value: 4.5 },
  { month: '2026年6月', key: '2026-06', value: 5.3 },
  { month: '2026年5月', key: '2026-05', value: 4.5 },
  { month: '2026年4月', key: '2026-04', value: 4.1 },
  { month: '2026年3月', key: '2026-03', value: 5.7 },
  { month: '2026年2月', key: '2026-02', value: null },
  { month: '2026年1月', key: '2026-01', value: null },
  { month: '2025年12月', key: '2025-12', value: 5.2 },
  { month: '2025年11月', key: '2025-11', value: 4.8 },
  { month: '2025年10月', key: '2025-10', value: 4.9 }
]
