<template>
  <div class="system-page">
    <el-card class="card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <div class="header-actions">
            <el-button :loading="exporting" @click="handleExport">导出</el-button>
            <el-button v-permission="'SYS_USER_ADD'" @click="openImport">批量导入</el-button>
            <el-button v-permission="'SYS_USER_EDIT'" :disabled="!selectedUsers.length" @click="openBatchDept">批量调部门</el-button>
            <el-button v-permission="'SYS_USER_ADD'" type="primary" @click="openCreate">新增用户</el-button>
          </div>
        </div>
      </template>

      <el-form :model="query" label-width="90px" inline class="query-form">
        <el-form-item label="账号/姓名">
          <el-input v-model="query.username" placeholder="登录账号或姓名" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="角色">
          <el-input v-model="query.roleName" placeholder="角色名称" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item label="部门">
          <el-input v-model="query.departmentName" placeholder="部门名称" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="正常" :value="1" />
            <el-option label="禁用" :value="2" />
            <el-option label="锁定" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="query.createTime"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 260px"
            clearable
          />
        </el-form-item>
        <el-form-item class="query-actions">
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="card" shadow="never">
      <template #header><span>用户列表</span></template>
      <el-table :data="users" stripe v-loading="loading" style="width: 100%" @selection-change="onUserSelectionChange">
        <el-table-column type="selection" width="50" />
        <el-table-column label="序号" width="70">
          <template #default="{ $index }">{{ (pageNum - 1) * pageSize + $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="username" label="登录账号" min-width="120" />
        <el-table-column prop="realName" label="姓名" min-width="110" />
        <el-table-column prop="phone" label="手机号" min-width="130" />
        <el-table-column prop="deptNames" label="所属部门" min-width="160" show-overflow-tooltip />
        <el-table-column prop="roleNames" label="角色" min-width="140" show-overflow-tooltip />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="165" />
        <el-table-column label="操作" width="400" fixed="right">
          <template #default="{ row }">
            <el-button v-permission="'SYS_USER_EDIT'" type="primary" link @click="openEdit(row)">编辑</el-button>
            <el-button v-permission="'SYS_USER_EDIT'" type="primary" link @click="openAssign(row)">分配部门</el-button>
            <el-button v-permission="'SYS_USER_EDIT'" type="success" link @click="openRoles(row)">分配角色</el-button>
            <el-button v-permission="'SYS_USER_EDIT'" type="warning" link @click="openPassword(row)">重置密码</el-button>
            <el-button v-permission="'SYS_USER_EDIT'" type="info" link @click="toggleStatus(row)">{{ row.status === 1 ? '禁用' : '启用' }}</el-button>
            <el-button v-permission="'SYS_USER_DELETE'" type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next"
          :total="total"
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          @current-change="loadUsers"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <!-- 新增 / 编辑用户 -->
    <el-dialog v-model="dialogVisible" :title="dialogMode === 'create' ? '新增用户' : '编辑用户'" width="620px">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="登录账号" prop="username">
          <el-input v-model="form.username" placeholder="请输入登录账号" :disabled="dialogMode === 'edit'" />
        </el-form-item>
        <el-form-item :label="dialogMode === 'create' ? '初始密码' : '修改密码'" prop="password">
          <el-input v-model="form.password" type="password" show-password
                    :placeholder="dialogMode === 'create' ? '请输入初始密码' : '留空表示不修改密码'" />
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 180px">
            <el-option label="正常" :value="1" />
            <el-option label="禁用" :value="2" />
            <el-option label="锁定" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属部门" prop="deptIds">
          <el-select v-model="form.deptIds" multiple collapse-tags collapse-tags-tooltip
                     placeholder="可多选" style="width: 100%" @change="syncPrimary">
            <el-option v-for="item in deptOptions" :key="item.id" :label="item.label" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="主部门">
          <el-select v-model="form.primaryDeptId" placeholder="请选择主部门" style="width: 220px">
            <el-option v-for="item in primaryOptions" :key="item.id" :label="item.label" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitUser">确定</el-button>
      </template>
    </el-dialog>

    <!-- 分配部门 -->
    <el-dialog v-model="assignVisible" title="分配部门" width="520px">
      <div class="dialog-tip">当前用户：{{ assignForm.username }}</div>
      <el-form label-width="100px">
        <el-form-item label="所属部门">
          <el-select v-model="assignForm.deptIds" multiple collapse-tags collapse-tags-tooltip
                     placeholder="可多选" style="width: 100%" @change="syncAssignPrimary">
            <el-option v-for="item in deptOptions" :key="item.id" :label="item.label" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="主部门">
          <el-select v-model="assignForm.primaryDeptId" placeholder="请选择主部门" style="width: 220px">
            <el-option v-for="item in assignPrimaryOptions" :key="item.id" :label="item.label" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitAssign">保存</el-button>
      </template>
    </el-dialog>

    <!-- 重置密码 -->
    <el-dialog v-model="passwordVisible" title="重置密码" width="440px">
      <div class="dialog-tip">当前用户：{{ passwordForm.username }}</div>
      <el-form label-width="90px">
        <el-form-item label="新密码">
          <el-input v-model="passwordForm.password" type="password" show-password placeholder="至少 6 位" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitPassword">确定</el-button>
      </template>
    </el-dialog>

    <!-- 分配角色（支持部门维度） -->
    <el-dialog v-model="roleVisible" :title="`分配角色 - ${roleUserName}`" width="720px">
      <div class="dialog-tip">勾选角色后可指定授权部门；选择"全局"表示角色不受部门限制。同一角色可在不同部门授予不同身份。</div>
      <el-table :data="roleRows" stripe style="width: 100%" v-loading="roleLoading">
        <el-table-column width="60">
          <template #default="{ row }"><el-checkbox v-model="row.checked" /></template>
        </el-table-column>
        <el-table-column prop="roleName" label="角色名称" min-width="140" />
        <el-table-column prop="roleCode" label="角色标识" min-width="130" />
        <el-table-column label="授权部门" min-width="220">
          <template #default="{ row }">
            <el-select v-model="row.deptId" :disabled="!row.checked" clearable placeholder="全局"
                       style="width: 100%">
              <el-option label="全局（不限部门）" :value="null" />
              <el-option v-for="item in roleDeptOptions" :key="item.deptId"
                         :label="item.deptName" :value="item.deptId" />
            </el-select>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="roleVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitRoles">保存</el-button>
      </template>
    </el-dialog>

    <!-- 批量导入用户（第五阶段） -->
    <el-dialog v-model="importVisible" title="批量导入用户" width="560px">
      <div class="dialog-tip">
        支持 .xlsx / .xls 文件。列顺序：账号 | 姓名 | 密码 | 手机号 | 邮箱 | 部门编码 | 状态。
        账号/姓名/部门编码必填，密码留空使用默认密码，部门编码多个用 / 分隔。
      </div>
      <el-button link type="primary" @click="handleDownloadTemplate">下载导入模板</el-button>
      <el-form label-width="100px" style="margin-top: 12px">
        <el-form-item label="默认密码">
          <el-input v-model="importForm.defaultPassword" placeholder="留空默认为 123456" />
        </el-form-item>
        <el-form-item label="Excel 文件">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :limit="1"
            accept=".xlsx,.xls"
            :on-change="onImportFileChange"
            :on-exceed="handleImportExceed"
          >
            <el-button type="primary" plain>选择文件</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <div v-if="importResult" class="import-result">
        <el-alert
          :title="`导入完成：成功 ${importResult.success} 条，失败 ${importResult.fail} 条`"
          :type="importResult.fail ? 'warning' : 'success'"
          :closable="false"
          show-icon
        />
        <ul v-if="importResult.errors?.length" class="error-list">
          <li v-for="(err, idx) in importResult.errors" :key="idx">{{ err }}</li>
        </ul>
      </div>
      <template #footer>
        <el-button @click="importVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitImport">开始导入</el-button>
      </template>
    </el-dialog>

    <!-- 批量调整部门（第五阶段） -->
    <el-dialog v-model="batchDeptVisible" title="批量调整部门" width="520px">
      <div class="dialog-tip">已选择 {{ selectedUsers.length }} 个用户；调整会重新计算这些用户的角色与数据权限。</div>
      <el-form label-width="90px" style="margin-top: 12px">
        <el-form-item label="调整方式">
          <el-radio-group v-model="batchDeptForm.mode">
            <el-radio value="replace">覆盖（替换现有部门）</el-radio>
            <el-radio value="add">追加（保留现有部门）</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="目标部门">
          <el-select v-model="batchDeptForm.deptIds" multiple collapse-tags collapse-tags-tooltip
                     placeholder="可多选" style="width: 100%" @change="syncBatchPrimary">
            <el-option v-for="item in deptOptions" :key="item.id" :label="item.label" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="batchDeptForm.mode === 'replace'" label="主部门">
          <el-select v-model="batchDeptForm.primaryDeptId" placeholder="请选择主部门" style="width: 220px">
            <el-option v-for="item in batchPrimaryOptions" :key="item.id" :label="item.label" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchDeptVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitBatchDept">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  assignUserDepartments,
  assignUserRoles,
  batchAdjustUserDepartments,
  changeUserStatus,
  createUser,
  deleteUser,
  downloadImportTemplate,
  exportUsers,
  getUser,
  getUserDepartments,
  getUserRoles,
  importUsers,
  listDepartmentOptions,
  listRoles,
  listUsers,
  resetUserPassword,
  updateUser
} from '@/api/system'

const query = reactive({ username: '', roleName: '', departmentName: '', status: null, createTime: [] })
const users = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const submitting = ref(false)
const exporting = ref(false)
const deptTree = ref([])

const deptOptions = computed(() => flattenTree(deptTree.value))
const primaryOptions = computed(() => deptOptions.value.filter((item) => form.deptIds.includes(item.id)))
const assignPrimaryOptions = computed(() => deptOptions.value.filter((item) => assignForm.deptIds.includes(item.id)))

const dialogVisible = ref(false)
const dialogMode = ref('create')
const editingId = ref(null)
const formRef = ref(null)
const form = reactive({
  username: '', password: '', realName: '', phone: '', email: '', status: 1,
  deptIds: [], primaryDeptId: null
})
const formRules = {
  username: [{ required: true, message: '请输入登录账号', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  deptIds: [{ type: 'array', min: 1, message: '请至少选择一个部门', trigger: 'change' }]
}

const assignVisible = ref(false)
const assignForm = reactive({ userId: null, username: '', deptIds: [], primaryDeptId: null })
const passwordVisible = ref(false)
const passwordForm = reactive({ userId: null, username: '', password: '' })

const roleVisible = ref(false)
const roleLoading = ref(false)
const roleUserId = ref(null)
const roleUserName = ref('')
const roleRows = ref([])
const roleDeptOptions = ref([])

// 第五阶段：批量导入、批量调部门
const selectedUsers = ref([])
const importVisible = ref(false)
const uploadRef = ref(null)
const importFile = ref(null)
const importForm = reactive({ defaultPassword: '' })
const importResult = ref(null)
const batchDeptVisible = ref(false)
const batchDeptForm = reactive({ mode: 'replace', deptIds: [], primaryDeptId: null })
const batchPrimaryOptions = computed(() => deptOptions.value.filter((item) => batchDeptForm.deptIds.includes(item.id)))

function onUserSelectionChange(rows) {
  selectedUsers.value = rows
}

function flattenTree(nodes, level = 0, result = []) {
  ;(nodes || []).forEach((node) => {
    result.push({ id: node.id, label: `${'　'.repeat(level)}${node.deptName}` })
    flattenTree(node.children, level + 1, result)
  })
  return result
}

function statusText(status) {
  return { 1: '正常', 2: '禁用', 3: '锁定' }[status] || '未知'
}

function statusTagType(status) {
  return { 1: 'success', 2: 'danger', 3: 'warning' }[status] || 'info'
}

async function loadUsers() {
  loading.value = true
  try {
    const result = await listUsers({
      username: query.username,
      roleName: query.roleName,
      departmentName: query.departmentName,
      status: query.status,
      startTime: query.createTime?.[0],
      endTime: query.createTime?.[1],
      pageNum: pageNum.value,
      pageSize: pageSize.value
    })
    users.value = result.data || []
    total.value = result.total || 0
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    loading.value = false
  }
}

async function handleExport() {
  exporting.value = true
  try {
    const { blob, filename } = await exportUsers({
      username: query.username,
      roleName: query.roleName,
      departmentName: query.departmentName,
      status: query.status,
      startTime: query.createTime?.[0],
      endTime: query.createTime?.[1]
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    exporting.value = false
  }
}

async function loadDeptOptions() {
  try {
    const result = await listDepartmentOptions()
    deptTree.value = result.data || []
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function handleSearch() {
  pageNum.value = 1
  loadUsers()
}

function handleReset() {
  query.username = ''
  query.roleName = ''
  query.departmentName = ''
  query.status = null
  query.createTime = []
  handleSearch()
}

function handleSizeChange() {
  pageNum.value = 1
  loadUsers()
}

function resetForm() {
  form.username = ''
  form.password = ''
  form.realName = ''
  form.phone = ''
  form.email = ''
  form.status = 1
  form.deptIds = []
  form.primaryDeptId = null
}

function openCreate() {
  dialogMode.value = 'create'
  editingId.value = null
  resetForm()
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

async function openEdit(row) {
  dialogMode.value = 'edit'
  editingId.value = row.id
  resetForm()
  try {
    const result = await getUser(row.id)
    const user = result.data.user
    form.username = user.username
    form.realName = user.realName
    form.phone = user.phone || ''
    form.email = user.email || ''
    form.status = user.status
    form.primaryDeptId = user.primaryDeptId
    form.deptIds = result.data.deptIds || []
    formRef.value?.clearValidate()
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function syncPrimary() {
  if (!form.deptIds.includes(form.primaryDeptId)) form.primaryDeptId = form.deptIds[0] || null
}

function syncAssignPrimary() {
  if (!assignForm.deptIds.includes(assignForm.primaryDeptId)) {
    assignForm.primaryDeptId = assignForm.deptIds[0] || null
  }
}

async function submitUser() {
  await formRef.value.validate()
  submitting.value = true
  try {
    const payload = {
      username: form.username,
      realName: form.realName,
      phone: form.phone,
      email: form.email,
      status: form.status,
      deptIds: form.deptIds,
      primaryDeptId: form.primaryDeptId
    }
    if (dialogMode.value === 'create') {
      await createUser({ ...payload, password: form.password })
      ElMessage.success('创建成功')
    } else {
      if (form.password) payload.password = form.password
      await updateUser(editingId.value, payload)
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    loadUsers()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

async function openAssign(row) {
  assignForm.userId = row.id
  assignForm.username = row.username
  assignForm.deptIds = []
  assignForm.primaryDeptId = null
  try {
    const result = await getUserDepartments(row.id)
    assignForm.deptIds = (result.data || []).map((item) => item.deptId)
    const primary = (result.data || []).find((item) => item.isPrimary === 1)
    assignForm.primaryDeptId = primary ? primary.deptId : assignForm.deptIds[0] || null
    assignVisible.value = true
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function submitAssign() {
  if (!assignForm.deptIds.length) {
    ElMessage.warning('请至少选择一个部门')
    return
  }
  submitting.value = true
  try {
    await assignUserDepartments(assignForm.userId, {
      deptIds: assignForm.deptIds,
      primaryDeptId: assignForm.primaryDeptId
    })
    ElMessage.success('部门分配成功')
    assignVisible.value = false
    loadUsers()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

async function openRoles(row) {
  roleUserId.value = row.id
  roleUserName.value = row.username
  roleLoading.value = true
  try {
    const [rolesRes, grantsRes, deptsRes] = await Promise.all([
      listRoles({}), getUserRoles(row.id), getUserDepartments(row.id)
    ])
    const grants = grantsRes.data || []
    roleDeptOptions.value = (deptsRes.data || []).map((item) => {
      const match = deptOptions.value.find((option) => option.id === item.deptId)
      return { deptId: item.deptId, deptName: match ? match.label.trim() : `部门 ${item.deptId}` }
    })
    roleRows.value = (rolesRes.data || []).map((role) => {
      const grant = grants.find((item) => item.roleId === role.id)
      return {
        roleId: role.id,
        roleCode: role.roleCode,
        roleName: role.roleName,
        checked: !!grant,
        deptId: grant ? grant.deptId : null
      }
    })
    roleVisible.value = true
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    roleLoading.value = false
  }
}

async function submitRoles() {
  const assignments = roleRows.value
    .filter((row) => row.checked)
    .map((row) => ({ roleId: row.roleId, deptId: row.deptId }))
  submitting.value = true
  try {
    await assignUserRoles(roleUserId.value, { assignments })
    ElMessage.success('角色分配成功')
    roleVisible.value = false
    loadUsers()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

function openPassword(row) {
  passwordForm.userId = row.id
  passwordForm.username = row.username
  passwordForm.password = ''
  passwordVisible.value = true
}

async function submitPassword() {
  if (!passwordForm.password || passwordForm.password.length < 6) {
    ElMessage.warning('密码长度不能少于 6 位')
    return
  }
  submitting.value = true
  try {
    await resetUserPassword(passwordForm.userId, { password: passwordForm.password })
    ElMessage.success('密码重置成功')
    passwordVisible.value = false
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

async function toggleStatus(row) {
  const next = row.status === 1 ? 2 : 1
  try {
    await ElMessageBox.confirm(`确定要${next === 1 ? '启用' : '禁用'}用户「${row.username}」吗？`, '提示', { type: 'warning' })
    await changeUserStatus(row.id, { status: next })
    ElMessage.success('状态更新成功')
    loadUsers()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error(error.message)
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除用户「${row.username}」吗？`, '提示', { type: 'warning' })
    await deleteUser(row.id)
    ElMessage.success('删除成功')
    loadUsers()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error(error.message)
  }
}

async function handleDownloadTemplate() {
  try {
    const { blob, filename } = await downloadImportTemplate()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function openImport() {
  importForm.defaultPassword = ''
  importResult.value = null
  importFile.value = null
  uploadRef.value?.clearFiles()
  importVisible.value = true
}

function onImportFileChange(file) {
  importFile.value = file.raw
}

function handleImportExceed(files) {
  uploadRef.value?.clearFiles()
  importFile.value = files[0].raw
  ElMessage.warning('每次只能导入一个文件，已替换为最新选择的文件')
}

async function submitImport() {
  if (!importFile.value) {
    ElMessage.warning('请先选择 Excel 文件')
    return
  }
  submitting.value = true
  try {
    const result = await importUsers(importFile.value, importForm.defaultPassword || null)
    importResult.value = result.data
    if (result.data.fail === 0) ElMessage.success('导入成功')
    loadUsers()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

function syncBatchPrimary() {
  if (!batchDeptForm.deptIds.includes(batchDeptForm.primaryDeptId)) {
    batchDeptForm.primaryDeptId = batchDeptForm.deptIds[0] || null
  }
}

function openBatchDept() {
  if (!selectedUsers.value.length) return
  batchDeptForm.mode = 'replace'
  batchDeptForm.deptIds = []
  batchDeptForm.primaryDeptId = null
  batchDeptVisible.value = true
}

async function submitBatchDept() {
  if (!batchDeptForm.deptIds.length) {
    ElMessage.warning('请至少选择一个目标部门')
    return
  }
  submitting.value = true
  try {
    const result = await batchAdjustUserDepartments({
      userIds: selectedUsers.value.map((u) => u.id),
      deptIds: batchDeptForm.deptIds,
      primaryDeptId: batchDeptForm.primaryDeptId,
      mode: batchDeptForm.mode
    })
    ElMessage.success(`批量调整成功，已更新 ${(result.changedUsers || []).length} 个用户`)
    batchDeptVisible.value = false
    loadUsers()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadDeptOptions()
  loadUsers()
})
</script>

<style lang="scss" scoped>
.system-page { display: flex; flex-direction: column; gap: 16px; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.header-actions { display: flex; gap: 8px; }
.query-form { display: flex; flex-wrap: wrap; align-items: center; :deep(.el-form-item__content) { line-height: normal; } :deep(.el-form-item) { margin-bottom: 8px; } }
.query-actions { margin-left: auto; }
.pagination { display: flex; justify-content: flex-end; margin-top: 16px; }
.dialog-tip { margin-bottom: 16px; color: #606266; }
.import-result { margin-top: 12px; }
.error-list { margin: 10px 0 0; padding-left: 20px; max-height: 180px; overflow: auto; color: #f56c6c; font-size: 13px; line-height: 1.8; }
</style>
