# Tymeli

**Languages:** English | [简体中文](./README.zh-CN.md)

> A personal task management app that brings tasks, Kanban, calendar planning, a Pomodoro timer, and project workspaces into one clean interface.

Tymeli is a single-page web application built with **Vue 3**, **Vue Router**, and **Vite**. It covers the everyday flow of planning, doing, and reviewing: organize tasks by category, priority, due date, and workspace; plan the week or month on a calendar; run Pomodoro focus sessions with analytics; and keep project notes and reference links next to the tasks they belong to. All data is stored locally in the browser.

**Live demo:** [tymeli.vercel.app](https://tymeli.vercel.app)

## Screenshot

<p align="center">
  <img src="./docs/screenshots/home.png" alt="Dashboard" width="100%" />
</p>

## Features

### Dashboard (`/home`)

- Time-aware greeting, today's pending count, and an "Up next" panel with the three nearest unfinished tasks.
- Today's list merges overdue unfinished tasks automatically; a quick-add form sits right below it.
- Side widgets: mini calendar, focus timer, and live statistics.

### Tasks (`/tasks`)

- Grouped list view (**Overdue / Today / This Week / Later / No Date / Completed**) with search, filters, sorting, inline editing, and batch actions.
- **Kanban board** with _To Do / In Progress / Done_ columns and stage transitions.
- Filter state is reflected in the URL (`?q=`, `?cat=`, `?ws=`), so sidebar category/workspace clicks and top-bar search deep-link straight into results.

### Calendar (`/calendar`)

- **Week timeline** (06:00–24:00) with lane layout for overlapping time ranges; untimed tasks are listed separately.
- **Month planner** with per-day load, density highlighting, click-through to that week, monthly stats, and a workload sparkline.

### Pomodoro (`/pomodoro`)

- Focus (25 min), Short Break (5 min), and Long Break (15 min) modes; a long break is suggested after every four focus sessions.
- Attach a session to a task or run a free-focus session; track daily goal (8 sessions), streak, and history.
- **ECharts** analytics: focus by category, hourly activity, month/year trend, last 7 days, and top focused tasks.

### Workspaces (`/workspace/:id`)

- Project containers with four tabs: **Overview** (KPIs + progress), **Tasks**, **Notes**, and **Resources** (link references only).
- Create, edit, and delete workspaces from the sidebar; deleting one unlinks its tasks (kept intact) and removes its notes and resources.

### Extras

- Top-bar search, reminder bell for overdue and due-today tasks, and export to **TXT / CSV / JSON**.
- About page (`/about`) and responsive layouts that respect `prefers-color-scheme` and `prefers-reduced-motion`.

## Tech Stack

| Layer                | Choice                                                            |
| -------------------- | ----------------------------------------------------------------- |
| Framework            | Vue 3 (`<script setup>`, Composition API)                         |
| Routing              | Vue Router 4 (HTML5 history mode)                                 |
| Build tool           | Vite 6                                                            |
| Charts               | ECharts 6 + vue-echarts 8 (on-demand imports)                     |
| Icons                | lucide-vue-next                                                   |
| Styling              | Hand-written CSS (component scoped styles + global design tokens) |
| Linting / Formatting | ESLint 10 (flat config) + Prettier 3                              |
| State / Persistence  | Vue composables backed by `localStorage`                          |

## Project Structure

```
tymeli/
├── index.html                  # HTML entry + favicon + meta
├── vite.config.js              # Vite configuration
├── vercel.json                 # Vercel deployment + SPA rewrite fallback
├── eslint.config.js            # ESLint flat config
├── docs/screenshots/           # Screenshot used in this README
├── .prettierrc / .prettierignore
├── LICENSE
└── src/
    ├── main.js                 # App bootstrap
    ├── App.vue                 # Shell: TopBar + SidebarNav + <router-view>
    ├── assets/
    │   ├── main.css            # Global styles and shared design tokens
    │   └── images/             # Static images (imported from components)
    ├── constants/
    │   └── categories.js       # Category names, colors, gradients, icons
    ├── router/
    │   └── index.js            # Route definitions
    ├── composables/            # Module-level state shared across views
    │   ├── useTasks.js         # Tasks
    │   ├── useWorkspaces.js    # Workspaces
    │   ├── useWorkspaceNotes.js
    │   ├── useWorkspaceResources.js
    │   └── usePomodoro.js      # Focus records and aggregations
    ├── views/                  # Routed pages
    │   ├── TasksView.vue       # Dashboard
    │   ├── TasksListView.vue   # Task list + Kanban
    │   ├── CalendarView.vue    # Week / month planning
    │   ├── PomodoroView.vue    # Focus timer + analytics
    │   ├── WorkspaceView.vue   # Workspace detail
    │   └── AboutView.vue       # About page
    └── components/             # Reusable UI: task cards/form/filters, kanban,
                                # timeline, month grid, charts, dialogs
```

## Getting Started

**Requirements:** Node.js `^18.0.0 || ^20.0.0 || >=22.0.0`, npm (or any compatible package manager), and a modern browser with `localStorage` support.

```bash
# Install dependencies
npm install

# Start the development server (default: http://localhost:5173)
npm run dev

# Build for production (output in dist/)
npm run build

# Preview the production build locally
npm run preview
```

### Code quality

| Command                | Description                     |
| ---------------------- | ------------------------------- |
| `npm run lint`         | Lint with ESLint                |
| `npm run lint:fix`     | Auto-fix lint issues            |
| `npm run format`       | Format with Prettier            |
| `npm run format:check` | Verify formatting without write |

## Routes

| Path             | Name      | Description                      |
| ---------------- | --------- | -------------------------------- |
| `/`              | —         | Redirects to `/home`             |
| `/home`          | Home      | Dashboard                        |
| `/tasks`         | Tasks     | Task list and Kanban board       |
| `/calendar`      | Calendar  | Week timeline and month planning |
| `/pomodoro`      | Pomodoro  | Focus timer and analytics        |
| `/workspace/:id` | Workspace | Workspace detail                 |
| `/about`         | About     | Project overview                 |

## Data & Persistence

State lives in module-level reactive refs persisted to `localStorage`; changes are saved automatically.

| Storage key                   | Contents                  |
| ----------------------------- | ------------------------- |
| `tymeli_vue_tasks_final`      | All tasks                 |
| `tymeli_workspaces`           | Workspaces                |
| `tymeli_workspace_notes`      | Workspace notes           |
| `tymeli_workspace_resources`  | Workspace reference links |
| `tymeli_vue_pomodoro_records` | Pomodoro session records  |

On first launch, demo tasks, workspaces, notes, resources, and one year of sample focus records are seeded so the UI is populated immediately. One-time seed flags (`tymeli_*_seeded_*`) prevent re-seeding after you clear data. To reset everything, clear the site data for the app origin in your browser developer tools.

## Conventions

- **Task fields**: `id`, `name`, `category` (`Study`, `Work`, `Life`, `Entertainment`, `Health`, `Art`), `priority` (`High`, `Medium`, `Low`), `deadline`, `timeRange`, `remark`, `finished`, optional `workspaceId`, optional `stage` (`doing` for the Kanban board).
- **Categories** are defined once in `src/constants/categories.js` and shared by badges, sidebar, filters, Kanban covers, and charts.
- **Time ranges** use the `HH:mm ~ HH:mm` format; the calendar timeline parses them and handles tasks crossing midnight.
- **UI copy** is written in English, matching the screenshot above.
- **Styling** is self-contained: global tokens live in `src/assets/main.css`, while each view/component keeps scoped styles.

## Inspiration

The UI/UX of this project is inspired by [Timeyfi - Task Management Dashboard](https://dribbble.com/shots/23176102-Timeyfi-Task-Management-Dashboard) by [Hatypo Studio](https://dribbble.com/hatypostudio). All product design credits belong to the original designer; Tymeli is an independent implementation built for personal learning and practice.

## License

[MIT](./LICENSE) © 2026 ForestDeer
