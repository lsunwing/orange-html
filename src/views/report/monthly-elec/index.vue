<template>
  <div class="monthly-elec-report">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>电费月度报告</span>
        </div>
      </template>

      <el-form :model="form" label-width="120px">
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

        <el-form-item label="Word模板上传">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :limit="1"
            accept=".doc,.docx"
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
                仅支持 .doc / .docx 格式的 Word 模板文件
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item label="报告月份">
          <el-date-picker
            v-model="form.month"
            type="month"
            placeholder="选择报告月份"
            value-format="YYYY-MM"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="generating" :disabled="!canGenerate" @click="handleGenerate">
            <el-icon><Document /></el-icon>
            生成报告
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled, Document } from '@element-plus/icons-vue'

// 江苏省 13 个地市
const cities = [
  { label: '南京市', value: '南京' },
  { label: '无锡市', value: '无锡' },
  { label: '徐州市', value: '徐州' },
  { label: '常州市', value: '常州' },
  { label: '苏州市', value: '苏州' },
  { label: '南通市', value: '南通' },
  { label: '连云港市', value: '连云港' },
  { label: '淮安市', value: '淮安' },
  { label: '盐城市', value: '盐城' },
  { label: '扬州市', value: '扬州' },
  { label: '镇江市', value: '镇江' },
  { label: '泰州市', value: '泰州' },
  { label: '宿迁市', value: '宿迁' }
]

const uploadRef = ref(null)
const generating = ref(false)
const templateFile = ref(null)

const form = ref({
  city: '',
  month: ''
})

const canGenerate = computed(() => {
  return form.value.city && templateFile.value && form.value.month
})

function handleFileChange(file) {
  templateFile.value = file.raw
}

function handleExceed() {
  ElMessage.warning('只能上传一个模板文件，请先删除已有文件')
}

function handleRemove() {
  templateFile.value = null
}

async function handleGenerate() {
  if (!form.value.city) {
    ElMessage.warning('请选择地市')
    return
  }
  if (!templateFile.value) {
    ElMessage.warning('请先上传Word模板')
    return
  }
  if (!form.value.month) {
    ElMessage.warning('请选择报告月份')
    return
  }

  generating.value = true
  try {
    // 准备数据
    const gd_datas = [
      { busiType: '居民购电', tlElecDuration: '552,216,076', tlElecDuration_sq: '27,204,612', tlElecIssues: '44,498,036', tlElecIssues_sq: '2,534,960' },
      { busiType: '农业购电', tlElecDuration: '21,190,049', tlElecDuration_sq: '1,475,612', tlElecIssues: '1,452,954', tlElecIssues_sq: '117,286' },
      { busiType: '代理购电', tlElecDuration: 150, tlElecDuration_sq: 130, tlElecIssues: 45, tlElecIssues_sq: 38 },
      { busiType: '市场化购电', tlElecDuration: 95, tlElecDuration_sq: 88, tlElecIssues: 60, tlElecIssues_sq: 52 }
    ];
    const formData = new FormData()
    formData.append('file', templateFile.value)
    formData.append('month', form.value.month)
    formData.append('reportType', 'monthly_elec')
    formData.append('title', '电费月度报告')
    formData.append('city', form.value.city)
    formData.append('elec_cnt', '28.96')

    // ⭐ 关键：把数组转成 JSON 字符串传过去
    formData.append('datas', JSON.stringify(gd_datas));
    formData.append('avElecDuration', '112.5');
    formData.append('avElecDuration_sq', '97');


    const response = await fetch('/api/report/efficiency/generate', {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      throw new Error('生成失败')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `电费月度报告_${form.value.month}.docx`
    link.click()
    window.URL.revokeObjectURL(url)

    ElMessage.success('报告生成成功')
  } catch (error) {
    ElMessage.error('报告生成失败：' + error.message)
  } finally {
    generating.value = false
  }
}
</script>

<style lang="scss" scoped>
.monthly-elec-report {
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
