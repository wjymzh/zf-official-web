<script setup lang="ts">
import ProjectPreview from '../components/ProjectPreview.vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { services, solutions } from '../content'
import Arrow from '../components/Arrow.vue'

const route = useRoute()
const active = computed(() => solutions.find((s) => s.id === route.query.type) ?? solutions[0])
const capability = computed(() => services.find((s) => s.id === active.value.capability)!)
</script>

<template>
  <h1 class="sr-only">解决方案</h1>
  <div class="wrap block-section pt-9!">
    <div class="solution-tabs">
      <button
        v-for="s in solutions"
        :key="s.id"
        class="tab"
        :aria-pressed="s.id === active.id"
        @click="$router.push({ query: { type: s.id } })"
      >
        {{ s.category }}
      </button>
    </div>
    <article :key="active.id" class="reveal">
      <div class="service-row" :class="{ 'park-layout': active.id !== 'ai' }">
        <ProjectPreview :id="active.id" />
        <div>
          <h2>{{ active.scenario }}</h2>
          <p class="body-copy mt-5">{{ active.summary }}</p>
          <h3 class="mt-8 text-lg!">业务难点</h3>
          <p class="body-copy mt-3">{{ active.challenge }}</p>
        </div>
      </div>
      <h3 class="mt-14 mb-6">实施路径</h3>
      <ol class="grid gap-5 md:grid-cols-3">
        <li v-for="([title, desc], i) in active.steps" :key="title" class="box">
          <span class="text-slate-400 font-mono">0{{ i + 1 }}</span>
          <h4 class="text-xl mt-5 mb-3">{{ title }}</h4>
          <p class="body-copy">{{ desc }}</p>
        </li>
      </ol>
      <div class="flex flex-wrap gap-6 items-center justify-between mt-12">
        <div>
          <h3 class="mb-4">交付内容</h3>
          <ul class="flex flex-wrap gap-x-6 gap-y-3">
            <li v-for="item in active.outputs" :key="item" class="detail-label text-slate-300">
              {{ item }}
            </li>
          </ul>
        </div>
        <RouterLink :to="'/capabilities#' + capability.id" class="more"
          >了解{{ capability.name }}技术 <Arrow
        /></RouterLink>
      </div>
    </article>
  </div>
</template>

<style scoped>
.solution-tabs {
  display: flex;
  gap: clamp(22px, 3.3vw, 52px);
  margin-bottom: 28px;
  border-bottom: 1px solid var(--edge);
  color: #9dadc5;
}
.solution-tabs .tab {
  padding: 4px 0 17px;
}
@media (max-width: 640px) {
  .solution-tabs {
    gap: 0;
    justify-content: space-between;
    font-size: clamp(12px, 3.42vw, 15px);
    margin-bottom: 20px;
  }
  .solution-tabs .tab {
    padding-bottom: 12px;
  }
}

.park-layout {
  grid-template-columns: minmax(0, 1.8fr) minmax(280px, 1fr);
  gap: 4.5%;
}
@media (max-width: 1000px) {
  .park-layout {
    grid-template-columns: 1fr;
    gap: 32px;
  }
}
</style>
