import { get, post } from './request'

export function login(data) {
  return post('/auth/login', data)
}

export function logout() {
  return post('/auth/logout')
}

export function getInfo() {
  return get('/auth/info')
}

export function getMe() {
  return get('/auth/me')
}

export function getPermissions() {
  return get('/auth/permissions')
}

export function getDepartments() {
  return get('/auth/departments')
}

export function switchDepartment(deptId) {
  return post('/auth/active-department', { deptId })
}
