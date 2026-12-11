import { del, downloadFile, get, post, put, upload } from './request'

// 用户管理
export const listUsers = (params) => get('/users', params)
export const getUser = (id) => get(`/users/${id}`)
export const createUser = (data) => post('/users', data)
export const updateUser = (id, data) => put(`/users/${id}`, data)
export const deleteUser = (id) => del(`/users/${id}`)
export const changeUserStatus = (id, data) => put(`/users/${id}/status`, data)
export const resetUserPassword = (id, data) => put(`/users/${id}/password`, data)
export const getUserDepartments = (id) => get(`/users/${id}/departments`)
export const assignUserDepartments = (id, data) => put(`/users/${id}/departments`, data)
export const listDepartmentOptions = () => get('/users/department-options')

// 部门管理
export const listDepartments = () => get('/departments')
export const departmentTree = () => get('/departments/tree')
export const getDepartment = (id) => get(`/departments/${id}`)
export const createDepartment = (data) => post('/departments', data)
export const updateDepartment = (id, data) => put(`/departments/${id}`, data)
export const deleteDepartment = (id) => del(`/departments/${id}`)
export const changeDepartmentStatus = (id, data) => put(`/departments/${id}/status`, data)
export const departmentChildren = (id) => get(`/departments/${id}/children`)
export const departmentUsers = (id) => get(`/departments/${id}/users`)

// 角色管理
export const listRoles = (params) => get('/roles', params)
export const getRole = (id) => get(`/roles/${id}`)
export const createRole = (data) => post('/roles', data)
export const updateRole = (id, data) => put(`/roles/${id}`, data)
export const deleteRole = (id) => del(`/roles/${id}`)
export const changeRoleStatus = (id, data) => put(`/roles/${id}/status`, data)

// 用户角色授权（部门维度）
// 数据权限（导出为 CSV 文本流，需用 fetch 下载）
export function exportUsers(params) {
  const search = new URLSearchParams()
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') search.append(key, String(value))
  })
  const query = search.toString()
  return fetch(`/api/users/export${query ? `?${query}` : ''}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('orange_token') || ''}` }
  }).then((response) => {
    if (!response.ok) throw new Error('导出失败，请检查权限或稍后重试')
    const disposition = response.headers.get('Content-Disposition') || ''
    const match = disposition.match(/filename\*?=(?:UTF-8'')?([^;]+)/i)
    const filename = match ? decodeURIComponent(match[1]) : 'users.csv'
    return response.blob().then((blob) => ({ blob, filename }))
  })
}

export const getUserRoles = (id) => get(`/users/${id}/roles`)
export const assignUserRoles = (id, data) => put(`/users/${id}/roles`, data)

// 角色权限配置
export const getRolePermissions = (id) => get(`/roles/${id}/permissions`)
export const assignRolePermissions = (id, data) => put(`/roles/${id}/permissions`, data)
export const getRoleUsers = (id) => get(`/roles/${id}/users`)
export const getRoleDataScope = (id) => get(`/roles/${id}/data-scope`)
export const assignRoleDataScope = (id, data) => put(`/roles/${id}/data-scope`, data)

// 权限资源
export const listPermissions = (params) => get('/permissions', params)
export const permissionTree = () => get('/permissions/tree')
export const getPermission = (id) => get(`/permissions/${id}`)
export const createPermission = (data) => post('/permissions', data)
export const updatePermission = (id, data) => put(`/permissions/${id}`, data)
export const deletePermission = (id) => del(`/permissions/${id}`)

// 审计日志（第四阶段）
export const listLoginLogs = (params) => get('/audit/logins', params)
export const listOperationLogs = (params) => get('/audit/operations', params)

// 第五阶段：系统完善
export const batchAssignRolePermissions = (data) => put('/roles/batch/permissions', data)
export const copyRole = (id, data) => post(`/roles/${id}/copy`, data)
export const batchAdjustUserDepartments = (data) => put('/users/batch/departments', data)
export const importUsers = (file, defaultPassword) => {
  const formData = new FormData()
  formData.append('file', file)
  if (defaultPassword) formData.append('defaultPassword', defaultPassword)
  return upload('/users/import', formData)
}
export const downloadImportTemplate = () => downloadFile('/users/import-template')
