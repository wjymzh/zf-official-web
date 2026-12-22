<script setup lang="ts">
defineProps<{ id: string }>()
</script>

<template>
  <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <linearGradient :id="id" x1="0" y1="0" x2="0.8" y2="1">
        <stop stop-color="#a3f5ff"/><stop offset=".5" stop-color="#408bff"/><stop offset="1" stop-color="#714bff"/>
      </linearGradient>
    </defs>
    <g :stroke="'url(#'+id+')'">
      <g v-if="id === 'integration'">
        <path v-for="y in [25,14,3]" :key="y" :transform="'translate(0 '+y+')'" d="M10 47 50 26 90 47 50 68Z" fill="#0c2146"/>
        <path d="M50 70 23 56V26L50 12 77 26V56Z" fill="#1548ad" fill-opacity=".7"/>
        <path d="M23 26 50 40 77 26 50 12Z" fill="#298cea" fill-opacity=".7"/>
        <path d="M50 40V70M23 56 50 42 77 56M50 12V42"/>
      </g>
      <g v-else-if="id === 'custom'">
        <path d="M50 8 88 29V71L50 92 12 71V29Z M12 29 50 50 88 29M50 50V92" fill="#194791" fill-opacity=".25"/>
        <path d="M50 8V50L12 71 M50 50 88 71" stroke-dasharray="3 4"/>
        <path d="M50 28 70 39V61L50 72 30 61V39Z M30 39 50 50 70 39M50 50V72" fill="#1e67ee" fill-opacity=".72"/>
        <path d="M50 28 70 39 50 50 30 39Z" fill="#64c4ff"/>
      </g>
      <g v-else>
        <circle cx="50" cy="50" r="37" fill="#1237aa" fill-opacity=".3"/>
        <ellipse v-for="a in [0,45,90,135]" :key="a" :transform="'rotate('+a+' 50 50)'" cx="50" cy="50" rx="17" ry="41"/>
        <circle cx="50" cy="50" r="8" fill="#75cbff"/>
        <path d="M24 24 50 10 76 24 90 50 76 76 50 90 24 76 10 50Z"/>
      </g>
    </g>
  </svg>
</template>
