import { createRouter, createWebHistory } from 'vue-router'
import TasksView from '../views/TasksView.vue'
import TasksListView from '../views/TasksListView.vue'
import CalendarView from '../views/CalendarView.vue'
import AboutView from '../views/AboutView.vue'
import PomodoroView from '../views/PomodoroView.vue'
import WorkspaceView from '../views/WorkspaceView.vue'

const routes = [
  { path: '/', redirect: '/home' },
  { path: '/home', name: 'Home', component: TasksView, meta: { title: 'Dashboard' } },
  { path: '/tasks', name: 'Tasks', component: TasksListView, meta: { title: 'Task List' } },
  { path: '/calendar', name: 'Calendar', component: CalendarView, meta: { title: 'Calendar' } },
  { path: '/pomodoro', name: 'Pomodoro', component: PomodoroView, meta: { title: 'Pomodoro' } },
  { path: '/about', name: 'About', component: AboutView, meta: { title: 'About' } },
  {
    path: '/workspace/:id',
    name: 'Workspace',
    component: WorkspaceView,
    meta: { title: 'Workspace' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
