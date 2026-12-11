import * as echarts from 'echarts'

const AXIS_LABEL_COLOR = '#8f99ad'
const AXIS_LINE_COLOR = '#dfe6f2'
const SPLIT_LINE_COLOR = '#e9edf6'
const PERCENT_COLOR = '#f7a13c'
const BLUE = '#2f6bff'

const tooltipBase = {
  backgroundColor: 'rgba(255, 255, 255, 0.98)',
  borderColor: '#e6ebf5',
  borderWidth: 1,
  padding: [8, 12],
  textStyle: { color: '#333', fontSize: 12 },
  extraCssText: 'box-shadow: 0 6px 20px rgba(31, 74, 158, .12); border-radius: 8px;'
}

function xAxisBase(data, { boundaryGap = true } = {}) {
  return {
    type: 'category',
    data,
    boundaryGap,
    axisTick: { show: false },
    axisLine: { lineStyle: { color: AXIS_LINE_COLOR } },
    axisLabel: {
      color: AXIS_LABEL_COLOR,
      fontSize: 10,
      margin: 10,
      interval: 0
    }
  }
}

function valueAxisBase({ min = 0, max, interval, splitLine = true } = {}) {
  return {
    type: 'value',
    min,
    max,
    interval,
    axisTick: { show: false },
    axisLine: { show: false },
    axisLabel: { color: AXIS_LABEL_COLOR, fontSize: 10.5, margin: 8 },
    splitLine: splitLine
      ? { show: true, lineStyle: { color: SPLIT_LINE_COLOR, type: 'dashed' } }
      : { show: false }
  }
}

function percentAxisBase({ min = -2, max = 3, splitLine = false, showLabel = true } = {}) {
  return {
    type: 'value',
    min,
    max,
    interval: 1,
    axisTick: { show: false },
    axisLine: { show: false },
    axisLabel: showLabel
      ? { color: AXIS_LABEL_COLOR, fontSize: 10.5, margin: 8, formatter: '{value}%' }
      : { show: false },
    splitLine: splitLine
      ? { show: true, lineStyle: { color: SPLIT_LINE_COLOR, type: 'dashed' } }
      : { show: false }
  }
}

function barGradient(from, to) {
  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: from },
    { offset: 1, color: to }
  ])
}

const baseGrid = { left: 2, right: 2, top: 10, bottom: 2, containLabel: true }

/**
 * 柱状图（左轴）+ 折线图（右轴）组合
 */
export function comboOption({
  categories,
  bars,
  line,
  barName = '工业用电量',
  lineName = '同比',
  barFrom = '#c9d2ff',
  barTo = '#3747f0',
  lineColor = PERCENT_COLOR,
  leftMax = 500,
  leftInterval = 100
}) {
  return {
    animationDuration: 700,
    tooltip: {
      ...tooltipBase,
      trigger: 'axis',
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(47, 107, 255, .06)' } }
    },
    grid: baseGrid,
    xAxis: xAxisBase(categories),
    yAxis: [
      valueAxisBase({ max: leftMax, interval: leftInterval }),
      percentAxisBase()
    ],
    series: [
      {
        name: barName,
        type: 'bar',
        data: bars,
        barWidth: 17,
        barCategoryGap: '38%',
        itemStyle: { borderRadius: [5, 5, 0, 0], color: barGradient(barFrom, barTo) }
      },
      {
        name: lineName,
        type: 'line',
        yAxisIndex: 1,
        data: line,
        smooth: 0.45,
        symbol: 'none',
        lineStyle: { width: 4, color: lineColor },
        emphasis: { focus: 'series' }
      }
    ]
  }
}

/**
 * 双折线（左右双轴，百分比）
 */
export function dualLineOption({
  categories,
  seriesA,
  seriesB,
  nameA,
  nameB,
  colorA = BLUE,
  colorB = PERCENT_COLOR,
  dashedA = false,
  dashedB = false,
  min = -2,
  max = 3
}) {
  return {
    animationDuration: 700,
    tooltip: {
      ...tooltipBase,
      trigger: 'axis',
      axisPointer: { type: 'line', lineStyle: { color: '#cdd8ea' } }
    },
    grid: baseGrid,
    xAxis: xAxisBase(categories, { boundaryGap: false }),
    yAxis: [
      percentAxisBase({ min, max, splitLine: true }),
      percentAxisBase({ min, max })
    ],
    series: [
      {
        name: nameA,
        type: 'line',
        data: seriesA,
        smooth: 0.45,
        symbol: 'none',
        lineStyle: { width: 4, color: colorA, type: dashedA ? [8, 5] : 'solid' },
        emphasis: { focus: 'series' }
      },
      {
        name: nameB,
        type: 'line',
        yAxisIndex: 1,
        data: seriesB,
        smooth: 0.45,
        symbol: 'none',
        lineStyle: { width: 4, color: colorB, type: dashedB ? [8, 5] : 'solid' },
        emphasis: { focus: 'series' }
      }
    ]
  }
}

/**
 * 单系列柱状图（城市维度）
 */
export function cityBarOption({
  categories,
  data,
  name,
  color = '#1fb8b2',
  max = 80,
  interval = 20,
  barWidth = 15
}) {
  return {
    animationDuration: 700,
    tooltip: {
      ...tooltipBase,
      trigger: 'axis',
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(31, 184, 178, .08)' } }
    },
    grid: baseGrid,
    xAxis: xAxisBase(categories),
    yAxis: [valueAxisBase({ max, interval })],
    series: [
      {
        name,
        type: 'bar',
        data,
        barWidth,
        itemStyle: { color, borderRadius: [3, 3, 0, 0] }
      }
    ]
  }
}

/**
 * 横向排序柱状图
 */
export function rankBarOption({ categories, data, name = '工业用电量', max = 240, interval = 60 }) {
  return {
    animationDuration: 700,
    tooltip: {
      ...tooltipBase,
      trigger: 'axis',
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(47, 107, 255, .06)' } }
    },
    grid: { left: 2, right: 16, top: 6, bottom: 2, containLabel: true },
    xAxis: valueAxisBase({ max, interval }),
    yAxis: {
      type: 'category',
      data: categories,
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: { color: '#5b667a', fontSize: 11 }
    },
    series: [
      {
        name,
        type: 'bar',
        data,
        barWidth: 13,
        itemStyle: { color: barGradient('#b9c4ff', '#3747f0'), borderRadius: [0, 4, 4, 0] }
      }
    ]
  }
}
