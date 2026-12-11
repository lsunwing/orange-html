<template>
  <div class="system-page">
    <el-card class="card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>角色管理</span>
          <div class="header-actions">
            <el-button v-permission="'SYS_ROLE_EDIT'" :disabled="!selectedRoles.length" @click="openBatchPermission">批量配置权限</el-button>
            <el-button v-permission="'SYS_ROLE_ADD'" type="primary" @click="openCreate">新增角色</el-button>
          </div>
        </div>
      </template>

      <el-form :model="query" label-width="80px" inline class="query-form">
        <el-form-item label="角色名称">
          <el-input v-model="query.roleName" placeholder="请输入角色名称" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="正常" :value="1" />
            <el-option label="停用" :value="0" />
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
      <template #header><span>角色列表</span></template>
      <el-table :data="roles" stripe v-loading="loading" style="width: 100%" @selection-change="onRoleSelectionChange">
        <el-table-column type="selection" width="50" />
        <el-table-column label="序号" width="70">
          <template #default="{ $index }">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="roleName" label="角色名称" min-width="150" />
        <el-table-column prop="roleCode" label="角色标识" min-width="150" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="类型" width="110">
          <template #default="{ row }">{{ row.roleType === 1 ? '系统预置' : '自定义' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="165" />
        <el-table-column label="操作" width="480" fixed="right">
          <template #default="{ row }">
            <el-button v-permission="'SYS_ROLE_EDIT'" type="primary" link @click="openEdit(row)">编辑</el-button>
            <el-button v-permission="'SYS_ROLE_EDIT'" type="primary" link @click="openPermissions(row)">分配权限</el-button>
            <el-button v-permission="'SYS_ROLE_ADD'" type="primary" link @click="openCopy(row)">复制</el-button>
            <el-button v-permission="'SYS_ROLE_EDIT'" type="success" link @click="openDataScope(row)">数据权限</el-button>
            <el-button v-permission="'SYS_ROLE_EDIT'" type="warning" link @click="toggleStatus(row)">{{ row.status === 1 ? '停用' : '启用' }}</el-button>
            <el-button v-permission="'SYS_ROLE_DELETE'" type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination background layout="total, prev, pager, next" :total="total"
                       v-model:current-page="pageNum" v-model:page-size="pageSize"
                       @current-change="loadRoles" />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogMode === 'create' ? '新增角色' : '编辑角色'" width="520px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色标识" prop="roleCode">
          <el-input v-model="form.roleCode" placeholder="如 DEPT_ADMIN" :disabled="dialogMode === 'edit'" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="2" placeholder="请输入角色描述" />
        </el-form-item>
        <el-form-item label="角色类型">
          <el-select v-model="form.roleType" style="width: 160px">
            <el-option label="系统预置" :value="1" />
            <el-option label="自定义" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 160px">
            <el-option label="正常" :value="1" />
            <el-option label="停用" :value="0" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitRole">确定</el-button>
      </template>
    </el-dialog>

    <!-- 分配权限 -->
    <el-dialog v-model="permissionVisible" :title="`分配权限 - ${permissionRoleName}`" width="560px">
      <div class="tip">各权限项独立勾选（目录/菜单不会自动包含下级）；按钮权限控制前端显示，接口权限由后端独立校验。</div>
      <el-tree
        ref="permissionTreeRef"
        :data="permissionTreeData"
        show-checkbox
        check-strictly
        node-key="id"
        default-expand-all
        :props="{ label: 'permissionName', children: 'children' }"
        style="margin-top: 12px"
      />
      <template #footer>
        <el-button @click="permissionVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitPermissions">保存</el-button>
      </template>
    </el-dialog>

    <!-- 配置数据权限 -->
    <el-dialog v-model="scopeVisible" :title="`数据权限 - ${scopeRoleName}`" width="560px">
      <div class="tip">多角色数据范围取并集；未配置数据范围的默认拒绝访问。</div>
      <el-form label-width="120px" style="margin-top: 12px">
        <el-form-item label="数据范围">
          <el-radio-group v-model="scopeForm.scopeType">
            <el-radio :value="1">全部数据</el-radio>
            <el-radio :value="2">本部门及下级</el-radio>
            <el-radio :value="3">本部门</el-radio>
            <el-radio :value="4">本人数据</el-radio>
            <el-radio :value="5">指定部门</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="scopeForm.scopeType === 5" label="指定部门">
          <el-tree
            ref="scopeDeptTreeRef"
            :data="scopeDeptTree"
            show-checkbox
            node-key="id"
            default-expand-all
            :props="{ label: 'deptName', children: 'children' }"
            style="width: 100%; border: 1px solid #dcdfe6; border-radius: 4px; padding: 8px"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="scopeVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitDataScope">保存</el-button>
      </template>
    </el-dialog>

    <!-- 批量配置权限（第五阶段） -->
    <el-dialog v-model="batchPermissionVisible" title="批量配置权限" width="560px">
      <div class="tip">已选择 {{ selectedRoles.length }} 个角色；各权限项独立勾选，目录/菜单不会自动包含下级。</div>
      <el-form label-width="90px" style="margin-top: 12px">
        <el-form-item label="配置方式">
          <el-radio-group v-model="batchForm.mode">
            <el-radio value="replace">覆盖</el-radio>
            <el-radio value="add">追加</el-radio>
            <el-radio value="remove">移除</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="权限">
          <el-tree
            ref="batchTreeRef"
            :data="permissionTreeData"
            show-checkbox
            check-strictly
            node-key="id"
            default-expand-all
            :props="{ label: 'permissionName', children: 'children' }"
            style="width: 100%; border: 1px solid #dcdfe6; border-radius: 4px; padding: 8px; max-height: 320px; overflow: auto"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchPermissionVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitBatchPermission">保存</el-button>
      </template>
    </el-dialog>

    <!-- 复制角色（第五阶段） -->
    <el-dialog v-model="copyVisible" title="复制角色" width="520px">
      <div class="tip">基于「{{ copySourceName }}」创建新角色，可选择是否一并复制功能权限与数据权限。</div>
      <el-form ref="copyFormRef" :model="copyForm" :rules="copyRules" label-width="100px" style="margin-top: 12px">
        <el-form-item label="新角色名称" prop="roleName">
          <el-input v-model="copyForm.roleName" placeholder="请输入新角色名称" />
        </el-form-item>
        <el-form-item label="新角色标识" prop="roleCode">
          <el-input v-model="copyForm.roleCode" placeholder="如 DEPT_ADMIN_COPY" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="copyForm.description" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="复制功能权限">
          <el-switch v-model="copyForm.copyPermissions" />
        </el-form-item>
        <el-form-item label="复制数据权限">
          <el-switch v-model="copyForm.copyDataScope" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="copyVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitCopy">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { nextTick, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  assignRoleDataScope,
  assignRolePermissions,
  batchAssignRolePermissions,
  changeRoleStatus,
  copyRole,
  createRole,
  deleteRole,
  departmentTree,
  getRoleDataScope,
  getRolePermissions,
  listRoles,
  permissionTree,
  updateRole
} from '@/api/system'

const query = reactive({ roleName: '', status: null, createTime: [] })
const roles = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const submitting = ref(false)

const dialogVisible = ref(false)
const dialogMode = ref('create')
const editingId = ref(null)
const formRef = ref(null)
const form = reactive({ roleName: '', roleCode: '', description: '', roleType: 2, sort: 0, status: 1 })
const rules = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  roleCode: [{ required: true, message: '请输入角色标识', trigger: 'blur' }]
}

const permissionVisible = ref(false)
const permissionRoleName = ref('')
const permissionRoleId = ref(null)
const permissionTreeRef = ref(null)
const permissionTreeData = ref([])

const scopeVisible = ref(false)
const scopeRoleId = ref(null)
const scopeRoleName = ref('')
const scopeForm = reactive({ scopeType: 1 })
const scopeDeptTree = ref([])
const scopeDeptTreeRef = ref(null)

// 第五阶段：批量配置权限、复制角色
const selectedRoles = ref([])
const batchPermissionVisible = ref(false)
const batchTreeRef = ref(null)
const batchForm = reactive({ mode: 'replace' })
const copyVisible = ref(false)
const copySourceId = ref(null)
const copySourceName = ref('')
const copyFormRef = ref(null)
const copyForm = reactive({ roleName: '', roleCode: '', description: '', copyPermissions: true, copyDataScope: true })
const copyRules = {
  roleName: [{ required: true, message: '请输入新角色名称', trigger: 'blur' }],
  roleCode: [{ required: true, message: '请输入新角色标识', trigger: 'blur' }]
}

function onRoleSelectionChange(rows) {
  selectedRoles.value = rows
}

async function loadRoles() {
  loading.value = true
  try {
    const result = await listRoles({
      roleName: query.roleName,
      status: query.status,
      startTime: query.createTime?.[0],
      endTime: query.createTime?.[1]
    })
    roles.value = result.data || []
    total.value = result.total || 0
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pageNum.value = 1
  loadRoles()
}

function handleReset() {
  query.roleName = ''
  query.status = null
  query.createTime = []
  handleSearch()
}

function resetForm() {
  form.roleName = ''
  form.roleCode = ''
  form.description = ''
  form.roleType = 2
  form.sort = 0
  form.status = 1
}

function openCreate() {
  dialogMode.value = 'create'
  editingId.value = null
  resetForm()
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

function openEdit(row) {
  dialogMode.value = 'edit'
  editingId.value = row.id
  form.roleName = row.roleName
  form.roleCode = row.roleCode
  form.description = row.description || ''
  form.roleType = row.roleType
  form.sort = row.sort || 0
  form.status = row.status
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

async function submitRole() {
  await formRef.value.validate()
  submitting.value = true
  try {
    if (dialogMode.value === 'create') {
      await createRole({ ...form })
      ElMessage.success('创建成功')
    } else {
      await updateRole(editingId.value, { ...form })
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    loadRoles()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

async function openPermissions(row) {
  permissionRoleId.value = row.id
  permissionRoleName.value = row.roleName
  try {
    const [treeResult, idsResult] = await Promise.all([permissionTree(), getRolePermissions(row.id)])
    permissionTreeData.value = treeResult.data || []
    permissionVisible.value = true
    await nextTick()
    permissionTreeRef.value?.setCheckedKeys(idsResult.data || [])
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function submitPermissions() {
  // 独立勾选模式下 getCheckedKeys() 即全部真实选中的权限，无需再合并半选父节点
  const permissionIds = permissionTreeRef.value?.getCheckedKeys() || []
  submitting.value = true
  try {
    await assignRolePermissions(permissionRoleId.value, { permissionIds })
    ElMessage.success('权限配置成功')
    permissionVisible.value = false
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

async function openDataScope(row) {
  scopeRoleId.value = row.id
  scopeRoleName.value = row.roleName
  scopeForm.scopeType = 1
  try {
    const [treeResult, scopeResult] = await Promise.all([departmentTree(), getRoleDataScope(row.id)])
    scopeDeptTree.value = treeResult.data || []
    const scope = scopeResult.data || {}
    scopeForm.scopeType = scope.scopeType && scope.scopeType > 0 ? scope.scopeType : 1
    scopeVisible.value = true
    await nextTick()
    scopeDeptTreeRef.value?.setCheckedKeys(scope.deptIds || [])
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function submitDataScope() {
  const deptIds = scopeForm.scopeType === 5 ? (scopeDeptTreeRef.value?.getCheckedKeys() || []) : []
  if (scopeForm.scopeType === 5 && deptIds.length === 0) {
    ElMessage.warning('请至少选择一个部门')
    return
  }
  submitting.value = true
  try {
    await assignRoleDataScope(scopeRoleId.value, { scopeType: scopeForm.scopeType, deptIds })
    ElMessage.success('数据权限配置成功')
    scopeVisible.value = false
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

async function toggleStatus(row) {
  const next = row.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(`确定要${next === 1 ? '启用' : '停用'}角色「${row.roleName}」吗？`, '提示', { type: 'warning' })
    await changeRoleStatus(row.id, { status: next })
    ElMessage.success('状态更新成功')
    loadRoles()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error(error.message)
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除角色「${row.roleName}」吗？`, '提示', { type: 'warning' })
    await deleteRole(row.id)
    ElMessage.success('删除成功')
    loadRoles()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error(error.message)
  }
}

async function openBatchPermission() {
  if (!selectedRoles.value.length) return
  batchForm.mode = 'replace'
  try {
    const treeResult = await permissionTree()
    permissionTreeData.value = treeResult.data || []
    batchPermissionVisible.value = true
    await nextTick()
    batchTreeRef.value?.setCheckedKeys([])
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function submitBatchPermission() {
  // 独立勾选模式下 getCheckedKeys() 即全部真实选中的权限，无需再合并半选父节点
  const permissionIds = batchTreeRef.value?.getCheckedKeys() || []
  submitting.value = true
  try {
    const result = await batchAssignRolePermissions({
      roleIds: selectedRoles.value.map((r) => r.id),
      permissionIds,
      mode: batchForm.mode
    })
    ElMessage.success(`批量配置成功，已更新 ${(result.changedRoles || []).length} 个角色`)
    batchPermissionVisible.value = false
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

function openCopy(row) {
  copySourceId.value = row.id
  copySourceName.value = row.roleName
  copyForm.roleName = row.roleName + ' - 副本'
  copyForm.roleCode = row.roleCode + '_COPY'
  copyForm.description = row.description || ''
  copyForm.copyPermissions = true
  copyForm.copyDataScope = true
  copyFormRef.value?.clearValidate()
  copyVisible.value = true
}

async function submitCopy() {
  await copyFormRef.value.validate()
  submitting.value = true
  try {
    await copyRole(copySourceId.value, { ...copyForm })
    ElMessage.success('角色复制成功')
    copyVisible.value = false
    loadRoles()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

onMounted(loadRoles)
</script>

<style lang="scss" scoped>
.system-page { display: flex; flex-direction: column; gap: 16px; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.header-actions { display: flex; gap: 8px; }
.query-form { display: flex; flex-wrap: wrap; align-items: center; :deep(.el-form-item__content) { line-height: normal; } :deep(.el-form-item) { margin-bottom: 8px; } }
.query-actions { margin-left: auto; }
.pagination { display: flex; justify-content: flex-end; margin-top: 16px; }
.tip { color: #909399; font-size: 13px; line-height: 1.5; }
</style>
