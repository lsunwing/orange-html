# Orange 前端

基于 Vue 3、Vite、Element Plus、Vue Router 和 Vuex 的前端项目，配套后端 orange-server。

## 技术栈

- **Vue 3** - Composition API
- **Vite** - 构建工具（开发端口 5173，`/api` 代理到后端 8080）
- **Element Plus** - UI 组件库（中文）
- **Vuex 4** - 状态管理
- **Vue Router 4** - 路由
- **Sass** - 样式

## 项目结构

```
src/
├── api/             # 接口封装（request/auth/system）
├── directives/      # v-permission 权限指令
├── layout/          # 布局（侧栏、顶栏、工作部门切换）
├── router/          # 路由配置
├── store/           # Vuex
│   └── modules/     # user、app 等模块
├── views/           # 页面
│   ├── login/       # 登录
│   ├── system/      # 用户/角色/部门/权限/审计
│   └── report/      # 报表
├── styles/          # 全局样式
├── App.vue
└── main.js
```

## 快速开始

```bash
# 安装依赖
npm install

# 开发
npm run dev

# 构建
npm run build

# 预览构建结果
npm run preview
```

## 功能说明

- **登录页** `/login`：表单校验、调用 Vuex 登录，对接后端 JWT 认证
- **布局**：可折叠侧栏、顶栏、用户下拉退出
- **系统管理**：用户管理、角色管理、部门管理、权限管理、审计日志
- **权限控制**：菜单按权限码动态生成，按钮用 `v-permission` 指令控制显示

默认账号：`admin` / `123456`（数据来自后端 orange-server）。
