<script setup lang="ts">
import type { Layer } from '../scenes/utilities'
import { onMounted, onUnmounted, ref, watch, computed } from 'vue'
import SceneMeter from './SceneMeter.vue'
import Arrow from './Arrow.vue'

const props = defineProps<{ layer: Layer }>()
const panel = ref(2)
const pv = [18.7, 19.2, 8.4, 18.9]
const readings = computed(() => {
  if (props.layer === 'water')
    return [
      ['主管流量', '126.4 m³/h'],
      ['供水压力', '0.35 MPa'],
      ['阀门状态', '8 / 8 开启'],
    ]
  if (props.layer === 'power')
    return [
      ['市电输入', '412 kW'],
      ['光伏并网', '65.2 kW'],
      ['总负荷', '477.2 kW'],
    ]
  return [
    ['阵列 0' + (panel.value + 1), panel.value === 2 ? '出力偏低' : '运行正常'],
    ['当前功率', pv[panel.value] + ' kW'],
    ['总功率', '65.2 kW'],
  ]
})
const fallbackSource = computed(() =>
  props.layer === 'building'
    ? selected.value
    : props.layer === 'solar'
      ? 'solar-' + panel.value
      : props.layer,
)
const incidents = [
  { name: '研发楼 A', floor: '3F', event: '空调机组温度异常', value: '32.6 °C', device: 'AHU-03' },
  { name: '办公楼 B', floor: '2F', event: '水表流量异常', value: '6.8 m³/h', device: 'WM-02' },
  { name: '生产楼 C', floor: '1F', event: '电机振动预警', value: '8.4 mm/s', device: 'M-01' },
]
const selected = ref(0)
const focused = ref(false)
const ready = ref(false)
const map = ref<HTMLCanvasElement>()
const pins = ref<HTMLButtonElement[]>([])
const fallback = ref(false)
let campus: ReturnType<typeof import('../scenes/campus').mountCampus> | undefined
let observer: IntersectionObserver

onMounted(() => {
  observer = new IntersectionObserver(
    async ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      try {
        const { mountCampus } = await import('../scenes/campus')
        if (map.value) {
          campus = mountCampus(map.value, pins.value, selected.value)
          campus.select(selected.value, false, props.layer, panel.value)
          ready.value = true
        }
      } catch {
        fallback.value = true
      }
    },
    { rootMargin: '200px' },
  )
  observer.observe(map.value!)
})
onUnmounted(() => {
  observer.disconnect()
  campus?.dispose()
})

watch([() => props.layer, panel], () => {
  focused.value = false
  campus?.select(selected.value, false, props.layer, panel.value)
})
let dragX: number | undefined
function startDrag(event: PointerEvent) {
  if (!focused.value || !event.isPrimary) return
  map.value?.setPointerCapture(event.pointerId)
  dragX = event.clientX
}
function drag(event: PointerEvent) {
  if (dragX === undefined || !event.isPrimary) return
  campus?.turn((dragX - event.clientX) * 0.006)
  dragX = event.clientX
}
function select(i: number, focus = focused.value) {
  focused.value = focus
  selected.value = i
  campus?.select(i, focus)
}
</script>

<template>
  <div class="campus" :class="{ fallback, infrastructure: layer !== 'building' }">
    <img
      v-if="fallback"
      :src="'/images/campus-' + fallbackSource + '.webp'"
      :style="{
        objectPosition: layer === 'building' ? ['50%', '6%', '94%'][selected] + ' center' : 'center',
      }"
      :alt="layer === 'building' ? incidents[selected].name + '告警区域' : '园区能源监测'"
    />
    <canvas
      v-else
      ref="map"
      :class="{ rotatable: focused }"
      aria-label="园区三维定位地图"
      :tabindex="focused ? 0 : -1"
      @pointerdown="startDrag"
      @pointermove="drag"
      @lostpointercapture="dragX = undefined"
      @keydown.left.prevent="campus?.turn(-0.16)"
      @keydown.right.prevent="campus?.turn(0.16)"
    ></canvas>
    <template v-if="layer === 'building'">
      <div class="map-header"><span>园区监控</span>{{ focused ? '左右拖动旋转' : '定位演示' }}</div>
      <button
        v-if="ready"
        class="focus-control"
        :aria-pressed="focused"
        @click="select(selected, !focused)"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
        >
          <path d="M2 8V2H8M12 2H18V8M18 12V18H12M8 18H2V12M6 10H14" />
          <path v-if="!focused" d="M10 6V14" />
        </svg>
        {{ focused ? '园区全景' : '查看楼层' }}
      </button>
    </template>
    <div class="pin-layer" v-show="layer === 'building' && (ready || fallback)">
      <button
        v-for="(item, i) in incidents"
        :key="item.name"
        ref="pins"
        class="location"
        v-show="!focused || selected === i"
        :aria-label="'定位' + item.name"
        :aria-pressed="i === selected"
        @click="select(i, selected === i && !fallback && !focused)"
      >
        <span v-if="selected === i">{{ item.name }} · {{ item.floor }}</span>
        <span v-else>{{ item.name.slice(-1) }}</span>
      </button>
    </div>
    <div class="incident" v-if="layer === 'building'">
      <div aria-live="polite">
        <strong>{{ incidents[selected].event }}</strong>
        <p>{{ incidents[selected].device }}　{{ incidents[selected].value }}</p>
      </div>
      <button @click="select((selected + 1) % incidents.length)">
        下一条告警 <Arrow class="size-4" />
      </button>
    </div>
    <template v-else>
      <div class="legend">
        <template v-if="layer === 'water'"
          ><i style="background: #0acbff"></i>供水主管<i style="background: #10eaca"></i
          >景观补水</template
        >
        <template v-else-if="layer === 'power'"
          ><i style="background: #ffb429"></i>市电回路<i style="background: #5cffba"></i
          >光伏并网</template
        >
        <template v-else
          ><i style="background: #27efbf"></i>正常<i style="background: #ffaf37"></i>出力偏低</template
        >
      </div>
      <SceneMeter :readings="readings">
        <div v-if="layer === 'solar'" class="arrays">
          <button v-for="(_, i) in pv" :key="i" :aria-pressed="panel === i" @click="panel = i">
            阵列 0{{ i + 1 }}
          </button>
        </div>
      </SceneMeter>
    </template>
  </div>
</template>

<style scoped>
.campus {
  position: absolute;
  inset: 0;
  background: #172839;
}
canvas,
img,
.pin-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
@container (max-width:510px) {
  .infrastructure img {
    object-fit: contain;
    object-position: center 37% !important;
  }
}
.campus:after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(#071224b0, transparent 26%, transparent 66%, #03101ea6);
  pointer-events: none;
}
.map-header,
.incident,
.pin-layer {
  position: absolute;
  z-index: 1;
}
.map-header {
  left: 4%;
  top: 5%;
  font-size: 12px;
  color: #f2f6ffc9;
  text-shadow: 0 1px 5px #000;
}
.map-header span {
  padding-right: 12px;
  margin-right: 12px;
  color: white;
  border-right: 1px solid #ffffff5c;
  font-size: 14px;
  font-weight: 550;
}
.incident {
  bottom: 4%;
  left: 3%;
  right: 3%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border-radius: 8px;
  background: #061323ed;
  border: 1px solid #ffffff2b;
  backdrop-filter: blur(8px);
}
.incident strong {
  font-size: 14px;
  font-weight: 500;
}
.incident strong:before {
  content: '';
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ff9a49;
  margin: 0 9px 2px 0;
}
.incident p {
  font:
    12px/1.45 ui-monospace,
    monospace;
  color: #b2c6df;
  margin-top: 3px;
}
.incident button {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  padding: 8px 0 8px 8px;
  color: #9ed5ff;
}
.incident button:hover {
  color: white;
}
.location {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 600;
}
.location span {
  border-radius: 50%;
  display: grid;
  align-items: center;
  width: 25px;
  height: 25px;
  background: #0a243ced;
  border: 1px solid #a5dfff;
  box-shadow: 0 2px 8px #00102377;
}
.location:hover span {
  background: #1358a3;
}
.location[aria-pressed='true'] {
  z-index: 2;
}
.location[aria-pressed='true']:after {
  content: '';
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #ff881e;
  border: 2px solid white;
  box-shadow:
    0 0 0 5px #ff982c60,
    0 0 0 10px #ff982c38;
}
.location[aria-pressed='true'] span {
  position: absolute;
  bottom: calc(50% + 35px);
  width: max-content;
  padding: 8px 14px;
  white-space: nowrap;
  line-height: 1.45;
  height: auto;
  background: #261b12ec;
  color: #fff3dc;
  border: 1px solid #ffb16d;
  border-radius: 5px;
}
.location[aria-pressed='true'] span:after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  height: 30px;
  width: 1px;
  background: #fff2c4;
}
.fallback .location {
  position: static;
  transform: none;
}
.fallback .pin-layer {
  width: auto;
  height: auto;
  display: flex;
  top: 4%;
  right: 4%;
  left: auto;
  bottom: auto;
}
.fallback .location[aria-pressed='true'] {
  width: auto;
}
.fallback .location[aria-pressed='true'] span {
  position: static;
}
.fallback .location[aria-pressed='true']:after,
.fallback .location[aria-pressed='true'] span:after {
  display: none;
}
@container (max-width:440px) {
  .fallback .map-header {
    display: none;
  }
  .incident {
    padding: 7px 10px;
  }
  .incident strong,
  .incident button,
  .incident p {
    font-size: 12px;
  }
  .map-header {
    font-size: 10px;
  }
  .map-header span {
    font-size: 12px;
  }
  .location[aria-pressed='true'] span {
    font-size: 11px;
    padding: 7px 12px;
  }
}
.focus-control {
  position: absolute;
  z-index: 3;
  right: 3%;
  top: 4%;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  background: #071729ce;
  color: #e3f2ff;
  font-size: 12px;
  border: 1px solid #9ac3e860;
  border-radius: 5px;
}
.focus-control:hover {
  background: #21466e;
}
.pin-layer {
  pointer-events: none;
}
.pin-layer .location {
  transition: none;
  pointer-events: auto;
}
.rotatable {
  cursor: grab;
  touch-action: pan-y;
}
.rotatable:active {
  cursor: grabbing;
}
.legend {
  position: absolute;
  z-index: 1;
  background: #061323e8;
  border: 1px solid #b5d5fe38;
  border-radius: 8px;
  font-size: 12px;
}
.legend {
  top: 4%;
  left: 3%;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 13px;
}
.legend i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.legend i + i,
.legend i:nth-of-type(2) {
  margin-left: 10px;
}
.arrays {
  display: flex;
  text-align: center;
}
.arrays button {
  flex: 1;
}
.arrays {
  padding: 0 8px 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid #ffffff21;
  gap: 4px;
}
.arrays button {
  color: #becfe4;
  padding: 4px 0;
  border-radius: 4px;
}
.arrays button[aria-pressed='true'],
.arrays button:hover {
  color: #fff;
  background: #2161b6;
}
</style>
