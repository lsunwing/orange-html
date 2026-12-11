import { createRouter, createWebHistory } from 'vue-router'
import store from '@/store'
import { hasPermission } from '@/directives/permission'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', noLayout: true }
  },
  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页', icon: 'HomeFilled' }
      },
      {
        path: 'table',
        name: 'Table',
        component: () => import('@/views/table/index.vue'),
        meta: { title: '表格示例', icon: 'Grid' }
      },
      {
        path: 'form',
        name: 'Form',
        component: () => import('@/views/form/index.vue'),
        meta: { title: '表单示例', icon: 'Document' }
      },
      {
        path: 'task',
        name: 'TaskManage',
        redirect: '/task/manual',
        meta: { title: '任务管理', icon: 'List' },
        children: [
          {
            path: 'manual',
            name: 'TaskManual',
            component: () => import('@/views/task/manual/index.vue'),
            meta: { title: '手动任务', taskType: 'manual' }
          },
          {
            path: 'periodic',
            name: 'TaskPeriodic',
            component: () => import('@/views/task/periodic/index.vue'),
            meta: { title: '周期任务', taskType: 'periodic' }
          },
          {
            path: 'data',
            name: 'DataManage',
            component: () => import('@/views/task/data/index.vue'),
            meta: { title: '数据源管理' }
          }
        ]
      },
      {
        path: 'data',
        redirect: '/task/data'
      },
      {
        path: 'system/user',
        name: 'SystemUser',
        component: () => import('@/views/system/user/index.vue'),
        meta: { title: '用户管理', permission: 'SYS_USER' }
      },
      {
        path: 'system/role',
        name: 'SystemRole',
        component: () => import('@/views/system/role/index.vue'),
        meta: { title: '角色管理', permission: 'SYS_ROLE' }
      },
      {
        path: 'system/department',
        name: 'SystemDepartment',
        component: () => import('@/views/system/department/index.vue'),
        meta: { title: '部门管理', permission: 'SYS_DEPT' }
      },
      {
        path: 'system/permission',
        name: 'SystemPermission',
        component: () => import('@/views/system/permission/index.vue'),
        meta: { title: '权限管理', permission: 'SYS_PERMISSION' }
      },
      {
        path: 'system/audit',
        name: 'SystemAudit',
        component: () => import('@/views/system/audit/index.vue'),
        meta: { title: '审计日志', permission: 'SYS_AUDIT' }
      },
      {
        path: 'system/dict',
        name: 'SystemDict',
        component: () => import('@/views/system/dict/index.vue'),
        meta: { title: '字典管理' }
      },
      {
        path: 'report/monthly',
        name: 'ReportMonthly',
        component: () => import('@/views/report/monthly/index.vue'),
        meta: { title: '月度服务报告' }
      },
      {
        path: 'report/monthly-elec',
        name: 'ReportMonthlyElec',
        component: () => import('@/views/report/monthly-elec/index.vue'),
        meta: { title: '电费月度报告' }
      },
      {
        path: 'report/efficiency',
        name: 'ReportEfficiency',
        component: () => import('@/views/report/efficiency/index.vue'),
        meta: { title: '电费核算发行效率分析' }
      },
      {
        path: 'report/industry',
        name: 'ReportIndustry',
        component: () => import('@/views/report/industry/index.vue'),
        meta: { title: '工业行业发展分析' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - Vue3 模板` : 'Vue3 模板'
  if (to.path === '/login') {
    next()
    return
  }
  if (!localStorage.getItem('orange_token')) {
    next('/login')
    return
  }
  // 刷新页面或后端会话重建后，本地权限可能为空，先重新拉取
  if (!store.state.user.permissions.length) {
    try {
      await store.dispatch('user/loadPermissions')
    } catch (error) {
      // ignore
    }
  }
  if (!localStorage.getItem('orange_token')) {
    next('/login')
    return
  }
  const required = to.meta && to.meta.permission
  if (required && !hasPermission(required)) {
    next('/dashboard')
    return
  }
  next()
})

export default router
