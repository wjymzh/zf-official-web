<script setup lang="ts">
defineProps<{ name: string; hero?: boolean }>()
</script>

<template>
  <img
    :src="'/images/' + name + '.webp'"
    :srcset="'/images/' + name + '-sm.webp 1600w, /images/' + name + '.webp 2560w'"
    :sizes="hero ? '(max-width: 767px) 520px, (max-width: 1330px) 1330px, 100vw' : '(max-width: 767px) 520px, 800px'"
    :fetchpriority="hero ? 'high' : 'auto'"
    :loading="hero ? 'eager' : 'lazy'"
    alt=""
  >
</template>
