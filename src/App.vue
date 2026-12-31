<script setup>
import SidebarNav from './components/SidebarNav.vue'
import TopBar from './components/TopBar.vue'
import { CATEGORIES } from './constants/categories'

const categoryDots = CATEGORIES
</script>

<template>
  <div class="dashboard-shell">
    <TopBar />

    <div class="dashboard-body">
      <SidebarNav :categories="categoryDots" />

      <div class="workspace-main">
        <router-view v-slot="{ Component }">
          <Transition name="content-swap" mode="out-in">
            <component :is="Component" :key="$route.path" />
          </Transition>
        </router-view>
      </div>
    </div>
  </div>
</template>
