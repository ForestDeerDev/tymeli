# Tymeli

**语言：** [English](./README.md) | 简体中文

> 一款个人任务管理应用，将任务、看板、日历规划、番茄钟与项目工作区整合在一个简洁的界面中。

Tymeli 是一个基于 **Vue 3**、**Vue Router** 和 **Vite** 构建的单页 Web 应用，覆盖「规划 → 执行 → 回顾」的日常流程：按分类、优先级、截止日期和工作区整理任务；在日历中规划一周或一个月；用番茄钟专注并查看统计；把项目笔记和参考链接放在对应任务旁边。所有数据都保存在浏览器本地。

**在线演示：** [tymeli.vercel.app](https://tymeli.vercel.app)

## 界面截图

<p align="center">
  <img src="./docs/screenshots/home.png" alt="仪表盘" width="100%" />
</p>

## 功能特性

### 仪表盘（`/home`）

- 随时间变化的问候语、今日待办数量，以及展示最近三项未完成任务的「Up next」面板。
- 今日列表自动合并已逾期未完成的任务，下方即为快速添加表单。
- 侧边小组件：迷你日历、专注计时器与实时统计。

### 任务（`/tasks`）

- 分组列表视图（**Overdue / Today / This Week / Later / No Date / Completed**），支持搜索、筛选、排序、行内编辑与批量操作。
- **看板视图**包含 _To Do / In Progress / Done_ 三列，支持阶段流转。
- 筛选条件同步到 URL（`?q=`、`?cat=`、`?ws=`），侧栏分类/工作区和顶栏搜索可直接跳转到筛选结果。

### 日历（`/calendar`）

- **周时间轴**（06:00–24:00）：带时间的任务自动分栏以处理时间重叠，未设置时间的任务单独列出。
- **月度规划**：展示每日任务负载、密度高亮、点击跳转到对应周视图，以及月度统计与工作量趋势图。

### 番茄钟（`/pomodoro`）

- 专注（25 分钟）、短休息（5 分钟）、长休息（15 分钟）三种模式；每完成四次专注建议进入长休息。
- 可关联具体任务或自由专注；追踪每日目标（8 个番茄钟）、连续专注天数和历史记录。
- 由 **ECharts** 驱动的统计分析：分类专注分布、时段活跃度、月度/年度趋势、最近 7 天和专注最多的任务。

### 工作区（`/workspace/:id`）

- 项目容器，包含四个标签页：**Overview**（核心指标与进度条）、**Tasks**、**Notes** 和 **Resources**（仅参考链接）。
- 可在侧栏创建、编辑和删除工作区；删除时会解除任务关联（任务保留），并移除其笔记和资源。

### 其他

- 顶栏搜索、已逾期与今日到期任务的提醒铃铛，以及导出为 **TXT / CSV / JSON**。
- 关于页面（`/about`），响应式布局并适配 `prefers-color-scheme` 与 `prefers-reduced-motion`。

## 技术栈

| 层次          | 选择                                        |
| ------------- | ------------------------------------------- |
| 框架          | Vue 3（`<script setup>`，Composition API）  |
| 路由          | Vue Router 4（HTML5 history 模式）          |
| 构建工具      | Vite 6                                      |
| 图表          | ECharts 6 + vue-echarts 8（按需引入）       |
| 图标          | lucide-vue-next                             |
| 样式          | 手写 CSS（组件 scoped 样式 + 全局设计变量） |
| 代码规范      | ESLint 10（flat config）+ Prettier 3        |
| 状态 / 持久化 | 基于 `localStorage` 的 Vue composables      |

## 项目结构

```
tymeli/
├── index.html                  # HTML 入口、favicon 与元信息
├── vite.config.js              # Vite 配置
├── vercel.json                 # Vercel 部署与 SPA 路由回退配置
├── eslint.config.js            # ESLint flat config
├── docs/screenshots/           # README 使用的界面截图
├── .prettierrc / .prettierignore
├── LICENSE
└── src/
    ├── main.js                 # 应用入口
    ├── App.vue                 # 布局外壳：TopBar + SidebarNav + <router-view>
    ├── assets/
    │   ├── main.css            # 全局样式与共享设计变量
    │   └── images/             # 静态图片（由组件导入）
    ├── constants/
    │   └── categories.js       # 分类名称、颜色、渐变与图标
    ├── router/
    │   └── index.js            # 路由定义
    ├── composables/            # 跨视图共享的模块级状态
    │   ├── useTasks.js         # 任务
    │   ├── useWorkspaces.js    # 工作区
    │   ├── useWorkspaceNotes.js
    │   ├── useWorkspaceResources.js
    │   └── usePomodoro.js      # 专注记录与聚合统计
    ├── views/                  # 路由页面
    │   ├── TasksView.vue       # 仪表盘
    │   ├── TasksListView.vue   # 任务列表 + 看板
    │   ├── CalendarView.vue    # 周 / 月规划
    │   ├── PomodoroView.vue    # 专注计时 + 统计分析
    │   ├── WorkspaceView.vue   # 工作区详情
    │   └── AboutView.vue       # 关于页面
    └── components/             # 可复用 UI：任务卡片/表单/筛选、看板、
                                # 时间轴、月视图网格、图表、对话框
```

## 快速开始

**环境要求：** Node.js `^18.0.0 || ^20.0.0 || >=22.0.0`、npm（或任意兼容的包管理器），以及支持 `localStorage` 的现代浏览器。

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:5173）
npm run dev

# 生产环境构建（输出到 dist/）
npm run build

# 本地预览生产构建
npm run preview
```

### 代码质量

| 命令                   | 说明                   |
| ---------------------- | ---------------------- |
| `npm run lint`         | 使用 ESLint 检查代码   |
| `npm run lint:fix`     | 自动修复 ESLint 问题   |
| `npm run format`       | 使用 Prettier 格式化   |
| `npm run format:check` | 仅校验格式，不写入文件 |

## 路由

| 路径             | 名称      | 说明               |
| ---------------- | --------- | ------------------ |
| `/`              | —         | 重定向到 `/home`   |
| `/home`          | Home      | 仪表盘             |
| `/tasks`         | Tasks     | 任务列表与看板     |
| `/calendar`      | Calendar  | 周时间轴与月度规划 |
| `/pomodoro`      | Pomodoro  | 专注计时与统计分析 |
| `/workspace/:id` | Workspace | 工作区详情         |
| `/about`         | About     | 项目概览           |

## 数据与持久化

状态保存在模块级的响应式 ref 中，并持久化到 `localStorage`，修改会自动保存。

| 存储键                        | 内容           |
| ----------------------------- | -------------- |
| `tymeli_vue_tasks_final`      | 全部任务       |
| `tymeli_workspaces`           | 工作区         |
| `tymeli_workspace_notes`      | 工作区笔记     |
| `tymeli_workspace_resources`  | 工作区参考链接 |
| `tymeli_vue_pomodoro_records` | 番茄钟专注记录 |

首次启动时会写入演示任务、工作区、笔记、资源以及一年的示例专注记录，让界面初始即有内容。一次性的种子标记（`tymeli_*_seeded_*`）可避免在清理数据后重复写入。如需完全重置，在浏览器开发者工具中清除该站点源的数据即可。

## 数据模型与约定

- **任务字段**：`id`、`name`、`category`（`Study`、`Work`、`Life`、`Entertainment`、`Health`、`Art`）、`priority`（`High`、`Medium`、`Low`）、`deadline`、`timeRange`、`remark`、`finished`，可选 `workspaceId`，可选 `stage`（看板中用于表示 `doing`）。
- **分类**统一定义在 `src/constants/categories.js`，供徽标、侧栏、筛选器、看板封面和图表共用。
- **时间范围**采用 `HH:mm ~ HH:mm` 格式；日历时间轴会解析该格式，并兼容跨午夜的任务。
- **界面文案**为英文，与上方截图一致。
- **样式**自包含：全局设计变量位于 `src/assets/main.css`，各视图/组件使用 scoped 样式。

## 灵感来源

本项目的界面与交互设计参考了 Hatypo Studio 的 [Timeyfi - Task Management Dashboard](https://dribbble.com/shots/23176102-Timeyfi-Task-Management-Dashboard)。产品设计版权归原作者所有，Tymeli 是出于个人学习与实践目的独立完成的页面实现。

## 开源协议

[MIT](./LICENSE) © 2026 ForestDeer
