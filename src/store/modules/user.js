import {
  getInfo,
  getPermissions,
  login as apiLogin,
  logout as apiLogout,
  switchDepartment as apiSwitchDepartment
} from '@/api/auth'
import { TOKEN_KEY } from '@/api/request'

const PROFILE_KEY = 'orange_user_profile'

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}')
  } catch (error) {
    return {}
  }
}

const profile = readProfile()

const state = {
  token: localStorage.getItem(TOKEN_KEY) || '',
  userId: profile.userId || null,
  name: profile.realName || profile.name || '',
  username: profile.username || '',
  realName: profile.realName || '',
  avatar: profile.avatar || '',
  roles: profile.roles || [],
  departments: profile.departments || [],
  activeDeptId: profile.activeDeptId || null,
  menus: profile.menus || [],
  buttons: profile.buttons || [],
  permissions: profile.permissions || [],
  apiPermissions: profile.apiPermissions || []
}

function saveProfile(data) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify({
    userId: data.userId,
    username: data.username,
    realName: data.realName,
    avatar: data.avatar,
    roles: data.roles,
    departments: data.departments,
    activeDeptId: data.activeDeptId,
    menus: data.menus,
    buttons: data.buttons,
    permissions: data.permissions,
    apiPermissions: data.apiPermissions
  }))
}

const mutations = {
  SET_TOKEN(state, token) {
    state.token = token
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  },
  SET_USER(state, data) {
    state.userId = data.userId || null
    state.username = data.username || ''
    state.realName = data.realName || ''
    state.name = data.realName || data.username || ''
    state.avatar = data.avatar || ''
    if (data.roles !== undefined) state.roles = data.roles || []
    if (data.departments !== undefined) state.departments = data.departments || []
    if (data.activeDeptId !== undefined) state.activeDeptId = data.activeDeptId || null
    saveProfile(state)
  },
  SET_PERMISSIONS(state, data) {
    if (data.roles !== undefined) state.roles = data.roles || []
    state.menus = data.menus || []
    state.buttons = data.buttons || []
    state.permissions = data.permissions || []
    state.apiPermissions = data.apiPermissions || []
    saveProfile(state)
  },
  SET_ACTIVE_DEPT(state, deptId) {
    state.activeDeptId = deptId
    state.departments = (state.departments || []).map((item) => ({
      ...item,
      active: item.deptId === deptId
    }))
    saveProfile(state)
  },
  LOGOUT(state) {
    state.token = ''
    state.userId = null
    state.name = ''
    state.username = ''
    state.realName = ''
    state.avatar = ''
    state.roles = []
    state.departments = []
    state.activeDeptId = null
    state.menus = []
    state.buttons = []
    state.permissions = []
    state.apiPermissions = []
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(PROFILE_KEY)
  }
}

const actions = {
  async login({ commit }, userInfo) {
    const result = await apiLogin({
      username: userInfo.username,
      password: userInfo.password
    })
    commit('SET_TOKEN', result.data.token)
    commit('SET_USER', result.data)
    commit('SET_PERMISSIONS', result.data)
    return result.data
  },
  async getInfo({ commit }) {
    const result = await getInfo()
    commit('SET_USER', result.data)
    return result.data
  },
  async loadPermissions({ commit }) {
    const result = await getPermissions()
    commit('SET_PERMISSIONS', result.data)
    return result.data
  },
  async switchDepartment({ commit }, deptId) {
    const result = await apiSwitchDepartment(deptId)
    commit('SET_ACTIVE_DEPT', deptId)
    commit('SET_PERMISSIONS', result.data)
    return result.data
  },
  async logout({ commit }) {
    try {
      await apiLogout()
    } catch (error) {
      // 退出时即使后端请求失败，也要清空本地会话
    }
    commit('LOGOUT')
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
