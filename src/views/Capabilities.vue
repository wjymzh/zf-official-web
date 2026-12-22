<script setup lang="ts">
import CapabilityArt from '../components/CapabilityArt.vue'
import Arrow from '../components/Arrow.vue'
import { services, solutions } from '../content'
</script>

<template>
  <h1 class="sr-only">核心能力</h1>
  <div class="wrap">
    <section v-for="(s, i) in services" :id="s.id" :key="s.id" class="service-row block-section">
      <div class="service-art">
        <CapabilityArt :id="s.id" />
        <span>0{{ i + 1 }} &nbsp; / &nbsp; {{ s.en }}</span>
      </div>
      <div>
        <h2>{{ s.name }}</h2>
        <p class="body-copy mt-4">{{ s.intro }}</p>
        <dl class="my-7 grid gap-5">
          <div v-for="[title, desc] in s.details" :key="title">
            <dt class="detail-label">{{ title }}</dt>
            <dd class="body-copy text-sm! mt-2">{{ desc }}</dd>
          </div>
        </dl>
        <div class="flex flex-wrap gap-x-6 gap-y-3">
          <RouterLink
            v-for="item in solutions.filter((entry) => entry.capability === s.id)"
            :key="item.id"
            :to="'/solutions?type=' + item.id"
            class="more"
            >{{ item.category }} <Arrow
          /></RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
