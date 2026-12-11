<template>
  <div class="system-page">
    <el-card class="card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>权限管理</span>
          <div>
            <el-button @click="expanded = !expanded">{{ expanded ? '全部折叠' : '全部展开' }}</el-button>
            <el-button v-permission="'SYS_PERMISSION_ADD'" type="primary" @click="openCreate()">新增权限</el-button>
          </div>
        </div>
      </template>
      <div class="tip">权限分为目录、菜单、按钮、接口四类；按钮权限只控制前端显示，接口权限由后端独立校验。</div>
    </el-card>

    <el-card class="card" shadow="never">
      <template #header><span>权限树</span></template>
      <el-table
        :data="tree"
        row-key="id"
        :tree-props="{ children: 'children' }"
        :default-expand-all="expanded"
        stripe
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="permissionName" label="权限名称" min-width="200" />
        <el-table-column prop="permissionCode" label="权限编码" min-width="180" />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="typeTagType(row.permissionType)">{{ typeText(row.permissionType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="资源标识 / 路由 / 接口" min-width="240">
          <template #default="{ row }">
            <span>{{ row.resource || row.routePath || (row.apiMethod ? row.apiMethod + ' ' + row.apiPath : '-') }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openCreate(row)">新增下级</el-button>
            <el-button v-permission="'SYS_PERMISSION_EDIT'" type="primary" link @click="openEdit(row)">编辑</el-button>
            <el-button v-permission="'SYS_PERMISSION_EDIT'" type="warning" link @click="toggleStatus(row)">
              {{ row.status === 1 ? '停用' : '启用' }}
            </el-button>
            <el-button v-permission="'SYS_PERMISSION_DELETE'" type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogMode === 'create' ? '新增权限' : '编辑权限'" width="640px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="上级权限">
          <el-select v-model="form.parentId" placeholder="顶级权限" clearable style="width: 100%">
            <el-option label="顶级权限" :value="0" />
            <el-option v-for="item in parentOptions" :key="item.id" :label="item.label" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="权限类型" prop="permissionType">
          <el-select v-model="form.permissionType" style="width: 180px">
            <el-option label="目录" :value="1" />
            <el-option label="菜单" :value="2" />
            <el-option label="按钮" :value="3" />
            <el-option label="接口" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="权限编码" prop="permissionCode">
          <el-input v-model="form.permissionCode" placeholder="如 SYS_USER_ADD" />
        </el-form-item>
        <el-form-item label="权限名称" prop="permissionName">
          <el-input v-model="form.permissionName" placeholder="请输入权限名称" />
        </el-form-item>
        <el-form-item label="资源标识">
          <el-input v-model="form.resource" placeholder="按钮如 user:add" />
        </el-form-item>
        <el-form-item label="路由路径">
          <el-input v-model="form.routePath" placeholder="菜单如 /system/user" />
        </el-form-item>
        <el-form-item label="组件路径">
          <el-input v-model="form.component" placeholder="如 system/user/index" />
        </el-form-item>
        <el-form-item label="图标">
          <el-input v-model="form.icon" placeholder="如 User" />
        </el-form-item>
        <el-form-item label="接口方法">
          <el-select v-model="form.apiMethod" placeholder="请选择" clearable style="width: 140px">
            <el-option v-for="m in ['GET','POST','PUT','DELETE']" :key="m" :label="m" :value="m" />
          </el-select>
        </el-form-item>
        <el-form-item label="接口路径">
          <el-input v-model="form.apiPath" placeholder="如 /api/users" />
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
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitPermission">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createPermission,
  deletePermission,
  permissionTree,
  updatePermission
} from '@/api/system'

const tree = ref([])
const loading = ref(false)
const submitting = ref(false)
const expanded = ref(true)

const dialogVisible = ref(false)
const dialogMode = ref('create')
const editingId = ref(null)
const formRef = ref(null)
const form = reactive({
  parentId: 0,
  permissionType: 3,
  permissionCode: '',
  permissionName: '',
  resource: '',
  routePath: '',
  component: '',
  icon: '',
  apiMethod: '',
  apiPath: '',
  sort: 0,
  status: 1,
  description: ''
})
const rules = {
  permissionType: [{ required: true, message: '请选择权限类型', trigger: 'change' }],
  permissionCode: [{ required: true, message: '请输入权限编码', trigger: 'blur' }],
  permissionName: [{ required: true, message: '请输入权限名称', trigger: 'blur' }]
}

const parentOptions = computed(() => {
  const options = []
  const walk = (nodes, level) => {
    ;(nodes || []).forEach((node) => {
      if (node.permissionType === 1 || node.permissionType === 2) {
        options.push({ id: node.id, label: `${'　'.repeat(level)}${node.permissionName}` })
      }
      walk(node.children, level + 1)
    })
  }
  walk(tree.value, 0)
  return options
})

function typeText(type) {
  return { 1: '目录', 2: '菜单', 3: '按钮', 4: '接口' }[type] || '未知'
}

function typeTagType(type) {
  return { 1: 'info', 2: 'success', 3: 'warning', 4: 'primary' }[type] || 'info'
}

async function loadTree() {
  loading.value = true
  try {
    const result = await permissionTree()
    tree.value = result.data || []
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    loading.value = false
  }
}

function resetForm() {
  Object.assign(form, {
    parentId: 0, permissionType: 3, permissionCode: '', permissionName: '',
    resource: '', routePath: '', component: '', icon: '', apiMethod: '', apiPath: '',
    sort: 0, status: 1, description: ''
  })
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
  Object.assign(form, {
    parentId: row.parentId || 0,
    permissionType: row.permissionType,
    permissionCode: row.permissionCode,
    permissionName: row.permissionName,
    resource: row.resource || '',
    routePath: row.routePath || '',
    component: row.component || '',
    icon: row.icon || '',
    apiMethod: row.apiMethod || '',
    apiPath: row.apiPath || '',
    sort: row.sort || 0,
    status: row.status,
    description: row.description || ''
  })
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

async function submitPermission() {
  await formRef.value.validate()
  submitting.value = true
  try {
    const payload = { ...form, apiMethod: form.apiMethod || null }
    if (dialogMode.value === 'create') {
      await createPermission(payload)
      ElMessage.success('创建成功')
    } else {
      await updatePermission(editingId.value, payload)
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
    await ElMessageBox.confirm(`确定要${next === 1 ? '启用' : '停用'}权限「${row.permissionName}」吗？`, '提示', { type: 'warning' })
    await updatePermission(row.id, { status: next })
    ElMessage.success('状态更新成功')
    loadTree()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error(error.message)
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除权限「${row.permissionName}」吗？`, '提示', { type: 'warning' })
    await deletePermission(row.id)
    ElMessage.success('删除成功')
    loadTree()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error(error.message)
  }
}

onMounted(loadTree)
</script>

<style lang="scss" scoped>
.system-page { display: flex; flex-direction: column; gap: 16px; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.tip { color: #909399; font-size: 13px; }
</style>
