<script setup lang="ts">
defineProps<{ readings: string[][] }>()
</script>
<template>
  <div class="meter">
    <slot />
    <dl aria-live="polite">
      <div v-for="[name, reading] in readings" :key="name">
        <dt>{{ name }}</dt>
        <dd>{{ reading }}</dd>
      </div>
    </dl>
  </div>
</template>
<style scoped>
.meter {
  position: absolute;
  z-index: 1;
  background: #061323ed;
  border: 1px solid #b5d5fe38;
  border-radius: 8px;
  font-size: 12px;
  bottom: 4%;
  left: 3%;
  right: 3%;
  padding: 12px 0;
  backdrop-filter: blur(8px);
}
.meter dl {
  display: flex;
  text-align: center;
}
.meter dl div {
  flex: 1;
}
.meter dl div + div {
  border-left: 1px solid #ffffff26;
}
.meter dt {
  color: #95aec6;
  margin-bottom: 5px;
}
.meter dd {
  font-size: clamp(12px, 2.45cqw, 17px);
  font-variant-numeric: tabular-nums;
}
@container (max-width:365px) {
  .meter {
    font-size: 11px;
  }
  .meter dd {
    font-size: 11px;
  }
}
</style>
