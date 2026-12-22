<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{ progress: number }>()
const emit = defineEmits<{ fallback: [] }>()
const canvas = ref<HTMLCanvasElement>()
const fallback = ref(false)
let motor: ReturnType<typeof import('../scenes/motor').mountMotor> | undefined

onMounted(async () => {
  try {
    const { mountMotor } = await import('../scenes/motor')
    if (canvas.value) motor = mountMotor(canvas.value, props.progress)
  } catch {
    fallback.value = true
    emit('fallback')
  }
})
watch(
  () => props.progress,
  (value) => motor?.update(value),
)
onUnmounted(() => motor?.dispose())
</script>

<template>
  <div class="motor" aria-hidden="true">
    <canvas v-if="!fallback" ref="canvas"></canvas>
    <img
      v-else
      :src="progress < 0.5 ? '/images/motor-closed.webp' : '/images/motor-open.webp'"
      alt=""
    />
  </div>
</template>

<style scoped>
.motor {
  position: relative;
  width: 100%;
  aspect-ratio: 12/7;
  filter: drop-shadow(0 15px 25px #0005);
}
canvas,
img {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
