<template>
  <div class="report-efficiency">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>电费核算发行效率分析</span>
        </div>
      </template>

      <el-form :model="form" label-width="160px">
        <el-form-item label="地市">
          <el-select v-model="form.city" placeholder="请选择地市" style="width: 100%">
            <el-option
              v-for="item in cities"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="分析类型">
          <el-select v-model="form.analysisType" placeholder="请选择分析类型" style="width: 100%">
            <el-option
              v-for="item in analysisTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="数据月份">
          <el-date-picker
            v-model="form.month"
            type="month"
            placeholder="选择数据月份"
            value-format="YYYY-MM"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="Excel文件上传">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :limit="1"
            accept=".xls,.xlsx"
            :on-change="handleFileChange"
            :on-exceed="handleExceed"
            :on-remove="handleRemove"
            drag
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                仅支持 .xls / .xlsx 格式的 Excel 文件
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="submitting"
            :disabled="!canSubmit"
            @click="handleSubmit"
          >
            <el-icon><Upload /></el-icon>
            解析并入库
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled, Upload } from '@element-plus/icons-vue'

const cities = [
  { label: '南京市', value: 'nanjing' },
  { label: '无锡市', value: 'wuxi' },
  { label: '徐州市', value: 'xuzhou' },
  { label: '常州市', value: 'changzhou' },
  { label: '苏州市', value: 'suzhou' },
  { label: '南通市', value: 'nantong' },
  { label: '连云港市', value: 'lianyungang' },
  { label: '淮安市', value: 'huaian' },
  { label: '盐城市', value: 'yancheng' },
  { label: '扬州市', value: 'yangzhou' },
  { label: '镇江市', value: 'zhenjiang' },
  { label: '泰州市', value: 'taizhou' },
  { label: '宿迁市', value: 'suqian' }
]

const analysisTypes = [
  { label: '电费核算发行效率分析', value: 'accounting_distribution_efficiency' },
  { label: '电费回收达标管控指标分析', value: 'recovery_compliance_control' },
  { label: '电源结算支付达标管控分析', value: 'power_settlement_payment_compliance' },
  { label: '电费收费账务处理效率分析', value: 'charge_accounting_efficiency' },
  { label: '电费暂估数据管控分析', value: 'temporary_estimate_data_control' }
]

const uploadRef = ref(null)
const submitting = ref(false)
const excelFile = ref(null)

const form = ref({
  city: '',
  analysisType: '',
  month: ''
})

const canSubmit = computed(() => {
  return form.value.city && form.value.analysisType && excelFile.value
})

function handleFileChange(file) {
  excelFile.value = file.raw
}

function handleExceed() {
  ElMessage.warning('只能上传一个 Excel 文件，请先删除已有文件')
}

function handleRemove() {
  excelFile.value = null
}

function handleReset() {
  form.value.city = ''
  form.value.analysisType = ''
  form.value.month = ''
  excelFile.value = null
  uploadRef.value?.clearFiles()
}

async function handleSubmit() {
  if (!form.value.city) {
    ElMessage.warning('请选择地市')
    return
  }
  if (!form.value.analysisType) {
    ElMessage.warning('请选择分析类型')
    return
  }
  if (!excelFile.value) {
    ElMessage.warning('请先上传 Excel 文件')
    return
  }

  submitting.value = true
  try {
    const formData = new FormData()
    formData.append('city', form.value.city)
    formData.append('analysisType', form.value.analysisType)
    formData.append('month', form.value.month || '')
    formData.append('file', excelFile.value)

    const response = await fetch('/api/report/efficiency/analyze', {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      const text = await response.text().catch(() => '')
      throw new Error(text || `请求失败（${response.status}）`)
    }

    ElMessage.success('解析入库成功')
    handleReset()
  } catch (error) {
    ElMessage.error('解析入库失败：' + error.message)
  } finally {
    submitting.value = false
  }
}
</script>

<style lang="scss" scoped>
.report-efficiency {
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 16px;
    font-weight: 600;
  }

  .el-upload {
    width: 100%;
  }

  :deep(.el-upload-dragger) {
    width: 100%;
  }
}
</style>
