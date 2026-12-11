<template>
  <div class="industry-analysis">
    <h2 class="page-title">工业行业发展分析</h2>

    <div class="dashboard-grid">
      <!-- 左列 -->
      <div class="dashboard-column">
        <section class="panel">
          <div class="panel-head">
            <div class="panel-title">工业用电量分析</div>
            <div class="head-tools">
              <span class="head-label">统计时间</span>
              <span class="date-pill">
                <el-icon><Calendar /></el-icon>
                2025-03
              </span>
            </div>
          </div>

          <div class="banner">
            <div class="banner-col">
              <div class="stat">
                <div class="stat-label">工业用电量</div>
                <div class="stat-value">395.6 <span>亿kWh</span></div>
              </div>
              <div class="stat">
                <div class="stat-label">工业用电量占全行业</div>
                <div class="stat-value">67.8 <span>%</span></div>
              </div>
            </div>
            <svg class="coin" viewBox="0 0 160 134" aria-hidden="true">
              <ellipse cx="80" cy="122" rx="50" ry="7" fill="#fff7e6" />
              <circle cx="80" cy="64" r="46" fill="#ffd166" stroke="#f4b23e" stroke-width="6" />
              <circle cx="80" cy="64" r="33" fill="#ffe08a" />
              <path d="M52 6 l6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 16 -6 z" fill="#ffffff" />
              <path d="M118 24 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" fill="#ffffff" opacity=".95" />
            </svg>
            <div class="banner-col">
              <div class="stat">
                <div class="stat-label">工业用电量同比</div>
                <div class="stat-value">2.09 <span>%</span></div>
              </div>
              <div class="stat">
                <div class="stat-label">工业用电量环比</div>
                <div class="stat-value">1.16 <span>%</span></div>
              </div>
            </div>
          </div>

          <div class="toolbar">
            <span class="region">江苏</span>
            <button class="detail-pill">
              <el-icon><List /></el-icon>
              明细数据
            </button>
            <div class="tabs">
              <button
                v-for="tab in leftTabs"
                :key="tab"
                :class="{ active: leftMode === tab }"
                @click="leftMode = tab"
              >
                {{ tab }}
              </button>
            </div>
          </div>

          <div class="chart-meta">
            <span class="unit">单位：亿千瓦时</span>
            <div class="legend">
              <span v-for="item in leftLegend" :key="item.name" class="legend-item">
                <i class="dot" :style="{ background: item.color }"></i>{{ item.name }}
              </span>
            </div>
            <span class="unit right">{{ leftMode === '排序' ? '' : '单位：同比（%）' }}</span>
          </div>

          <EChart :option="leftOption" height="230px" />
        </section>

        <section class="panel table-panel">
          <div class="panel-head">
            <div class="panel-title">31个制造业行业用电量分析</div>
          </div>

          <div class="toolbar table-toolbar">
            <span class="head-label">供电单位</span>
            <el-select v-model="tableUnit" size="small" class="mini-select">
              <el-option v-for="item in unitOptions" :key="item" :label="item" :value="item" />
            </el-select>
            <span class="head-label">统计时间</span>
            <span class="date-pill">
              <el-icon><Calendar /></el-icon>
              2025-03
            </span>
            <button class="detail-pill push-right">
              <el-icon><List /></el-icon>
              明细数据
            </button>
          </div>

          <div class="table-wrap">
            <table class="industry-table">
              <colgroup>
                <col style="width: 32%" />
                <col style="width: 20%" />
                <col style="width: 16%" />
                <col style="width: 16%" />
                <col style="width: 16%" />
              </colgroup>
              <thead>
                <tr>
                  <th>行业名称</th>
                  <th>用电量(kWh)</th>
                  <th>同比</th>
                  <th>环比</th>
                  <th>占比</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in industryRows" :key="row.name">
                  <td class="name">{{ index + 1 }}.{{ row.name }}</td>
                  <td class="num">{{ row.elec }}</td>
                  <td class="bar-cell">
                    <span class="bar" :style="barStyle(row.yoy)"></span>
                    <span class="bar-value">{{ formatPct(row.yoy) }}</span>
                  </td>
                  <td class="bar-cell">
                    <span class="bar" :style="barStyle(row.mom)"></span>
                    <span class="bar-value">{{ formatPct(row.mom) }}</span>
                  </td>
                  <td class="num">{{ row.share.toFixed(2) }}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <!-- 中列 -->
      <div class="dashboard-column">
        <section class="panel">
          <div class="panel-head">
            <div class="panel-title">工业增加值分析</div>
            <div class="head-tools">
              <span class="head-label">供电单位</span>
              <el-select v-model="midUnit" size="small" class="mini-select">
                <el-option v-for="item in unitOptions" :key="item" :label="item" :value="item" />
              </el-select>
              <span class="head-label">统计时间</span>
              <span class="date-pill">
                <el-icon><Calendar /></el-icon>
                2025-03
              </span>
            </div>
          </div>

          <div class="stat-cards">
            <div class="stat-card">
              <span>工业增加值同比增长</span>
              <b>4.6</b>
              <i>%</i>
            </div>
            <div class="stat-card">
              <span>工业增加值累计增长</span>
              <b>7.2</b>
              <i>%</i>
            </div>
          </div>

          <div class="chart-section">
            <div class="section-head">
              <span class="section-title">工业增加值</span>
              <button class="detail-pill push-right" @click="openDetailDialog">
                <el-icon><List /></el-icon>
                明细数据
              </button>
            </div>
            <div class="chart-meta">
              <span class="unit">单位：同比（%）</span>
              <div class="legend">
                <span class="legend-item"><i class="dot" style="background: #2f6bff"></i>工业增加值同比</span>
                <span class="legend-item"><i class="dot" style="background: #f7a13c"></i>累计增长</span>
              </div>
              <span class="unit right">单位：累计（%）</span>
            </div>
            <EChart :option="addedValueOption" height="196px" />
          </div>

          <div class="chart-section">
            <div class="section-head">
              <span class="section-title">规上工业分行业增加值</span>
              <button class="detail-pill">
                <el-icon><List /></el-icon>
                明细数据
              </button>
              <div class="inline-tools">
                <span class="head-label">行业</span>
                <el-select v-model="selectedIndustry" size="small" class="mini-select">
                  <el-option
                    v-for="item in industryOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </div>
            </div>
            <div class="chart-meta">
              <span class="unit">单位：同比（%）</span>
              <div class="legend">
                <span class="legend-item">
                  <i class="dot" style="background: #7bc043"></i>规上工业行业增加值同比
                </span>
                <span class="legend-item"><i class="dot" style="background: #2ec4b6"></i>累计增长</span>
              </div>
              <span class="unit right">单位：累计（%）</span>
            </div>
            <EChart :option="industryAddedOption" height="190px" />
          </div>

          <div class="chart-section">
            <div class="section-head">
              <span class="section-title">规上工业主要产品产量</span>
              <div class="inline-tools">
                <span class="head-label">工业主要产品</span>
                <el-select v-model="selectedProduct" size="small" class="mini-select">
                  <el-option
                    v-for="item in productOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </div>
            </div>
            <div class="chart-meta">
              <span class="unit">单位：万吨</span>
              <div class="legend">
                <span class="legend-item">
                  <i class="dot" style="background: #3747f0"></i>规上工业主要产品产量
                </span>
                <span class="legend-item"><i class="dot" style="background: #f7a13c"></i>同比</span>
              </div>
              <span class="unit right">单位：同比（%）</span>
            </div>
            <EChart :option="outputOption" height="190px" />
          </div>
        </section>
      </div>

      <!-- 右列 -->
      <div class="dashboard-column">
        <section class="panel">
          <div class="panel-head">
            <div class="panel-title">江苏省先进制造业用电分析</div>
            <div class="head-tools">
              <button class="detail-pill">
                <el-icon><List /></el-icon>
                明细数据
              </button>
              <span class="head-label">统计时间</span>
              <span class="date-pill">
                <el-icon><Calendar /></el-icon>
                2025-03
              </span>
            </div>
          </div>

          <div class="banner">
            <div class="banner-col">
              <div class="stat">
                <div class="stat-label">先进制造业用电量</div>
                <div class="stat-value">395.6 <span>亿kWh</span></div>
              </div>
              <div class="stat">
                <div class="stat-label">先进制造业用电量占工业</div>
                <div class="stat-value">67.8 <span>%</span></div>
              </div>
            </div>
            <svg class="coin" viewBox="0 0 160 134" aria-hidden="true">
              <ellipse cx="80" cy="122" rx="50" ry="7" fill="#fff7e6" />
              <circle cx="80" cy="64" r="46" fill="#ffd166" stroke="#f4b23e" stroke-width="6" />
              <circle cx="80" cy="64" r="33" fill="#ffe08a" />
              <path d="M52 6 l6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 16 -6 z" fill="#ffffff" />
              <path d="M118 24 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" fill="#ffffff" opacity=".95" />
            </svg>
            <div class="banner-col">
              <div class="stat">
                <div class="stat-label">先进制造业用电量同比</div>
                <div class="stat-value">2.09 <span>%</span></div>
              </div>
              <div class="stat">
                <div class="stat-label">先进制造业用电量环比</div>
                <div class="stat-value">1.16 <span>%</span></div>
              </div>
            </div>
          </div>

          <div class="chart-meta">
            <span class="unit">单位：亿千瓦时</span>
            <div class="legend">
              <span class="legend-item"><i class="dot" style="background: #3747f0"></i>先进制造业用电量</span>
              <span class="legend-item"><i class="dot" style="background: #f7a13c"></i>同比</span>
            </div>
            <span class="unit right">单位：同比（%）</span>
          </div>
          <EChart :option="advancedOption" height="210px" />

          <div class="chart-meta">
            <span class="unit">单位：亿千瓦时</span>
            <div class="legend">
              <span class="legend-item"><i class="dot" style="background: #1fb8b2"></i>先进制造业用电量</span>
            </div>
            <span class="unit right"></span>
          </div>
          <EChart :option="cityOption" height="200px" />

          <div class="toolbar right-toolbar">
            <button class="detail-pill">
              <el-icon><List /></el-icon>
              明细数据
            </button>
            <div class="inline-tools">
              <span class="head-label">供电单位</span>
              <el-select v-model="rightUnit" size="small" class="mini-select">
                <el-option v-for="item in unitOptions" :key="item" :label="item" :value="item" />
              </el-select>
              <span class="head-label">行业</span>
              <el-select v-model="rightIndustry" size="small" class="mini-select">
                <el-option
                  v-for="item in rightIndustryOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </div>
          </div>

          <div class="chart-meta">
            <span class="unit">单位：亿千瓦时</span>
            <div class="legend">
              <span class="legend-item"><i class="dot" style="background: #7bc043"></i>行业用电量</span>
              <span class="legend-item"><i class="dot" style="background: #f7a13c"></i>同比</span>
            </div>
            <span class="unit right">单位：同比（%）</span>
          </div>
          <EChart :option="industryElecOption" height="210px" />
        </section>
      </div>
    </div>

    <el-dialog
      v-model="detailVisible"
      class="detail-dialog"
      width="1180px"
      top="5vh"
      append-to-body
      :close-on-click-modal="false"
    >
      <template #header>
        <div class="dialog-head">
          <span class="dialog-head-title">查询条件</span>
        </div>
      </template>

      <div class="detail-body">
        <div class="filter-row">
          <span class="filter-label">数据日期</span>
          <el-date-picker
            v-model="dateRange"
            type="monthrange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM"
            class="range-picker"
          />
          <div class="filter-actions">
            <el-button @click="handleDetailReset">重置</el-button>
            <el-button type="primary" @click="handleDetailSearch">查询</el-button>
          </div>
        </div>

        <div class="detail-table-wrap">
          <el-table :data="pagedDetailRows" class="detail-table" height="540">
            <el-table-column label="序号" width="120" align="center">
              <template #default="{ $index }">
                {{ (detailPage - 1) * detailPageSize + $index + 1 }}
              </template>
            </el-table-column>
            <el-table-column label="数据日期" prop="month" align="center" />
            <el-table-column label="工业增加值同比" align="center">
              <template #default="{ row }">
                <span :class="{ 'empty-value': row.value === null }">
                  {{ row.value === null ? '-' : row.value }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="table-footer">
          <el-pagination
            v-model:current-page="detailPage"
            v-model:page-size="detailPageSize"
            :page-sizes="[10, 20, 50]"
            :total="filteredDetailRows.length"
            layout="total, sizes, ->, prev, pager, next, jumper"
            @size-change="handleDetailSizeChange"
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { Calendar, List } from '@element-plus/icons-vue'
import EChart from '@/components/EChart.vue'
import { cityBarOption, comboOption, dualLineOption, rankBarOption } from './options'
import {
  addedValue,
  addedValueDetails,
  advanced,
  advancedCities,
  industryAdded,
  industryElec,
  industryRows,
  leftRank,
  leftRegion,
  leftTrend,
  majorOutput,
  months8,
  months9
} from './data'

const leftTabs = ['趋势', '地域', '排序']
const leftMode = ref('趋势')

/* 工业增加值明细弹框 */
const detailVisible = ref(false)
const dateRange = ref(['2025-10', '2026-09'])
const appliedRange = ref(['2025-10', '2026-09'])
const detailPage = ref(1)
const detailPageSize = ref(10)

const filteredDetailRows = computed(() => {
  const range = appliedRange.value
  if (!range || range.length !== 2) return addedValueDetails
  const [start, end] = range
  return addedValueDetails.filter((row) => row.key >= start && row.key <= end)
})

const pagedDetailRows = computed(() => {
  const start = (detailPage.value - 1) * detailPageSize.value
  return filteredDetailRows.value.slice(start, start + detailPageSize.value)
})

function openDetailDialog() {
  detailPage.value = 1
  detailVisible.value = true
}

function handleDetailSearch() {
  appliedRange.value = dateRange.value ? [...dateRange.value] : null
  detailPage.value = 1
}

function handleDetailReset() {
  dateRange.value = null
  appliedRange.value = null
  detailPage.value = 1
  detailPageSize.value = 10
}

function handleDetailSizeChange() {
  detailPage.value = 1
}

const tableUnit = ref('江苏省')
const midUnit = ref('江苏省')
const selectedIndustry = ref('采矿业')
const selectedProduct = ref('生铁')
const rightUnit = ref('江苏省')
const rightIndustry = ref('医药制造业')

const unitOptions = ['江苏省', '南京市']
const industryOptions = ['采矿业', '制造业', '电力、热力、燃气及水生产和供应业']
const productOptions = ['生铁', '粗钢', '钢材', '水泥', '十种有色金属']
const rightIndustryOptions = ['医药制造业', '汽车制造业', '计算机、通信和其他电子设备制造业']

const leftLegend = computed(() => {
  if (leftMode.value === '排序') {
    return [{ name: '工业用电量', color: '#3747f0' }]
  }
  return [
    { name: '工业用电量', color: '#3747f0' },
    { name: '同比', color: '#f7a13c' }
  ]
})

const leftOption = computed(() => {
  if (leftMode.value === '地域') {
    return comboOption({
      categories: leftRegion.categories,
      bars: leftRegion.bars,
      line: leftRegion.line
    })
  }
  if (leftMode.value === '排序') {
    const sorted = [...leftRank].sort((a, b) => a.value - b.value)
    return rankBarOption({
      categories: sorted.map((item) => item.name),
      data: sorted.map((item) => item.value)
    })
  }
  return comboOption({
    categories: leftTrend.categories,
    bars: leftTrend.bars,
    line: leftTrend.line
  })
})

const addedValueOption = computed(() =>
  dualLineOption({
    categories: addedValue.categories,
    seriesA: addedValue.yoy,
    seriesB: addedValue.cumulative,
    nameA: '工业增加值同比',
    nameB: '累计增长',
    colorA: '#2f6bff',
    colorB: '#f7a13c',
    dashedA: true,
    dashedB: false
  })
)

const industryAddedOption = computed(() =>
  dualLineOption({
    categories: industryAdded.categories,
    seriesA: industryAdded.yoy,
    seriesB: industryAdded.cumulative,
    nameA: '规上工业行业增加值同比',
    nameB: '累计增长',
    colorA: '#7bc043',
    colorB: '#2ec4b6',
    dashedA: false,
    dashedB: true,
    min: -1,
    max: 3
  })
)

const outputOption = computed(() =>
  comboOption({
    categories: majorOutput.categories,
    bars: majorOutput.bars,
    line: majorOutput.yoy,
    barName: '规上工业主要产品产量',
    lineName: '同比'
  })
)

const advancedOption = computed(() =>
  comboOption({
    categories: advanced.categories,
    bars: advanced.bars,
    line: advanced.yoy,
    barName: '先进制造业用电量',
    lineName: '同比'
  })
)

const cityOption = computed(() =>
  cityBarOption({
    categories: advancedCities.categories,
    data: advancedCities.bars,
    name: '先进制造业用电量'
  })
)

const industryElecOption = computed(() =>
  comboOption({
    categories: industryElec.categories,
    bars: industryElec.bars,
    line: industryElec.yoy,
    barName: '行业用电量',
    lineName: '同比',
    barFrom: '#d9f0c9',
    barTo: '#6fbf3f'
  })
)

function formatPct(value) {
  return `${value.toFixed(2)}%`
}

function barStyle(value) {
  return {
    width: `${Math.min((Math.abs(value) / 1.8) * 62, 100)}%`,
    background: value >= 0 ? '#ef7d8d' : '#3cc8c2'
  }
}
</script>

<style lang="scss" scoped>
.industry-analysis {
  --panel-border: #dbe4f1;
  min-width: 0;
}

.page-title {
  margin: 0 0 12px;
  font-size: 23px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #2a5bd7;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  align-items: start;

  @media (max-width: 1150px) {
    grid-template-columns: 1fr;
  }
}

.dashboard-column {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.panel {
  min-width: 0;
  padding: 12px 14px 14px;
  background: #fff;
  border: 1px solid var(--panel-border);
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(39, 70, 145, 0.05);
}

.panel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.panel-title {
  position: relative;
  display: flex;
  align-items: center;
  padding-left: 12px;
  font-size: 15px;
  font-weight: 700;
  color: #1f2937;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    width: 5px;
    height: 18px;
    background: #2f6bff;
    border-radius: 2px;
    transform: translateY(-50%);
  }
}

.head-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}

.head-label {
  font-size: 12.5px;
  color: #3d6ce0;
  white-space: nowrap;
}

.date-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  font-size: 12.5px;
  color: #4a5568;
  white-space: nowrap;
  background: #f5f7fb;
  border: 1px solid #e1e7f2;
  border-radius: 7px;

  .el-icon {
    font-size: 13px;
    color: #7f8ba3;
  }
}

.detail-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  font-size: 12px;
  color: #8a94a6;
  cursor: pointer;
  background: #f8fafd;
  border: 1px solid #e4e9f3;
  border-radius: 14px;
  transition: all 0.2s;

  &:hover {
    color: #2f6bff;
    border-color: #c8d8ff;
  }

  .el-icon {
    font-size: 12px;
  }
}

.push-right {
  margin-left: auto;
}

.banner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 100px minmax(0, 1fr);
  align-items: center;
  gap: 4px;
  padding: 14px 10px;
  margin: 10px 0 12px;
  background: linear-gradient(128deg, #f9c26d 0%, #f6ad52 55%, #f3a03e 100%);
  border-radius: 14px;
}

.banner-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.stat-label {
  overflow: hidden;
  font-size: 12px;
  color: #fff;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.96;
}

.stat-value {
  margin-top: 2px;
  font-size: 19px;
  font-weight: 800;
  line-height: 1.2;
  color: #1c2b6b;

  span {
    font-size: 11.5px;
    font-weight: 700;
  }
}

.coin {
  width: 96px;
  height: 80px;
  justify-self: center;
  filter: drop-shadow(0 6px 8px rgba(120, 70, 0, 0.12));
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 4px 0 6px;
}

.region {
  font-size: 13px;
  color: #333;
}

.tabs {
  display: flex;
  gap: 4px;
  margin-left: auto;

  button {
    padding: 4px 14px;
    font-size: 12.5px;
    color: #333;
    cursor: pointer;
    background: #fff;
    border: 1px solid #dbe3ef;
    border-radius: 6px;
    transition: all 0.2s;

    &:hover {
      border-color: #9ab6f7;
    }

    &.active {
      color: #fff;
      background: #2f6bff;
      border-color: #2f6bff;
    }
  }
}

.chart-meta {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 6px;
  margin: 6px 0 0;
  font-size: 11.5px;
  color: #8993a6;

  .unit.right {
    text-align: right;
  }
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: #4b5563;
  white-space: nowrap;
}

.dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 2px;
}

.chart-section {
  margin-top: 10px;
}

.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 2px;
}

.section-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #333;
}

.inline-tools {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}

.mini-select {
  width: 100px;
  margin-left: 2px;

  :deep(.el-select__wrapper) {
    min-height: 28px;
    padding: 2px 8px;
    font-size: 12px;
    border-radius: 6px;
    box-shadow: 0 0 0 1px #dbe4f1 inset;
  }

  :deep(.el-select__selected-item) {
    font-size: 12px;
  }
}

.stat-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 10px 0 2px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #f0f3f9;
  border-radius: 8px;
  box-shadow: 0 3px 12px rgba(31, 74, 158, 0.08);

  span {
    font-size: 12.5px;
    color: #333;
  }

  b {
    margin-left: auto;
    font-size: 20px;
    font-weight: 700;
    color: #1f2937;
  }

  i {
    margin-left: -4px;
    font-size: 11px;
    font-style: normal;
    color: #6b7280;
  }
}

.table-toolbar {
  margin: 10px 0 8px;
}

.table-wrap {
  max-height: 430px;
  overflow-y: auto;
  border: 1px solid #eef2f8;
  border-radius: 6px;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: #d4dced;
    border-radius: 3px;
  }
}

.industry-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 12.5px;

  thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    padding: 8px 4px;
    font-size: 11.5px;
    font-weight: 600;
    color: #fff;
    text-align: center;
    white-space: nowrap;
    background: linear-gradient(180deg, #3f6bff, #2f5bf0);

    & + th {
      border-left: 1px solid rgba(255, 255, 255, 0.24);
    }
  }

  tbody td {
    min-height: 42px;
    padding: 5px 8px;
    color: #333;
    border-bottom: 1px solid #eef2f8;

    & + td {
      border-left: 1px solid #f1f4fa;
    }
  }

  tbody tr:last-child td {
    border-bottom: none;
  }

  tbody tr:hover td {
    background: #f8faff;
  }

  .name {
    font-size: 12px;
    line-height: 1.4;
    text-align: left;
    word-break: break-all;
  }

  .num {
    text-align: center;
  }

  .bar-cell {
    position: relative;
    padding: 0;
    overflow: hidden;
  }

  .bar {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    opacity: 0.9;
  }

  .bar-value {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    height: 100%;
    min-height: 42px;
    padding-right: 6px;
    font-size: 12px;
  }
}

.right-toolbar {
  justify-content: space-between;
  margin: 8px 0 0;
}

/* 工业增加值明细弹框 */
.dialog-head {
  display: flex;
  align-items: center;
}

.dialog-head-title {
  position: relative;
  padding-left: 12px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    width: 4px;
    height: 18px;
    background: #409eff;
    border-radius: 2px;
    transform: translateY(-50%);
  }
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 22px 18px;
}

.filter-label {
  font-size: 14px;
  color: #303133;
  white-space: nowrap;
}

.range-picker {
  width: 330px;
}

.filter-actions {
  display: flex;
  gap: 10px;
  margin-left: auto;

  .el-button {
    min-width: 78px;
  }
}

.detail-table-wrap {
  margin: 0 22px;
  overflow: hidden;
  border: 1px solid #e6ebf4;
  border-radius: 4px;
}

.detail-table {
  :deep(th.el-table__cell) {
    height: 52px;
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    background: #e8f2fd;
  }

  :deep(td.el-table__cell) {
    height: 48px;
    font-size: 13.5px;
    color: #303133;
  }

  :deep(.el-table__inner-wrapper::before) {
    display: none;
  }
}

.empty-value {
  color: #b3bac7;
}

.table-footer {
  margin-top: 12px;
  padding: 8px 22px 18px;
  background: #f7f9fc;

  :deep(.el-pagination) {
    width: 100%;
  }

  :deep(.el-pager li.is-active) {
    color: #fff;
    background: #2f6bff;
    border-radius: 4px;
  }
}

:global(.detail-dialog) {
  max-width: 94vw;
  max-height: 90vh;
  padding: 0;
  overflow: hidden;
  border-radius: 10px;
}

:global(.detail-dialog .el-dialog__header) {
  padding: 16px 22px 2px;
  margin-right: 0;
}

:global(.detail-dialog .el-dialog__headerbtn) {
  top: 14px;
  right: 14px;
  width: 28px;
  height: 28px;
  font-size: 18px;
}

:global(.detail-dialog .el-dialog__body) {
  max-height: calc(90vh - 60px);
  padding: 0;
  overflow-y: auto;
}
</style>
