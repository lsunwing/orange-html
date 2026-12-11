<template>
  <el-container class="layout-container">
    <el-aside :width="sidebarWidth" class="layout-aside">
      <div class="logo">
        <span v-if="!sidebarCollapsed">Vue3 模板</span>
        <span v-else>V3</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="sidebarCollapsed"
        router
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/dashboard">
          <el-icon><HomeFilled /></el-icon>
          <template #title>首页</template>
        </el-menu-item>
        <el-menu-item index="/table">
          <el-icon><Grid /></el-icon>
          <template #title>表格示例</template>
        </el-menu-item>
        <el-menu-item index="/form">
          <el-icon><Document /></el-icon>
          <template #title>表单示例</template>
        </el-menu-item>
        <el-sub-menu index="task">
          <template #title>
            <el-icon><List /></el-icon>
            <span class="menu-title-text">任务管理</span>
          </template>
          <el-menu-item index="/task/manual">
            <el-icon><EditPen /></el-icon>
            <template #title>手动任务</template>
          </el-menu-item>
          <el-menu-item index="/task/periodic">
            <el-icon><Timer /></el-icon>
            <template #title>周期任务</template>
          </el-menu-item>
          <el-menu-item index="/task/data">
            <el-icon><Files /></el-icon>
            <template #title>数据源管理</template>
          </el-menu-item>
        </el-sub-menu>
        <el-sub-menu index="report">
          <template #title>
            <el-icon><DataAnalysis /></el-icon>
            <span class="menu-title-text">报告管理</span>
          </template>
          <el-menu-item index="/report/monthly">
            <el-icon><Document /></el-icon>
            <template #title>月度服务报告</template>
          </el-menu-item>
          <el-menu-item index="/report/monthly-elec">
            <el-icon><Money /></el-icon>
            <template #title>电费月度报告</template>
          </el-menu-item>
          <el-menu-item index="/report/efficiency">
            <el-icon><TrendCharts /></el-icon>
            <template #title>电费核算发行效率分析</template>
          </el-menu-item>
          <el-menu-item index="/report/industry">
            <el-icon><Histogram /></el-icon>
            <template #title>工业行业发展分析</template>
          </el-menu-item>
        </el-sub-menu>
        <el-sub-menu v-if="hasPermission('SYS')" index="system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span class="menu-title-text">系统管理</span>
          </template>
          <el-menu-item v-if="hasPermission('SYS_USER')" index="/system/user">
            <el-icon><User /></el-icon>
            <template #title>用户管理</template>
          </el-menu-item>
          <el-menu-item v-if="hasPermission('SYS_DEPT')" index="/system/department">
            <el-icon><OfficeBuilding /></el-icon>
            <template #title>部门管理</template>
          </el-menu-item>
          <el-menu-item v-if="hasPermission('SYS_ROLE')" index="/system/role">
            <el-icon><UserFilled /></el-icon>
            <template #title>角色管理</template>
          </el-menu-item>
          <el-menu-item v-if="hasPermission('SYS_PERMISSION')" index="/system/permission">
            <el-icon><Lock /></el-icon>
            <template #title>权限管理</template>
          </el-menu-item>
          <el-menu-item v-if="hasPermission('SYS_AUDIT')" index="/system/audit">
            <el-icon><Document /></el-icon>
            <template #title>审计日志</template>
          </el-menu-item>
          <el-menu-item index="/system/dict">
            <el-icon><Memo /></el-icon>
            <template #title>字典管理</template>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>
    <el-container class="main-container">
      <el-header class="layout-header">
        <el-icon class="collapse-btn" @click="toggleSidebar">
          <Fold v-if="!sidebarCollapsed" />
          <Expand v-else />
        </el-icon>
        <div class="header-right">
          <span class="dept-label">当前部门</span>
          <el-select :model-value="user.activeDeptId" placeholder="选择部门" size="small"
                     style="width: 140px" @change="handleDeptChange">
            <el-option v-for="item in user.departments" :key="item.deptId"
                       :label="item.deptName" :value="item.deptId" />
          </el-select>
          <span class="user-name">{{ user.name || '未登录' }}</span>
          <el-dropdown @command="handleCommand">
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="layout-main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import { hasPermission } from '@/directives/permission'
import { HomeFilled, Grid, Document, List, Fold, Expand, ArrowDown, Setting, EditPen, Timer, Files, User, UserFilled, OfficeBuilding, Lock, Memo, DataAnalysis, TrendCharts, Money, Histogram } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const store = useStore()

const sidebarCollapsed = computed(() => store.state.app.sidebarCollapsed)
const user = computed(() => store.state.user)
const activeMenu = computed(() => route.path)
const activeDeptName = computed(() => {
  const current = (user.value.departments || []).find((item) => item.active)
  return current ? current.deptName : '未分配部门'
})

const sidebarWidth = computed(() => (sidebarCollapsed.value ? '64px' : '210px'))

function toggleSidebar() {
  store.dispatch('app/toggleSidebar')
}

async function handleDeptChange(deptId) {
  if (deptId === store.state.user.activeDeptId) return
  try {
    await store.dispatch('user/switchDepartment', deptId)
    ElMessage.success('已切换工作部门，权限已重新计算')
    router.go(0)
  } catch (error) {
    ElMessage.error(error.message || '切换部门失败')
  }
}

function handleCommand(command) {
  if (command === 'logout') {
    store.dispatch('user/logout')
    router.push('/login')
  }
}
</script>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
}

.layout-aside {
  background-color: #304156;
  transition: width 0.28s;

  .logo {
    height: 50px;
    line-height: 50px;
    text-align: center;
    color: #fff;
    font-size: 18px;
    font-weight: 600;
    background: rgba(0, 0, 0, 0.2);
  }

  .el-menu {
    border-right: none;
  }

  :deep(.el-menu--collapse) {
    .menu-title-text {
      display: none;
    }
  }
}

.main-container {
  flex-direction: column;
  overflow: hidden;
}

.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);

  .collapse-btn {
    font-size: 20px;
    cursor: pointer;
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 8px;

    .dept-label {
      font-size: 13px;
      color: #606266;
    }

    .user-name {
      font-size: 14px;
    }
  }
}

.layout-main {
  padding: 20px;
  background: #f0f2f5;
  overflow-y: auto;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
