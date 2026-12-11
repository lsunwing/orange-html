<template>
  <div class="app-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>审计日志</span>
        </div>
      </template>

      <el-tabs v-model="activeTab" @tab-change="onTabChange">
        <!-- 登录日志 -->
        <el-tab-pane label="登录日志" name="login">
          <el-form :inline="true" :model="loginQuery" class="filter-form">
            <el-form-item label="账号">
              <el-input v-model="loginQuery.username" placeholder="账号" clearable @keyup.enter="loadLogin" />
            </el-form-item>
            <el-form-item label="结果">
              <el-select v-model="loginQuery.status" placeholder="全部" clearable style="width: 100px">
                <el-option label="成功" :value="1" />
                <el-option label="失败" :value="0" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadLogin">查询</el-button>
            </el-form-item>
          </el-form>

          <el-table :data="loginList" v-loading="loading" border stripe size="small">
            <el-table-column prop="id" label="ID" width="70" />
            <el-table-column prop="username" label="账号" width="130" />
            <el-table-column prop="userId" label="用户ID" width="90" />
            <el-table-column prop="ipAddress" label="IP" width="140" />
            <el-table-column prop="loginTime" label="登录时间" width="170" />
            <el-table-column prop="loginType" label="类型" width="90">
              <template #default="{ row }">{{ row.loginType === 2 ? '刷新令牌' : '账号密码' }}</template>
            </el-table-column>
            <el-table-column label="结果" width="90">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                  {{ row.status === 1 ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="failReason" label="失败原因" min-width="150" />
          </el-table>

          <el-pagination
            background
            layout="total, sizes, prev, pager, next"
            :total="loginTotal"
            v-model:current-page="loginQuery.pageNum"
            v-model:page-size="loginQuery.pageSize"
            :page-sizes="[10, 20, 50]"
            @current-change="loadLogin"
            @size-change="loadLogin"
            class="pagination"
          />
        </el-tab-pane>

        <!-- 操作日志 -->
        <el-tab-pane label="操作日志" name="operation">
          <el-form :inline="true" :model="opQuery" class="filter-form">
            <el-form-item label="操作人">
              <el-input v-model="opQuery.operatorName" placeholder="操作人账号" clearable @keyup.enter="loadOperation" />
            </el-form-item>
            <el-form-item label="模块">
              <el-select v-model="opQuery.module" placeholder="全部" clearable style="width: 130px">
                <el-option label="用户管理" value="用户管理" />
                <el-option label="角色管理" value="角色管理" />
                <el-option label="部门管理" value="部门管理" />
                <el-option label="权限管理" value="权限管理" />
                <el-option label="权限变更" value="权限变更" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadOperation">查询</el-button>
            </el-form-item>
          </el-form>

          <el-table :data="opList" v-loading="loading" border stripe size="small">
            <el-table-column prop="id" label="ID" width="70" />
            <el-table-column prop="operatedAt" label="操作时间" width="170" />
            <el-table-column prop="operatorName" label="操作人" width="120" />
            <el-table-column prop="module" label="模块" width="110" />
            <el-table-column prop="operation" label="动作" width="130" />
            <el-table-column prop="targetId" label="目标ID" width="90" />
            <el-table-column prop="ipAddress" label="IP" width="130" />
            <el-table-column label="结果" width="85">
              <template #default="{ row }">
                <el-tag :type="row.success === 1 ? 'success' : 'danger'" size="small">
                  {{ row.success === 1 ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="costMs" label="耗时(ms)" width="90" />
            <el-table-column label="详情" min-width="200">
              <template #default="{ row }">
                <el-popover placement="top" :width="400" trigger="click">
                  <template #reference>
                    <el-button link type="primary" size="small">查看</el-button>
                  </template>
                  <div class="log-detail">
                    <p><b>请求：</b>{{ row.method }} {{ row.requestUri }}</p>
                    <p v-if="row.beforeValue"><b>变更前：</b>{{ row.beforeValue }}</p>
                    <p><b>变更后/参数：</b>{{ row.afterValue }}</p>
                    <p v-if="row.errorMsg"><b>错误：</b>{{ row.errorMsg }}</p>
                  </div>
                </el-popover>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            background
            layout="total, sizes, prev, pager, next"
            :total="opTotal"
            v-model:current-page="opQuery.pageNum"
            v-model:page-size="opQuery.pageSize"
            :page-sizes="[10, 20, 50]"
            @current-change="loadOperation"
            @size-change="loadOperation"
            class="pagination"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { listLoginLogs, listOperationLogs } from '@/api/system'

const activeTab = ref('login')
const loading = ref(false)

const loginQuery = reactive({ username: '', status: null, pageNum: 1, pageSize: 10 })
const loginList = ref([])
const loginTotal = ref(0)

const opQuery = reactive({ operatorName: '', module: '', pageNum: 1, pageSize: 10 })
const opList = ref([])
const opTotal = ref(0)

async function loadLogin() {
  loading.value = true
  try {
    const result = await listLoginLogs(loginQuery)
    loginList.value = result.data || []
    loginTotal.value = result.total || 0
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    loading.value = false
  }
}

async function loadOperation() {
  loading.value = true
  try {
    const result = await listOperationLogs(opQuery)
    opList.value = result.data || []
    opTotal.value = result.total || 0
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    loading.value = false
  }
}

function onTabChange(name) {
  if (name === 'login') loadLogin()
  else loadOperation()
}

onMounted(loadLogin)
</script>

<style scoped>
.app-container { padding: 16px; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.filter-form { margin-bottom: 12px; }
.pagination { display: flex; justify-content: flex-end; margin-top: 16px; }
.log-detail p { margin: 4px 0; word-break: break-all; font-size: 13px; }
</style>
