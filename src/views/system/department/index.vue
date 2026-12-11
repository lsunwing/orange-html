<template>
  <div class="system-page">
    <el-card class="card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>部门管理</span>
          <div>
            <el-button @click="toggleExpand">{{ expanded ? '全部折叠' : '全部展开' }}</el-button>
            <el-button v-permission="'SYS_DEPT_ADD'" type="primary" @click="openCreate">新增部门</el-button>
          </div>
        </div>
      </template>

      <el-form :model="query" label-width="80px" inline class="query-form">
        <el-form-item label="部门名称">
          <el-input v-model="query.deptName" placeholder="请输入部门名称" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="正常" :value="1" />
            <el-option label="停用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item class="query-actions">
          <el-button type="primary" @click="queryKeyword = { ...query }">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="card" shadow="never">
      <template #header><span>组织架构</span></template>
      <el-table
        :data="filteredTree"
        row-key="id"
        :tree-props="{ children: 'children' }"
        :default-expand-all="expanded"
        stripe
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="deptName" label="部门名称" min-width="220" />
        <el-table-column prop="deptCode" label="部门编码" min-width="130" />
        <el-table-column prop="deptPath" label="层级路径" min-width="150" show-overflow-tooltip />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="leaderUserId" label="负责人ID" width="110" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="165" />
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button v-permission="'SYS_DEPT_ADD'" type="primary" link @click="openCreate(row)">新增下级</el-button>
            <el-button v-permission="'SYS_DEPT_EDIT'" type="primary" link @click="openEdit(row)">编辑</el-button>
            <el-button type="info" link @click="openUsers(row)">用户</el-button>
            <el-button v-permission="'SYS_DEPT_EDIT'" type="warning" link @click="toggleStatus(row)">{{ row.status === 1 ? '停用' : '启用' }}</el-button>
            <el-button v-permission="'SYS_DEPT_DELETE'" type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogMode === 'create' ? '新增部门' : '编辑部门'" width="560px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="上级部门">
          <el-select v-model="form.parentId" placeholder="顶级部门" clearable style="width: 100%">
            <el-option label="顶级部门" :value="0" />
            <el-option v-for="item in deptOptions" :key="item.id" :label="item.label" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="部门编码" prop="deptCode">
          <el-input v-model="form.deptCode" placeholder="如 DEV" />
        </el-form-item>
        <el-form-item label="部门名称" prop="deptName">
          <el-input v-model="form.deptName" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="负责人ID">
          <el-input-number v-model="form.leaderUserId" :min="0" :controls="false" placeholder="可留空" />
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
        <el-button type="primary" :loading="submitting" @click="submitDepartment">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="usersVisible" :title="`部门用户 - ${currentDeptName}`" width="720px">
      <el-table :data="deptUsers" stripe style="width: 100%">
        <el-table-column prop="username" label="登录账号" min-width="130" />
        <el-table-column prop="realName" label="姓名" min-width="120" />
        <el-table-column prop="phone" label="手机号" min-width="140" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <template #footer><el-button @click="usersVisible = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  changeDepartmentStatus,
  createDepartment,
  deleteDepartment,
  departmentTree,
  departmentUsers,
  updateDepartment
} from '@/api/system'

const tree = ref([])
const loading = ref(false)
const submitting = ref(false)
const expanded = ref(true)
const query = reactive({ deptName: '', status: null })
const queryKeyword = ref({ deptName: '', status: null })

const deptOptions = computed(() => flattenTree(tree.value))
const filteredTree = computed(() => filterTree(tree.value, queryKeyword.value))

const dialogVisible = ref(false)
const dialogMode = ref('create')
const editingId = ref(null)
const formRef = ref(null)
const form = reactive({
  parentId: 0, deptCode: '', deptName: '', sort: 0, leaderUserId: null, status: 1
})
const rules = {
  deptCode: [{ required: true, message: '请输入部门编码', trigger: 'blur' }],
  deptName: [{ required: true, message: '请输入部门名称', trigger: 'blur' }]
}

const usersVisible = ref(false)
const currentDeptName = ref('')
const deptUsers = ref([])

function flattenTree(nodes, level = 0, result = []) {
  ;(nodes || []).forEach((node) => {
    result.push({ id: node.id, label: `${'　'.repeat(level)}${node.deptName}` })
    flattenTree(node.children, level + 1, result)
  })
  return result
}

function filterTree(nodes, condition) {
  const result = []
  ;(nodes || []).forEach((node) => {
    const children = filterTree(node.children, condition)
    const nameMatch = !condition.deptName || (node.deptName || '').includes(condition.deptName)
    const statusMatch = condition.status === null || condition.status === undefined || node.status === condition.status
    if (nameMatch && statusMatch || children.length) {
      result.push({ ...node, children })
    }
  })
  return result
}

async function loadTree() {
  loading.value = true
  try {
    const result = await departmentTree()
    tree.value = result.data || []
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    loading.value = false
  }
}

function resetQuery() {
  query.deptName = ''
  query.status = null
  queryKeyword.value = { deptName: '', status: null }
}

function toggleExpand() {
  expanded.value = !expanded.value
}

function resetForm() {
  form.parentId = 0
  form.deptCode = ''
  form.deptName = ''
  form.sort = 0
  form.leaderUserId = null
  form.status = 1
}

function openCreate(parent) {
  dialogMode.value = 'create'
  editingId.value = null
  resetForm()
  form.parentId = parent ? parent.id : 0
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

function openEdit(row) {
  dialogMode.value = 'edit'
  editingId.value = row.id
  form.parentId = row.parentId || 0
  form.deptCode = row.deptCode
  form.deptName = row.deptName
  form.sort = row.sort || 0
  form.leaderUserId = row.leaderUserId || null
  form.status = row.status
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

async function submitDepartment() {
  await formRef.value.validate()
  submitting.value = true
  try {
    const payload = { ...form, leaderUserId: form.leaderUserId || null }
    if (dialogMode.value === 'create') {
      await createDepartment(payload)
      ElMessage.success('创建成功')
    } else {
      await updateDepartment(editingId.value, payload)
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    loadTree()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

async function toggleStatus(row) {
  const next = row.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(`确定要${next === 1 ? '启用' : '停用'}部门「${row.deptName}」吗？`, '提示', { type: 'warning' })
    await changeDepartmentStatus(row.id, { status: next })
    ElMessage.success('状态更新成功')
    loadTree()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error(error.message)
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除部门「${row.deptName}」吗？`, '提示', { type: 'warning' })
    await deleteDepartment(row.id)
    ElMessage.success('删除成功')
    loadTree()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error(error.message)
  }
}

async function openUsers(row) {
  currentDeptName.value = row.deptName
  try {
    const result = await departmentUsers(row.id)
    deptUsers.value = result.data || []
    usersVisible.value = true
  } catch (error) {
    ElMessage.error(error.message)
  }
}

onMounted(loadTree)
</script>

<style lang="scss" scoped>
.system-page { display: flex; flex-direction: column; gap: 16px; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.query-form { display: flex; flex-wrap: wrap; align-items: center; :deep(.el-form-item__content) { line-height: normal; } :deep(.el-form-item) { margin-bottom: 8px; } }
.query-actions { margin-left: auto; }
</style>
