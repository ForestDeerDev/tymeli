<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const modules = [
  {
    number: '01',
    name: 'Dashboard',
    subtitle: 'A clear view of your day',
    description: 'See task progress and your daily schedule at a glance.',
    route: '/home',
    type: 'home'
  },
  {
    number: '02',
    name: 'Task Management',
    subtitle: 'Keep everything organized',
    description:
      'Create, edit, and manage tasks; organize daily items with filters and categories.',
    route: '/tasks',
    type: 'tasks'
  },
  {
    number: '03',
    name: 'Kanban Board',
    subtitle: 'See work in progress',
    description: 'Organize tasks on a Kanban board to see each stage at a glance.',
    route: '/tasks',
    type: 'kanban'
  },
  {
    number: '04',
    name: 'Calendar',
    subtitle: 'Plan ahead with clarity',
    description: 'View your schedule in week and month layouts to plan ahead.',
    route: '/calendar',
    type: 'calendar'
  },
  {
    number: '05',
    name: 'Focus Timer',
    subtitle: 'Make time for deep work',
    description: 'Manage focus sessions and breaks with the Pomodoro timer.',
    route: '/pomodoro',
    type: 'pomodoro'
  },
  {
    number: '06',
    name: 'Workspace',
    subtitle: 'A space for your work',
    description: 'Organize related tasks and notes in workspaces.',
    route: '/home',
    type: 'workspace'
  }
]

const techCats = [
  {
    name: 'Frontend',
    items: ['Vue 3', 'JavaScript', 'Vue Router']
  },
  {
    name: 'Build & Tools',
    items: ['Vite', 'ES Modules', 'npm']
  },
  {
    name: 'Visualization',
    items: ['ECharts', 'vue-echarts']
  },
  {
    name: 'Styling & Icons',
    items: ['CSS3', 'Lucide Icons']
  }
]

const credits = [
  { label: 'Project', value: 'Tymeli' },
  { label: 'Category', value: 'Personal Task Management' },
  { label: 'Technology', value: 'Vue 3 · Vite' },
  { label: 'Version', value: 'v1.0' },
  { label: 'Date', value: '2026.12' }
]

const visible = ref(false)
let observer

onMounted(() => {
  const elements = document.querySelectorAll('.ae-reveal')

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'))
    return
  }

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer?.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12 }
  )

  elements.forEach((el) => observer.observe(el))
  requestAnimationFrame(() => {
    visible.value = true
  })
})

onUnmounted(() => {
  observer?.disconnect()
})
</script>

<template>
  <main class="about-page">
    <section class="ae-hero" :class="{ 'is-ready': visible }">
      <div class="ae-hero-noise"></div>

      <div class="ae-hero-inner">
        <div class="ae-hero-copy">
          <div class="ae-eyebrow">
            <span class="ae-eyebrow-line"></span>
            PERSONAL PRODUCTIVITY SYSTEM
          </div>

          <h1>
            Make room<br />
            for <span>what matters.</span>
          </h1>

          <p class="ae-hero-desc">
            A thoughtful space to organize tasks, plan your time, and keep your work moving forward.
          </p>

          <div class="ae-hero-meta">
            <span>TYMELI</span>
          </div>
        </div>

        <div class="ae-hero-visual">
          <div class="ae-hero-image">
            <img src="../assets/images/welcome-bg.jpg" alt="Tymeli visual" />
          </div>

          <div class="ae-hero-index">01 — 06</div>
        </div>
      </div>

      <div class="ae-hero-bottom">
        <span>ABOUT THE PROJECT</span>
        <span>SCROLL TO EXPLORE ↓</span>
      </div>
    </section>

    <section class="ae-section ae-overview">
      <div class="ae-section-heading ae-reveal">
        <div class="ae-section-label">
          <span>01</span>
          <span>OVERVIEW</span>
        </div>
        <h2>A simpler way to<br /><em>manage everyday work.</em></h2>
      </div>

      <div class="ae-overview-content">
        <div class="ae-overview-main ae-reveal">
          <p class="ae-overview-lead">
            Tymeli is a personal task management application designed to bring everyday planning
            into one place.
          </p>

          <p>
            It combines task organization, calendar planning, Kanban views and focus timing in a
            unified interface. The project focuses on making common productivity workflows clear,
            accessible and easy to use.
          </p>
        </div>

        <div class="ae-overview-aside ae-reveal">
          <div class="ae-focus-title">PROJECT FOCUS</div>

          <div class="ae-focus-item">
            <span>01</span>
            <div>
              <strong>Clarity</strong>
              <small>Keep information easy to understand.</small>
            </div>
          </div>

          <div class="ae-focus-item">
            <span>02</span>
            <div>
              <strong>Consistency</strong>
              <small>Bring different workflows together.</small>
            </div>
          </div>

          <div class="ae-focus-item">
            <span>03</span>
            <div>
              <strong>Usability</strong>
              <small>Make everyday actions straightforward.</small>
            </div>
          </div>
        </div>
      </div>

      <div class="ae-overview-stats ae-reveal">
        <div>
          <strong>06</strong>
          <span>PRODUCT MODULES</span>
        </div>
        <div>
          <strong>Vue 3</strong>
          <span>FRONTEND FRAMEWORK</span>
        </div>
        <div>
          <strong>Vite</strong>
          <span>BUILD TOOL</span>
        </div>
        <div>
          <strong>01</strong>
          <span>UNIFIED WORKSPACE</span>
        </div>
      </div>
    </section>

    <section class="ae-section ae-experience">
      <div class="ae-experience-heading ae-reveal">
        <div>
          <div class="ae-section-label">
            <span>02</span>
            <span>THE EXPERIENCE</span>
          </div>
          <h2>Everything in its<br /><em>right place.</em></h2>
        </div>

        <p>
          Six connected modules, each designed around a different part of everyday productivity.
        </p>
      </div>

      <div class="ae-module-list">
        <article
          v-for="(item, index) in modules"
          :key="item.type"
          class="ae-module ae-reveal"
          :class="[`ae-module-${item.type}`, { 'ae-module-reverse': index % 2 !== 0 }]"
        >
          <div class="ae-module-visual">
            <div v-if="item.type === 'home'" class="ae-preview ae-preview-home">
              <div class="ae-preview-top">
                <span class="ae-preview-brand">tymeli.</span>
                <span class="ae-preview-date">MY DASHBOARD</span>
              </div>
              <div class="ae-preview-greeting">Good morning.</div>
              <div class="ae-preview-sub">Here's your day at a glance.</div>
              <div class="ae-preview-home-grid">
                <div class="ae-preview-panel">
                  <small>TASKS TODAY</small>
                  <strong>08</strong>
                  <span>Things to focus on</span>
                </div>
                <div class="ae-preview-panel ae-preview-green">
                  <small>COMPLETED</small>
                  <strong>05</strong>
                  <span>Keep it going</span>
                </div>
              </div>
              <div class="ae-preview-progress">
                <span></span>
              </div>
              <div class="ae-preview-lines"><i></i><i></i><i></i></div>
            </div>

            <div v-else-if="item.type === 'tasks'" class="ae-preview ae-preview-tasks">
              <div class="ae-preview-top">
                <span class="ae-preview-brand">Tasks</span>
                <span class="ae-preview-chip">ALL TASKS</span>
              </div>
              <div class="ae-task-row">
                <span class="ae-task-check checked"></span>
                <div><b>Review project notes</b><small>Today · Personal</small></div>
                <span class="ae-task-tag">Done</span>
              </div>
              <div class="ae-task-row">
                <span class="ae-task-check"></span>
                <div><b>Prepare weekly plan</b><small>Today · Work</small></div>
                <span class="ae-task-tag active">In progress</span>
              </div>
              <div class="ae-task-row">
                <span class="ae-task-check"></span>
                <div><b>Organize study materials</b><small>Tomorrow · Study</small></div>
                <span class="ae-task-tag">To do</span>
              </div>
              <div class="ae-task-row">
                <span class="ae-task-check"></span>
                <div><b>Update task list</b><small>Friday · Personal</small></div>
                <span class="ae-task-tag">To do</span>
              </div>
            </div>

            <div v-else-if="item.type === 'kanban'" class="ae-preview ae-preview-kanban">
              <div class="ae-preview-top">
                <span class="ae-preview-brand">Project board</span>
                <span class="ae-preview-date">KANBAN VIEW</span>
              </div>
              <div class="ae-kanban-columns">
                <div class="ae-kanban-column">
                  <small>TO DO <b>2</b></small>
                  <div class="ae-kanban-card"><i></i><b>Plan tasks</b><span></span></div>
                  <div class="ae-kanban-card"><i></i><b>Write notes</b><span></span></div>
                </div>
                <div class="ae-kanban-column">
                  <small>IN PROGRESS <b>1</b></small>
                  <div class="ae-kanban-card highlighted">
                    <i></i><b>Build layout</b><span></span>
                  </div>
                </div>
                <div class="ae-kanban-column">
                  <small>DONE <b>2</b></small>
                  <div class="ae-kanban-card"><i></i><b>Research</b><span></span></div>
                  <div class="ae-kanban-card"><i></i><b>Set goals</b><span></span></div>
                </div>
              </div>
            </div>

            <div v-else-if="item.type === 'calendar'" class="ae-preview ae-preview-calendar">
              <div class="ae-preview-top">
                <span class="ae-preview-brand">Weekly schedule</span>
                <span class="ae-preview-date">DECEMBER</span>
              </div>
              <div class="ae-calendar-grid">
                <div v-for="day in ['MON', 'TUE', 'WED', 'THU', 'FRI']" :key="day">
                  <small>{{ day }}</small>
                  <strong>{{
                    { MON: '07', TUE: '08', WED: '09', THU: '10', FRI: '11' }[day]
                  }}</strong>
                </div>
              </div>
              <div class="ae-calendar-events">
                <div><span>09:00</span><i class="event-green">Morning planning</i></div>
                <div><span>11:00</span><i class="event-sand">Project work</i></div>
                <div><span>14:00</span><i class="event-blue">Study session</i></div>
                <div><span>16:00</span><i class="event-green">Review tasks</i></div>
              </div>
            </div>

            <div v-else-if="item.type === 'pomodoro'" class="ae-preview ae-preview-pomodoro">
              <img src="../assets/images/Pomodoro-bg.jpg" alt="Focus timer background" />
              <div class="ae-pomodoro-overlay">
                <span>FOCUS SESSION</span>
                <strong>25:00</strong>
                <small>Stay present. One task at a time.</small>
                <div class="ae-pomodoro-button">START FOCUS</div>
              </div>
            </div>

            <div v-else class="ae-preview ae-preview-workspace">
              <div class="ae-preview-top">
                <span class="ae-preview-brand">Workspace</span>
                <span class="ae-preview-date">YOUR SPACE</span>
              </div>
              <div class="ae-workspace-head">
                <span class="ae-workspace-symbol">W</span>
                <div><b>Personal workspace</b><small>A place for your ideas</small></div>
              </div>
              <div class="ae-workspace-note">
                <span>NOTE · 01</span>
                <b>Things to remember</b>
                <i></i><i></i><i></i>
              </div>
              <div class="ae-workspace-foot">
                <span>MY NOTES</span>
                <span>↗</span>
              </div>
            </div>

            <span class="ae-module-watermark">{{ item.number }}</span>
          </div>

          <div class="ae-module-info">
            <div class="ae-module-number">{{ item.number }} / 06</div>
            <h3>{{ item.name }}</h3>
            <div class="ae-module-subtitle">{{ item.subtitle }}</div>
            <p>{{ item.description }}</p>
            <router-link :to="item.route" class="ae-module-link">
              EXPLORE MODULE <span>↗</span>
            </router-link>
          </div>
        </article>
      </div>
    </section>

    <section class="ae-section ae-surface">
      <div class="ae-surface-heading ae-reveal">
        <div class="ae-section-label">
          <span>03</span>
          <span>UNDER THE SURFACE</span>
        </div>
        <h2>Built with a<br /><em>practical foundation.</em></h2>
        <p>
          The project uses a component-based frontend architecture to organize interfaces,
          navigation and application features.
        </p>
      </div>

      <div class="ae-tech-layout ae-reveal">
        <div class="ae-tech-list">
          <div v-for="(category, index) in techCats" :key="category.name" class="ae-tech-category">
            <div class="ae-tech-category-name">
              <span>0{{ index + 1 }}</span>
              {{ category.name }}
            </div>
            <div class="ae-tech-tags">
              <span v-for="tech in category.items" :key="tech">{{ tech }}</span>
            </div>
          </div>
        </div>

        <div class="ae-code-panel">
          <div class="ae-code-header">
            <div class="ae-code-dots"><i></i><i></i><i></i></div>
            <span>PROJECT STRUCTURE</span>
            <span class="ae-code-type">VUE</span>
          </div>
          <pre><span class="code-muted">src/</span>
├── <span class="code-green">assets/</span>       <span class="code-muted"># Static resources (styles, images)</span>
├── <span class="code-green">components/</span>   <span class="code-muted"># Reusable components</span>
├── <span class="code-green">composables/</span>  <span class="code-muted"># Reusable state logic</span>
├── <span class="code-green">constants/</span>    <span class="code-muted"># Shared category definitions</span>
├── <span class="code-green">router/</span>       <span class="code-muted"># Route configuration</span>
├── <span class="code-green">views/</span>        <span class="code-muted"># Page views</span>
├── <span class="code-green">App.vue</span>       <span class="code-muted"># Root component</span>
└── <span class="code-green">main.js</span>       <span class="code-muted"># Application entry</span></pre>
          <div class="ae-code-footer">
            <span>COMPONENT-BASED ARCHITECTURE</span>
            <span>TYMELI / 2026</span>
          </div>
        </div>
      </div>
    </section>

    <section class="ae-credits">
      <div class="ae-credits-top">
        <div class="ae-section-label">
          <span>PROJECT INFORMATION</span>
        </div>
        <div class="ae-credits-brand">tymeli<span>.</span></div>
      </div>

      <div class="ae-credits-main">
        <h2>Make every day<br /><em>a little more intentional.</em></h2>
        <div class="ae-credits-info">
          <div v-for="item in credits" :key="item.label" class="ae-credit-row">
            <span>{{ item.label }}</span>
            <strong>{{ item.value }}</strong>
          </div>
        </div>
      </div>

      <div class="ae-credits-bottom">
        <span>TYMELI · PERSONAL TASK MANAGEMENT</span>
        <span>DESIGNED FOR EVERYDAY CLARITY.</span>
      </div>
    </section>
  </main>
</template>

<style scoped>
.about-page {
  --ae-green: #176b50;
  --ae-green-dark: #104b3b;
  --ae-ink: #202c26;
  --ae-muted: #858d85;
  --ae-paper: #fafaf6;
  --ae-line: #e7e9e1;
  width: 100%;
  min-height: 100%;
  overflow: hidden;
  color: var(--ae-ink);
  background: var(--ae-paper);
  font-family: inherit;
}

.ae-section {
  width: min(1120px, calc(100% - 96px));
  margin: 0 auto;
}

.ae-eyebrow,
.ae-section-label,
.ae-hero-meta,
.ae-hero-bottom,
.ae-focus-title,
.ae-module-number,
.ae-module-link,
.ae-code-header,
.ae-code-footer,
.ae-credits-bottom {
  font-size: 10px;
  letter-spacing: 1.7px;
  font-weight: 650;
}

.ae-hero {
  min-height: 590px;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 68px max(48px, calc((100vw - 1120px) / 2)) 42px;
  background:
    radial-gradient(ellipse at 80% 30%, rgba(211, 224, 203, 0.55), transparent 42%),
    linear-gradient(125deg, #f7f8f1 0%, #f0f3e9 55%, #e8eee3 100%);
}

.ae-hero-noise {
  position: absolute;
  inset: 0;
  opacity: 0.16;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.18'/%3E%3C/svg%3E");
}

.ae-hero-inner {
  width: min(1120px, 100%);
  margin: auto;
  display: grid;
  grid-template-columns: 1fr 0.92fr;
  align-items: center;
  gap: 60px;
  position: relative;
  z-index: 1;
}

.ae-hero-copy {
  padding: 20px 0;
  opacity: 0;
  transform: translateY(18px);
  transition:
    opacity 0.8s ease,
    transform 0.8s ease;
}

.ae-hero.is-ready .ae-hero-copy {
  opacity: 1;
  transform: translateY(0);
}

.ae-eyebrow {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--ae-green);
}

.ae-eyebrow-line {
  width: 28px;
  height: 1px;
  background: var(--ae-green);
}

.ae-hero h1 {
  margin: 34px 0 22px;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(48px, 5.6vw, 72px);
  line-height: 1.08;
  letter-spacing: -3.2px;
  font-weight: 400;
}

.ae-hero h1 span,
.ae-section h2 em,
.ae-credits-main h2 em {
  color: var(--ae-green);
  font-weight: 400;
}

.ae-hero-desc {
  max-width: 390px;
  color: #737c73;
  font-size: 14px;
  line-height: 1.9;
}

.ae-hero-meta {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-top: 44px;
  color: #788278;
}

.ae-hero-visual {
  position: relative;
  padding: 0 10px 20px 0;
  opacity: 0;
  transform: translateY(22px);
  transition:
    opacity 1s 0.15s ease,
    transform 1s 0.15s ease;
}

.ae-hero.is-ready .ae-hero-visual {
  opacity: 1;
  transform: translateY(0);
}

.ae-hero-image {
  height: 365px;
  overflow: hidden;
  border-radius: 3px;
  box-shadow: 0 28px 65px rgba(39, 67, 46, 0.13);
}

.ae-hero-image img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

.ae-hero-index {
  position: absolute;
  right: 10px;
  bottom: 0;
  font:
    11px Georgia,
    serif;
  color: #899387;
}

.ae-hero-bottom {
  width: min(1120px, 100%);
  margin: 46px auto 0;
  display: flex;
  justify-content: space-between;
  color: #8b9488;
  position: relative;
  z-index: 1;
  font-size: 9px;
}

.ae-section-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.ae-overview {
  padding-top: 120px;
  padding-bottom: 110px;
}

.ae-section-label {
  display: flex;
  gap: 15px;
  align-items: center;
  color: var(--ae-green);
}

.ae-section-label span:first-child {
  opacity: 0.55;
}

.ae-section h2,
.ae-credits-main h2 {
  margin: 25px 0 0;
  font:
    400 clamp(38px, 4.5vw, 54px)/1.16 Georgia,
    'Times New Roman',
    serif;
  letter-spacing: -1.8px;
}

.ae-overview-content {
  display: grid;
  grid-template-columns: 1.15fr 0.7fr;
  gap: 100px;
  margin-top: 54px;
  padding-left: 16%;
}

.ae-overview-main {
  max-width: 500px;
}

.ae-overview-main p {
  color: #788078;
  font-size: 13px;
  line-height: 2;
}

.ae-overview-main .ae-overview-lead {
  color: #344239;
  font:
    400 20px/1.65 Georgia,
    serif;
  margin-top: 0;
}

.ae-overview-aside {
  border-left: 1px solid var(--ae-line);
  padding-left: 28px;
}

.ae-focus-title {
  color: #939b91;
  margin-bottom: 18px;
  font-size: 9px;
}

.ae-focus-item {
  display: flex;
  gap: 15px;
  padding: 13px 0;
  border-bottom: 1px solid var(--ae-line);
}

.ae-focus-item > span {
  color: #9ba697;
  font:
    12px Georgia,
    serif;
}

.ae-focus-item strong,
.ae-focus-item small {
  display: block;
}

.ae-focus-item strong {
  font-size: 12px;
  font-weight: 600;
}

.ae-focus-item small {
  margin-top: 5px;
  font-size: 10px;
  color: #929990;
  line-height: 1.5;
}

.ae-overview-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: 75px;
  border-top: 1px solid var(--ae-line);
  border-bottom: 1px solid var(--ae-line);
  padding: 24px 0;
}

.ae-overview-stats > div {
  padding-left: 26px;
  border-left: 1px solid var(--ae-line);
}

.ae-overview-stats > div:first-child {
  border-left: 0;
  padding-left: 0;
}

.ae-overview-stats strong,
.ae-overview-stats span {
  display: block;
}

.ae-overview-stats strong {
  font:
    30px Georgia,
    serif;
  color: var(--ae-green);
}

.ae-overview-stats span {
  margin-top: 8px;
  color: #929a90;
  font-size: 9px;
  letter-spacing: 1px;
}

.ae-experience {
  padding-top: 95px;
  padding-bottom: 120px;
  border-top: 1px solid var(--ae-line);
}

.ae-experience-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 60px;
}

.ae-experience-heading > p {
  width: 260px;
  color: #838c82;
  font-size: 12px;
  line-height: 1.9;
  margin-bottom: 4px;
}

.ae-module-list {
  display: flex;
  flex-direction: column;
  gap: 54px;
}

.ae-module {
  display: grid;
  grid-template-columns: 1.12fr 0.88fr;
  align-items: center;
  gap: 75px;
}

.ae-module-reverse {
  grid-template-columns: 0.88fr 1.12fr;
}

.ae-module-reverse .ae-module-visual {
  order: 2;
}

.ae-module-reverse .ae-module-info {
  order: 1;
  padding-left: 45px;
}

.ae-module-visual {
  min-height: 290px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px;
  background: #eff1e9;
  overflow: hidden;
}

.ae-module-tasks .ae-module-visual,
.ae-module-workspace .ae-module-visual {
  background: #f0eee6;
}

.ae-module-kanban .ae-module-visual {
  background: #e9eee9;
}

.ae-module-calendar .ae-module-visual {
  background: #f1eee8;
}

.ae-module-pomodoro .ae-module-visual {
  background: #e9eee6;
}

.ae-preview {
  width: 100%;
  max-width: 440px;
  min-height: 215px;
  padding: 22px;
  position: relative;
  z-index: 1;
  background: #fffefa;
  box-shadow: 0 18px 40px rgba(41, 55, 40, 0.09);
  border: 1px solid rgba(255, 255, 255, 0.8);
}

.ae-preview-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 17px;
  border-bottom: 1px solid #edf0e9;
}

.ae-preview-brand {
  color: #344a3b;
  font:
    18px Georgia,
    serif;
}

.ae-preview-date {
  color: #9ca398;
  font-size: 8px;
  letter-spacing: 1px;
}

.ae-preview-home {
  padding: 25px;
}

.ae-preview-greeting {
  margin-top: 20px;
  font:
    24px Georgia,
    serif;
  color: #344a3b;
}

.ae-preview-sub {
  color: #9a9f96;
  font-size: 9px;
  margin-top: 5px;
}

.ae-preview-home-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 18px;
}

.ae-preview-panel {
  padding: 13px;
  background: #f3f3ed;
}

.ae-preview-panel small,
.ae-preview-panel strong,
.ae-preview-panel span {
  display: block;
}

.ae-preview-panel small {
  font-size: 7px;
  letter-spacing: 0.8px;
  color: #899188;
}

.ae-preview-panel strong {
  margin: 5px 0;
  font:
    26px Georgia,
    serif;
  color: #3b5743;
}

.ae-preview-panel span {
  color: #9ba197;
  font-size: 8px;
}

.ae-preview-green {
  background: #eaf0e7;
}

.ae-preview-progress {
  height: 3px;
  margin-top: 15px;
  background: #e8ebe3;
}

.ae-preview-progress span {
  display: block;
  height: 100%;
  width: 62%;
  background: #6b9877;
}

.ae-preview-lines {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}

.ae-preview-lines i {
  display: block;
  height: 4px;
  width: 25%;
  background: #e9ebe4;
}

.ae-preview-chip {
  padding: 5px 8px;
  background: #edf2e9;
  color: #65816a;
  font-size: 7px;
  letter-spacing: 0.8px;
}

.ae-task-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 0;
  border-bottom: 1px solid #f0f1ec;
}

.ae-task-check {
  width: 12px;
  height: 12px;
  border: 1px solid #cbd2c8;
  border-radius: 50%;
  flex-shrink: 0;
}

.ae-task-check.checked {
  background: #6d9575;
  border-color: #6d9575;
  box-shadow: inset 0 0 0 3px white;
}

.ae-task-row div {
  flex: 1;
}

.ae-task-row b,
.ae-task-row small {
  display: block;
}

.ae-task-row b {
  font-size: 9px;
  font-weight: 550;
  color: #4b554b;
}

.ae-task-row small {
  margin-top: 4px;
  font-size: 7px;
  color: #a1a69d;
}

.ae-task-tag {
  color: #9ba198;
  font-size: 7px;
}

.ae-task-tag.active {
  color: #6e9473;
}

.ae-kanban-columns {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 9px;
  margin-top: 20px;
}

.ae-kanban-column > small {
  display: flex;
  justify-content: space-between;
  color: #879087;
  font-size: 7px;
  letter-spacing: 0.5px;
  margin-bottom: 10px;
}

.ae-kanban-column > small b {
  font-weight: 500;
}

.ae-kanban-card {
  background: #f4f4ef;
  padding: 12px 9px;
  margin-bottom: 8px;
  border-left: 2px solid #c7d2c4;
}

.ae-kanban-card.highlighted {
  background: #edf2e9;
  border-color: #6d9675;
}

.ae-kanban-card i {
  display: block;
  width: 18px;
  height: 3px;
  background: #b7c7b4;
  margin-bottom: 8px;
}

.ae-kanban-card b {
  display: block;
  font-size: 8px;
  font-weight: 550;
}

.ae-kanban-card span {
  display: block;
  width: 65%;
  height: 3px;
  background: #e0e4dc;
  margin-top: 9px;
}

.ae-calendar-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  margin-top: 18px;
}

.ae-calendar-grid > div {
  text-align: center;
  padding: 7px;
}

.ae-calendar-grid small,
.ae-calendar-grid strong {
  display: block;
}

.ae-calendar-grid small {
  font-size: 7px;
  color: #a0a69d;
}

.ae-calendar-grid strong {
  margin-top: 7px;
  font:
    15px Georgia,
    serif;
  color: #536b55;
}

.ae-calendar-grid > div:nth-child(3) strong {
  background: #e5eee2;
  border-radius: 50%;
  width: 27px;
  height: 27px;
  line-height: 27px;
  margin: 4px auto 0;
}

.ae-calendar-events {
  margin-top: 13px;
}

.ae-calendar-events > div {
  display: grid;
  grid-template-columns: 48px 1fr;
  align-items: center;
  margin: 7px 0;
}

.ae-calendar-events span {
  font-size: 8px;
  color: #9ba198;
}

.ae-calendar-events i {
  display: block;
  padding: 7px 10px;
  font-size: 8px;
  font-style: normal;
}

.event-green {
  background: #eaf0e7;
  color: #66836b;
}

.event-sand {
  background: #f3eee3;
  color: #9c8862;
}

.event-blue {
  background: #edf0f1;
  color: #72868d;
}

.ae-preview-pomodoro {
  min-height: 240px;
  padding: 0;
  overflow: hidden;
  color: white;
  background: #35483c;
}

.ae-preview-pomodoro img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ae-pomodoro-overlay {
  position: relative;
  z-index: 1;
  min-height: 240px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(0deg, rgba(19, 44, 31, 0.7), rgba(19, 44, 31, 0.15));
}

.ae-pomodoro-overlay > span {
  font-size: 7px;
  letter-spacing: 2px;
}

.ae-pomodoro-overlay strong {
  margin: 9px 0;
  font:
    48px Georgia,
    serif;
}

.ae-pomodoro-overlay small {
  font-size: 8px;
  opacity: 0.8;
}

.ae-pomodoro-button {
  margin-top: 16px;
  padding: 8px 18px;
  border: 1px solid rgba(255, 255, 255, 0.65);
  font-size: 7px;
  letter-spacing: 1.4px;
}

.ae-workspace-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 25px 0 17px;
}

.ae-workspace-symbol {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  background: #eaf0e7;
  color: #61816a;
  font:
    17px Georgia,
    serif;
}

.ae-workspace-head b,
.ae-workspace-head small {
  display: block;
}

.ae-workspace-head b {
  font-size: 10px;
}

.ae-workspace-head small {
  margin-top: 5px;
  color: #a0a69d;
  font-size: 8px;
}

.ae-workspace-note {
  padding: 14px;
  background: #f5f4ed;
}

.ae-workspace-note span {
  display: block;
  font-size: 7px;
  color: #9a9e91;
  letter-spacing: 1px;
}

.ae-workspace-note b {
  display: block;
  margin: 8px 0;
  font:
    15px Georgia,
    serif;
}

.ae-workspace-note i {
  display: block;
  height: 3px;
  width: 85%;
  margin-top: 6px;
  background: #e3e5dc;
}

.ae-workspace-note i:last-child {
  width: 55%;
}

.ae-workspace-foot {
  display: flex;
  justify-content: space-between;
  margin-top: 13px;
  color: #8d968a;
  font-size: 7px;
  letter-spacing: 1px;
}

.ae-module-watermark {
  position: absolute;
  right: 14px;
  bottom: 5px;
  font:
    42px Georgia,
    serif;
  color: rgba(63, 91, 66, 0.1);
}

.ae-module-info {
  padding: 25px 0;
}

.ae-module-number {
  color: #9aa294;
  font-size: 9px;
}

.ae-module-info h3 {
  margin: 19px 0 7px;
  font:
    400 30px Georgia,
    serif;
  letter-spacing: -0.5px;
}

.ae-module-subtitle {
  color: var(--ae-green);
  font:
    italic 15px Georgia,
    serif;
}

.ae-module-info p {
  max-width: 330px;
  margin: 18px 0 25px;
  color: #858d83;
  font-size: 12px;
  line-height: 1.9;
}

.ae-module-link {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 7px;
  border-bottom: 1px solid #b9c9b8;
  color: var(--ae-green);
  text-decoration: none;
  font-size: 8px;
  transition:
    gap 0.25s ease,
    color 0.25s ease;
}

.ae-module-link:hover {
  gap: 19px;
  color: #0d4836;
}

.ae-module-link span {
  font-size: 13px;
}

.ae-surface {
  padding-top: 100px;
  padding-bottom: 120px;
  border-top: 1px solid var(--ae-line);
}

.ae-surface-heading {
  max-width: 600px;
}

.ae-surface-heading > p {
  max-width: 430px;
  margin-top: 20px;
  color: #858d83;
  font-size: 12px;
  line-height: 1.9;
}

.ae-tech-layout {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 70px;
  margin-top: 55px;
  align-items: start;
}

.ae-tech-category {
  padding: 20px 0;
  border-bottom: 1px solid var(--ae-line);
}

.ae-tech-category-name {
  display: flex;
  gap: 12px;
  align-items: center;
  color: #445449;
  font:
    16px Georgia,
    serif;
}

.ae-tech-category-name span {
  color: #9aa394;
  font:
    10px Arial,
    sans-serif;
}

.ae-tech-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 15px 0 0 25px;
}

.ae-tech-tags span {
  padding: 7px 11px;
  border: 1px solid #e5e9df;
  color: #788477;
  font-size: 9px;
  background: rgba(255, 255, 255, 0.4);
}

.ae-code-panel {
  padding: 20px 23px 15px;
  color: #dce5d9;
  background: #1f3028;
  box-shadow: 0 20px 45px rgba(30, 51, 38, 0.13);
}

.ae-code-header,
.ae-code-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #9eafa1;
  font-size: 8px;
  letter-spacing: 1px;
}

.ae-code-dots {
  display: flex;
  gap: 5px;
}

.ae-code-dots i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #758a78;
}

.ae-code-type {
  color: #9ac49a;
}

.ae-code-panel pre {
  padding: 25px 0;
  margin: 0;
  overflow-x: auto;
  font:
    11px/2.1 'SFMono-Regular',
    Consolas,
    monospace;
  color: #e1e8df;
}

.code-muted {
  color: #84968a;
}

.code-green {
  color: #a7cba6;
}

.ae-code-footer {
  padding-top: 13px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 7px;
}

.ae-credits {
  padding: 45px max(48px, calc((100vw - 1120px) / 2)) 25px;
  color: var(--ae-ink);
  background: radial-gradient(ellipse at 85% 15%, rgba(84, 125, 91, 0.2), transparent 42%), #e9eee5;
}

.ae-credits-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 25px;
  border-bottom: 1px solid rgba(32, 44, 38, 0.14);
}

.ae-credits .ae-section-label {
  color: var(--ae-green);
}

.ae-credits .ae-section-label span:first-child {
  opacity: 1;
}

.ae-credits-brand {
  font:
    29px Georgia,
    serif;
  letter-spacing: -1px;
}

.ae-credits-brand span {
  color: var(--ae-green);
}

.ae-credits-main {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 80px;
  align-items: center;
  padding: 70px 0 80px;
}

.ae-credits-main h2 {
  margin: 0;
  color: var(--ae-ink);
  font-size: clamp(36px, 4.5vw, 52px);
}

.ae-credits-main h2 em {
  color: var(--ae-green);
}

.ae-credits-info {
  border-top: 1px solid rgba(32, 44, 38, 0.16);
}

.ae-credit-row {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 13px 0;
  border-bottom: 1px solid rgba(32, 44, 38, 0.1);
  font-size: 10px;
}

.ae-credit-row span {
  color: #5c6e62;
}

.ae-credit-row strong {
  color: var(--ae-ink);
  font-weight: 500;
  text-align: right;
}

.ae-credits-bottom {
  display: flex;
  justify-content: space-between;
  padding-top: 18px;
  border-top: 1px solid rgba(32, 44, 38, 0.14);
  color: #5c6e62;
  font-size: 8px;
}

.ae-reveal {
  opacity: 0;
  transform: translateY(20px);
  transition:
    opacity 0.7s ease,
    transform 0.7s ease;
}

.ae-reveal.is-visible {
  opacity: 1;
  transform: translateY(0);
}

@media (max-width: 900px) {
  .ae-hero-inner {
    gap: 35px;
  }

  .ae-overview-content {
    padding-left: 7%;
    gap: 45px;
  }

  .ae-module,
  .ae-module-reverse {
    gap: 38px;
  }

  .ae-module-reverse .ae-module-info {
    padding-left: 15px;
  }

  .ae-tech-layout {
    gap: 35px;
  }
}

@media (max-width: 680px) {
  .ae-section {
    width: calc(100% - 40px);
  }

  .ae-hero {
    min-height: auto;
    padding: 65px 22px 25px;
  }

  .ae-hero-inner {
    grid-template-columns: 1fr;
    gap: 38px;
  }

  .ae-hero h1 {
    font-size: 51px;
    letter-spacing: -2.5px;
  }

  .ae-hero-image {
    height: 280px;
  }

  .ae-float-top {
    left: -8px;
  }

  .ae-float-bottom {
    right: -5px;
  }

  .ae-hero-bottom {
    margin-top: 40px;
    font-size: 7px;
  }

  .ae-overview {
    padding-top: 75px;
    padding-bottom: 75px;
  }

  .ae-section h2 {
    font-size: 39px;
  }

  .ae-overview-content {
    grid-template-columns: 1fr;
    gap: 35px;
    padding-left: 0;
    margin-top: 35px;
  }

  .ae-overview-aside {
    padding-left: 18px;
  }

  .ae-overview-stats {
    grid-template-columns: 1fr 1fr;
    gap: 22px 0;
    margin-top: 45px;
  }

  .ae-overview-stats > div:nth-child(3) {
    padding-left: 0;
    border-left: 0;
  }

  .ae-overview-stats strong {
    font-size: 26px;
  }

  .ae-experience {
    padding-top: 70px;
    padding-bottom: 75px;
  }

  .ae-experience-heading {
    display: block;
    margin-bottom: 40px;
  }

  .ae-experience-heading > p {
    width: auto;
    max-width: 320px;
    margin-top: 22px;
  }

  .ae-module,
  .ae-module-reverse {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }

  .ae-module-reverse .ae-module-visual,
  .ae-module-reverse .ae-module-info {
    order: initial;
  }

  .ae-module-reverse .ae-module-info {
    padding-left: 0;
  }

  .ae-module-visual {
    min-height: 260px;
    padding: 17px;
  }

  .ae-preview {
    padding: 17px;
  }

  .ae-preview-pomodoro {
    padding: 0;
  }

  .ae-module-info {
    padding: 8px 3px 10px;
  }

  .ae-module-info h3 {
    font-size: 27px;
  }

  .ae-module-list {
    gap: 38px;
  }

  .ae-surface {
    padding-top: 75px;
    padding-bottom: 75px;
  }

  .ae-tech-layout {
    grid-template-columns: 1fr;
    gap: 35px;
    margin-top: 35px;
  }

  .ae-credits {
    padding: 35px 22px 20px;
  }

  .ae-credits-main {
    grid-template-columns: 1fr;
    gap: 40px;
    padding: 48px 0;
  }

  .ae-credits-main h2 {
    font-size: 39px;
  }

  .ae-credits-bottom {
    gap: 15px;
    line-height: 1.7;
    font-size: 7px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ae-reveal,
  .ae-hero-copy,
  .ae-hero-visual {
    opacity: 1;
    transform: none;
    transition: none;
  }

  .ae-module-link {
    transition: none;
  }
}

.ae-eyebrow,
.ae-section-label,
.ae-hero-meta,
.ae-hero-bottom,
.ae-focus-title,
.ae-module-number,
.ae-module-link,
.ae-code-header,
.ae-code-footer,
.ae-credits-bottom {
  font-size: 11px;
  letter-spacing: 1.35px;
}

.ae-hero-desc {
  max-width: 440px;
  font-size: 16px;
  line-height: 1.8;
}

.ae-hero-meta {
  margin-top: 34px;
}
.ae-hero-bottom {
  font-size: 10px;
  margin-top: 32px;
}

.ae-section {
  width: min(1200px, calc(100% - 88px));
}

.ae-overview {
  padding-top: 96px;
  padding-bottom: 88px;
}

.ae-section h2,
.ae-credits-main h2 {
  font-size: clamp(42px, 4.6vw, 60px);
}

.ae-overview-content {
  gap: 76px;
  margin-top: 42px;
  padding-left: 12%;
}

.ae-overview-main p {
  font-size: 15px;
  line-height: 1.9;
}

.ae-overview-main .ae-overview-lead {
  font-size: 23px;
  line-height: 1.55;
}

.ae-focus-title {
  font-size: 11px;
}
.ae-focus-item {
  gap: 17px;
  padding: 15px 0;
}
.ae-focus-item > span {
  font-size: 14px;
}
.ae-focus-item strong {
  font-size: 14px;
}
.ae-focus-item small {
  font-size: 12px;
  line-height: 1.6;
}

.ae-overview-stats {
  margin-top: 58px;
  padding: 20px 0;
}
.ae-overview-stats strong {
  font-size: 34px;
}
.ae-overview-stats span {
  font-size: 11px;
}

.ae-experience {
  padding-top: 78px;
  padding-bottom: 92px;
}
.ae-experience-heading {
  margin-bottom: 46px;
}
.ae-experience-heading > p {
  width: 310px;
  font-size: 14px;
  line-height: 1.8;
}
.ae-module-list {
  gap: 40px;
}
.ae-module,
.ae-module-reverse {
  gap: 58px;
}

.ae-module-visual {
  min-height: 320px;
  padding: 30px;
}
.ae-preview {
  max-width: 500px;
  min-height: 240px;
  padding: 25px;
}
.ae-preview-top {
  padding-bottom: 18px;
}
.ae-preview-brand {
  font-size: 20px;
}
.ae-preview-date {
  font-size: 10px;
}
.ae-preview-greeting {
  font-size: 28px;
}
.ae-preview-sub {
  font-size: 11px;
}
.ae-preview-panel {
  padding: 15px;
}
.ae-preview-panel small {
  font-size: 9px;
}
.ae-preview-panel strong {
  font-size: 29px;
}
.ae-preview-panel span {
  font-size: 10px;
}
.ae-preview-chip {
  font-size: 9px;
}

.ae-task-row {
  gap: 12px;
  padding: 14px 0;
}
.ae-task-check {
  width: 14px;
  height: 14px;
}
.ae-task-row b {
  font-size: 11px;
}
.ae-task-row small {
  font-size: 9px;
}
.ae-task-tag {
  font-size: 9px;
}

.ae-kanban-columns {
  gap: 11px;
}
.ae-kanban-column > small {
  font-size: 9px;
}
.ae-kanban-card {
  padding: 14px 11px;
}
.ae-kanban-card b {
  font-size: 10px;
}

.ae-calendar-grid small {
  font-size: 9px;
}
.ae-calendar-grid strong {
  font-size: 17px;
}
.ae-calendar-events > div {
  grid-template-columns: 54px 1fr;
}
.ae-calendar-events span,
.ae-calendar-events i {
  font-size: 10px;
}
.ae-calendar-events i {
  padding: 8px 11px;
}

.ae-preview-pomodoro,
.ae-pomodoro-overlay {
  min-height: 260px;
}
.ae-pomodoro-overlay > span {
  font-size: 9px;
}
.ae-pomodoro-overlay strong {
  font-size: 54px;
}
.ae-pomodoro-overlay small {
  font-size: 10px;
}
.ae-pomodoro-button {
  font-size: 9px;
}

.ae-workspace-head b {
  font-size: 12px;
}
.ae-workspace-head small {
  font-size: 10px;
}
.ae-workspace-note span,
.ae-workspace-foot {
  font-size: 9px;
}
.ae-workspace-note b {
  font-size: 17px;
}

.ae-module-info h3 {
  font-size: 34px;
}
.ae-module-subtitle {
  font-size: 17px;
}
.ae-module-info p {
  max-width: 380px;
  font-size: 15px;
  line-height: 1.85;
}
.ae-module-link {
  font-size: 10px;
}

.ae-surface {
  padding-top: 82px;
  padding-bottom: 92px;
}
.ae-surface-heading > p {
  max-width: 500px;
  font-size: 14px;
  line-height: 1.85;
}
.ae-tech-layout {
  gap: 58px;
  margin-top: 42px;
}
.ae-tech-category {
  padding: 17px 0;
}
.ae-tech-category-name {
  font-size: 18px;
}
.ae-tech-category-name span {
  font-size: 11px;
}
.ae-tech-tags {
  gap: 9px;
  margin-top: 13px;
}
.ae-tech-tags span {
  padding: 8px 13px;
  font-size: 11px;
}
.ae-code-panel {
  padding: 22px 25px 17px;
}
.ae-code-header,
.ae-code-footer {
  font-size: 10px;
}
.ae-code-panel pre {
  font-size: 13px;
  line-height: 2;
}
.ae-code-footer {
  font-size: 9px;
}

.ae-credits {
  padding-top: 38px;
}
.ae-credits-main {
  padding: 58px 0 64px;
  gap: 64px;
}
.ae-credits-main h2 {
  font-size: clamp(40px, 4.5vw, 58px);
}
.ae-credit-row {
  padding: 15px 0;
  font-size: 12px;
}
.ae-credits-bottom {
  font-size: 10px;
}

@media (max-width: 900px) {
  .ae-section {
    width: calc(100% - 64px);
  }
  .ae-overview-content {
    padding-left: 5%;
    gap: 38px;
  }
  .ae-module,
  .ae-module-reverse {
    gap: 32px;
  }
}

@media (max-width: 680px) {
  .ae-section {
    width: calc(100% - 40px);
  }
  .ae-hero-desc {
    font-size: 15px;
  }
  .ae-hero-meta {
    font-size: 10px;
  }
  .ae-hero-bottom {
    font-size: 9px;
  }
  .ae-section h2 {
    font-size: 41px;
  }
  .ae-overview {
    padding-top: 66px;
    padding-bottom: 66px;
  }
  .ae-overview-main p {
    font-size: 14px;
  }
  .ae-overview-main .ae-overview-lead {
    font-size: 21px;
  }
  .ae-overview-stats span {
    font-size: 10px;
  }
  .ae-experience {
    padding-top: 62px;
    padding-bottom: 68px;
  }
  .ae-experience-heading > p {
    font-size: 14px;
  }
  .ae-module-visual {
    min-height: 270px;
    padding: 17px;
  }
  .ae-preview {
    padding: 18px;
  }
  .ae-preview-pomodoro {
    padding: 0;
  }
  .ae-module-info h3 {
    font-size: 30px;
  }
  .ae-module-info p {
    font-size: 14px;
  }
  .ae-surface {
    padding-top: 64px;
    padding-bottom: 68px;
  }
  .ae-tech-tags span {
    font-size: 10px;
  }
  .ae-code-panel pre {
    font-size: 11px;
  }
  .ae-credits-main {
    padding: 42px 0;
  }
  .ae-credit-row {
    font-size: 11px;
  }
  .ae-credits-bottom {
    font-size: 8px;
  }
}

.ae-hero {
  min-height: 660px;
  padding-top: 76px;
  padding-bottom: 54px;
  background:
    radial-gradient(ellipse at 76% 26%, rgba(204, 220, 194, 0.68), transparent 43%),
    radial-gradient(ellipse at 8% 92%, rgba(232, 222, 197, 0.38), transparent 38%),
    linear-gradient(125deg, #f7f8f1 0%, #eef2e8 54%, #e5ecdf 100%);
}
.ae-hero-inner {
  width: min(1200px, 100%);
  grid-template-columns: 0.94fr 1.06fr;
  gap: 76px;
}
.ae-hero h1 {
  font-size: clamp(56px, 6.1vw, 82px);
  line-height: 1.04;
  letter-spacing: -3.8px;
  margin-top: 38px;
}
.ae-hero-desc {
  max-width: 470px;
  font-size: 17px;
  line-height: 1.85;
}
.ae-hero-image {
  height: clamp(390px, 39vw, 490px);
  border-radius: 4px;
}
.ae-hero-visual {
  padding-right: 0;
}
.ae-float-top {
  left: -48px;
  top: 46px;
}
.ae-float-bottom {
  right: -22px;
  bottom: 54px;
}
.ae-hero-float {
  padding: 16px 21px;
}
.ae-hero-float strong {
  font-size: 13px;
}
.ae-hero-float small {
  font-size: 11px;
}
.ae-float-bottom {
  font-size: 12px;
}
.ae-hero-bottom {
  width: min(1200px, 100%);
  margin: 42px auto 0;
}

.ae-overview {
  padding-top: 104px;
  padding-bottom: 100px;
  background: #fbfbf7;
}
.ae-overview-content {
  grid-template-columns: 1.12fr 0.78fr;
  gap: 88px;
  padding-left: 9%;
  margin-top: 48px;
}
.ae-overview-main {
  max-width: 610px;
}
.ae-overview-main .ae-overview-lead {
  font-size: 25px;
  line-height: 1.52;
}
.ae-overview-main p {
  font-size: 16px;
  line-height: 1.95;
}
.ae-overview-aside {
  padding: 8px 0 8px 34px;
}
.ae-focus-item {
  padding: 18px 0;
  gap: 20px;
}
.ae-focus-item > span {
  font-size: 14px;
}
.ae-focus-item strong {
  font-size: 16px;
}
.ae-focus-item small {
  font-size: 13px;
}
.ae-overview-stats {
  margin-top: 66px;
  padding: 28px 0;
  background: linear-gradient(90deg, rgba(239, 243, 234, 0.55), rgba(248, 249, 244, 0.2));
}
.ae-overview-stats > div {
  padding-left: 34px;
}
.ae-overview-stats strong {
  font-size: 39px;
}
.ae-overview-stats span {
  font-size: 11px;
  letter-spacing: 1.1px;
}

.ae-experience {
  padding-top: 96px;
  padding-bottom: 108px;
  background: #f5f6f0;
}
.ae-experience-heading {
  margin-bottom: 54px;
}
.ae-experience-heading > p {
  width: 350px;
  font-size: 15px;
}
.ae-module-list {
  gap: 62px;
}
.ae-module,
.ae-module-reverse {
  grid-template-columns: 1.18fr 0.82fr;
  gap: 66px;
}
.ae-module-reverse {
  grid-template-columns: 0.82fr 1.18fr;
}
.ae-module-visual {
  min-height: 390px;
  padding: 38px;
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.22), transparent 58%);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.38);
}
.ae-module-tasks .ae-module-visual,
.ae-module-workspace .ae-module-visual {
  background-color: #eeece2;
}
.ae-module-kanban .ae-module-visual {
  background-color: #e6ede5;
}
.ae-module-calendar .ae-module-visual {
  background-color: #eeeae1;
}
.ae-module-pomodoro .ae-module-visual {
  background-color: #e5ebdf;
}
.ae-preview {
  max-width: 560px;
  min-height: 275px;
  padding: 30px;
  box-shadow: 0 24px 55px rgba(41, 55, 40, 0.12);
}
.ae-preview-home {
  padding: 31px;
}
.ae-preview-greeting {
  font-size: 32px;
}
.ae-preview-sub {
  font-size: 12px;
}
.ae-preview-panel {
  padding: 17px;
}
.ae-preview-panel small {
  font-size: 10px;
}
.ae-preview-panel strong {
  font-size: 34px;
}
.ae-preview-panel span {
  font-size: 11px;
}
.ae-task-row {
  padding: 17px 0;
}
.ae-task-row b {
  font-size: 13px;
}
.ae-task-row small {
  font-size: 11px;
}
.ae-task-tag {
  font-size: 10px;
}
.ae-kanban-columns {
  gap: 14px;
}
.ae-kanban-card {
  padding: 17px 13px;
}
.ae-kanban-card b {
  font-size: 12px;
}
.ae-kanban-column > small {
  font-size: 10px;
}
.ae-calendar-grid strong {
  font-size: 20px;
}
.ae-calendar-grid small,
.ae-calendar-events span,
.ae-calendar-events i {
  font-size: 11px;
}
.ae-preview-pomodoro,
.ae-pomodoro-overlay {
  min-height: 300px;
}
.ae-pomodoro-overlay strong {
  font-size: 62px;
}
.ae-workspace-head b {
  font-size: 14px;
}
.ae-workspace-head small,
.ae-workspace-note span,
.ae-workspace-foot {
  font-size: 11px;
}
.ae-workspace-note b {
  font-size: 19px;
}
.ae-module-info {
  padding: 34px 0;
}
.ae-module-info h3 {
  font-size: clamp(34px, 3.1vw, 42px);
  margin-top: 22px;
}
.ae-module-subtitle {
  font-size: 18px;
}
.ae-module-info p {
  max-width: 410px;
  font-size: 16px;
  line-height: 1.9;
  margin: 22px 0 30px;
}
.ae-module-link {
  font-size: 11px;
  padding-bottom: 9px;
}
.ae-module-watermark {
  right: 20px;
  bottom: 8px;
  font-size: 54px;
}

.ae-surface {
  padding-top: 100px;
  padding-bottom: 108px;
  background: #fbfbf7;
}
.ae-surface-heading {
  max-width: 700px;
}
.ae-surface-heading > p {
  max-width: 530px;
  font-size: 15px;
  line-height: 1.9;
}
.ae-tech-layout {
  grid-template-columns: 0.88fr 1.12fr;
  gap: 68px;
  margin-top: 50px;
}
.ae-tech-category {
  padding: 21px 0;
}
.ae-tech-category-name {
  font-size: 20px;
}
.ae-tech-category-name span {
  font-size: 12px;
}
.ae-tech-tags {
  gap: 10px;
  margin-top: 15px;
}
.ae-tech-tags span {
  padding: 9px 15px;
  font-size: 12px;
}
.ae-code-panel {
  padding: 27px 30px 20px;
  box-shadow: 0 26px 60px rgba(30, 51, 38, 0.16);
}
.ae-code-panel pre {
  font-size: 14px;
  line-height: 2.15;
  padding: 30px 0;
}
.ae-code-header,
.ae-code-footer {
  font-size: 10px;
}
.ae-code-dots i {
  width: 8px;
  height: 8px;
}

.ae-credits {
  padding: 46px max(44px, calc((100vw - 1200px) / 2)) 30px;
}
.ae-credits-main {
  gap: 78px;
  padding: 68px 0 76px;
}
.ae-credits-main h2 {
  font-size: clamp(46px, 5vw, 66px);
  line-height: 1.12;
}
.ae-credit-row {
  padding: 18px 0;
  font-size: 14px;
}
.ae-credit-row strong {
  font-size: 14px;
}
.ae-credits-brand {
  font-size: 28px;
}
.ae-credits-bottom {
  font-size: 10px;
}

@media (max-width: 900px) {
  .ae-hero {
    min-height: auto;
    padding: 72px 32px 38px;
  }
  .ae-hero-inner {
    gap: 42px;
  }
  .ae-hero-image {
    height: 370px;
  }
  .ae-overview-content {
    padding-left: 0;
    gap: 38px;
  }
  .ae-module,
  .ae-module-reverse {
    gap: 34px;
  }
  .ae-module-visual {
    min-height: 330px;
    padding: 24px;
  }
  .ae-preview {
    padding: 22px;
  }
  .ae-credits {
    padding-left: 32px;
    padding-right: 32px;
  }
}
@media (max-width: 680px) {
  .ae-hero {
    padding: 56px 20px 30px;
  }
  .ae-hero-inner {
    grid-template-columns: 1fr;
    gap: 38px;
  }
  .ae-hero h1 {
    font-size: clamp(48px, 12vw, 64px);
    letter-spacing: -2.5px;
    margin: 26px 0 18px;
  }
  .ae-hero-desc {
    font-size: 15px;
  }
  .ae-hero-image {
    height: 300px;
  }
  .ae-float-top {
    left: -8px;
    top: 20px;
  }
  .ae-float-bottom {
    right: -6px;
    bottom: 28px;
  }
  .ae-hero-bottom {
    margin-top: 28px;
  }
  .ae-overview-content {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  .ae-overview-main .ae-overview-lead {
    font-size: 22px;
  }
  .ae-overview-main p {
    font-size: 14px;
  }
  .ae-overview-aside {
    border-left: 0;
    border-top: 1px solid var(--ae-line);
    padding: 24px 0 0;
  }
  .ae-overview-stats {
    grid-template-columns: repeat(2, 1fr);
    row-gap: 22px;
  }
  .ae-overview-stats > div:nth-child(3) {
    border-left: 0;
    padding-left: 0;
  }
  .ae-experience-heading {
    display: block;
  }
  .ae-experience-heading > p {
    width: auto;
    max-width: 400px;
    margin-top: 20px;
  }
  .ae-module,
  .ae-module-reverse {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .ae-module-reverse .ae-module-visual,
  .ae-module-reverse .ae-module-info {
    order: initial;
  }
  .ae-module-reverse .ae-module-info {
    padding-left: 0;
  }
  .ae-module-visual {
    min-height: 300px;
    padding: 18px;
  }
  .ae-preview {
    padding: 20px;
  }
  .ae-module-info {
    padding: 8px 2px 12px;
  }
  .ae-module-info h3 {
    font-size: 34px;
  }
  .ae-tech-layout {
    grid-template-columns: 1fr;
    gap: 34px;
  }
  .ae-code-panel {
    padding: 20px;
  }
  .ae-code-panel pre {
    font-size: 11px;
  }
  .ae-credits {
    padding: 36px 20px 24px;
  }
  .ae-credits-main {
    grid-template-columns: 1fr;
    gap: 30px;
    padding: 44px 0;
  }
  .ae-credits-main h2 {
    font-size: 42px;
  }
  .ae-credits-bottom {
    gap: 12px;
    flex-wrap: wrap;
  }
}
</style>
