import store from '@/store'

/** 判断当前用户是否拥有指定权限编码（兼容数组：满足其一即可） */
export function hasPermission(value) {
  if (!value) return true
  const codes = Array.isArray(value) ? value : [value]
  const permissions = store.state.user.permissions || []
  return codes.some((code) => permissions.includes(code))
}

/**
 * 按钮权限指令：v-permission="'SYS_USER_ADD'"
 * 无权限时直接移除元素，页面无需重复编写判断逻辑
 */
export default {
  mounted(el, binding) {
    if (!hasPermission(binding.value)) {
      if (el.parentNode) el.parentNode.removeChild(el)
    }
  }
}
