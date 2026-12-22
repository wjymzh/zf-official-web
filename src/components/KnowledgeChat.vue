<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from 'vue'
import Arrow from './Arrow.vue'

const library = [
  {
    topic: /E\s*0?7|温度|传感器/i,
    question: '控制器显示 E07，是什么原因？',
    answer:
      'E07 表示温度传感器通信异常。请先核对控制器型号，记录告警时间和设备编号，再导出对应时段的运行日志。',
    page: 24,
    title: '4.3　告警代码表',
    quote: 'E07　控制器与温度传感器的通信中断。核对型号后，记录告警时间、设备编号，并导出运行日志。',
  },
  {
    topic: /导出|日志|下载|记录/,
    question: '如何导出日志？',
    answer: '在控制器的「系统管理」中打开「运行日志」，选择告警前后各 10 分钟的记录，点击「导出 CSV」。',
    page: 31,
    title: '5.2　导出运行日志',
    quote: '系统管理 → 运行日志 → 时间范围 → 导出 CSV。故障分析建议保留异常发生前后各 10 分钟的记录。',
  },
  {
    topic: /工单|维修|报修|提交|联系|售后|后续/,
    question: '怎么提交工单？',
    answer: '进入「服务中心」新建维修工单，填写设备编号、告警代码和发生时间，附上日志后提交给维护人员。',
    page: 38,
    title: '6.1　维修申请',
    quote: '服务中心支持新建维修工单。设备编号、告警代码与时间为必填项，运行日志作为附件上传。',
  },
  {
    topic: /E\s*0?2|电压/i,
    question: 'E02 是什么故障？',
    answer: 'E02 表示电源电压超出允许范围。请记录告警时间，交由有资质的维护人员核查供电情况。',
    page: 24,
    title: '4.3　告警代码表',
    quote: 'E02　电源电压异常。记录告警，通知专业维护人员检查电源。',
  },
]

type Entry = (typeof library)[number]
type Turn = { question: string; answer: string; reference?: Entry; expanded?: boolean }
const messages = ref<Turn[]>([
  { question: library[0].question, answer: library[0].answer, reference: library[0] },
])
const suggestions = computed(() => {
  const last = messages.value.at(-1)?.reference
  const start = last ? library.findIndex((x) => x.question === last.question) + 1 : 0
  return [library[start % library.length], library[(start + 1) % library.length]]
})
const input = ref('')
const busy = ref(false)
const thread = ref<HTMLElement>()
const editor = ref<HTMLTextAreaElement>()
const copied = ref(-1)
let timer: number | undefined
let copyTimer: number | undefined
function scrollEnd() {
  nextTick(() => {
    if (thread.value) thread.value.scrollTop = thread.value.scrollHeight
  })
}
function submit(raw: string) {
  const question = raw.trim()
  if (!question || busy.value) return
  const last = messages.value.at(-1)?.reference
  const reference =
    library.find((e) => e.topic.test(question)) ??
    (/怎么办|如何处理|为什么|怎么解决|原因|详情/.test(question) ? last : undefined)
  const answer =
    reference?.answer ??
    '演示知识库暂时没有相关资料。可以试试询问 E07、E02 告警，或了解日志导出和报修流程。'
  input.value = ''
  messages.value.push({ question, answer: '' })
  const current = messages.value.at(-1)!
  busy.value = true
  scrollEnd()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  function type() {
    current.answer = answer.slice(0, reduced ? answer.length : current.answer.length + 2)
    if (current.answer.length === answer.length) {
      current.reference = reference
      busy.value = false
    } else timer = window.setTimeout(type, 35)
    scrollEnd()
  }
  timer = window.setTimeout(type, reduced ? 0 : 350)
}
function handleKey(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    submit(input.value)
  }
}
function reset() {
  clearTimeout(timer)
  copied.value = -1
  messages.value = []
  input.value = ''
  busy.value = false
  editor.value?.focus({ preventScroll: true })
}
function toggleSource(m: Turn, i: number) {
  m.expanded = !m.expanded
  if (i === messages.value.length - 1) scrollEnd()
}
async function copy(answer: string, i: number, event: MouseEvent) {
  const paragraph = (event.currentTarget as HTMLElement).closest('.response')!.querySelector('p')!
  try {
    await navigator.clipboard.writeText(answer)
    copied.value = i
    clearTimeout(copyTimer)
    copyTimer = window.setTimeout(() => (copied.value = -1), 1800)
  } catch {
    const range = document.createRange()
    range.selectNodeContents(paragraph)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
  }
}
onUnmounted(() => {
  clearTimeout(timer)
  clearTimeout(copyTimer)
})
</script>

<template>
  <section class="chat" aria-label="专业知识库问答演示">
    <div class="chat-head">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14" />
      </svg>
      <strong>秩方知识助手</strong>
      <span>本地演示</span>
      <button aria-label="新建对话" title="新建对话" @click="reset">
        <svg viewBox="0 0 24 24">
          <path
            d="M12 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6M20 3a2.12 2.12 0 0 0-3 0L9 11l-1 5 5-1 8-8a2.12 2.12 0 0 0-1-4Z"
          />
        </svg>
      </button>
    </div>
    <div ref="thread" class="thread" role="log" aria-label="对话记录">
      <div v-if="messages.length === 0" class="welcome">
        <img src="/icon.png" alt="" />
        <strong>有什么可以帮你？</strong>
        <p>试试查询控制器告警、日志或报修流程</p>
      </div>
      <div v-for="(m, i) in messages" :key="i" class="turn">
        <div class="question">{{ m.question }}</div>
        <div class="assistant">
          <img src="/icon.png" alt="秩方知识助手" />
          <div class="response">
            <p v-if="m.answer">{{ m.answer }}</p>
            <p v-else class="thinking">正在查阅维护手册…</p>
            <div v-if="m.answer && (!busy || i !== messages.length - 1)" class="actions">
              <button
                v-if="m.reference"
                class="citation"
                :aria-expanded="!!m.expanded"
                @click="toggleSource(m, i)"
              >
                <svg viewBox="0 0 24 24"><path d="M14 2H5v20h14V8l-5-6Zm0 0v6h5M8 12h8m-8 4h6" /></svg>
                控制器维护手册 · 第 {{ m.reference.page }} 页
                <svg :class="{ 'rotate-180': m.expanded }" viewBox="0 0 24 24">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <button
                class="copy"
                aria-label="复制回答"
                title="复制回答"
                @click="copy(m.answer, i, $event)"
              >
                <svg viewBox="0 0 24 24">
                  <path v-if="copied === i" d="m4 12 5 5L20 6" />
                  <path v-else d="M9 9h12v12H9zM5 15H3V3h12v2" />
                </svg>
              </button>
            </div>
            <blockquote v-if="m.expanded && m.reference">
              <strong>{{ m.reference.title }}</strong>
              <p>{{ m.reference.quote }}</p>
            </blockquote>
          </div>
        </div>
      </div>
    </div>
    <div class="composer">
      <div class="prompts">
        <button
          v-for="entry in suggestions"
          :key="entry.page + entry.question"
          :disabled="busy"
          @click="submit(entry.question)"
        >
          {{ entry.question }}
        </button>
      </div>
      <form @submit.prevent="submit(input)">
        <textarea
          ref="editor"
          v-model="input"
          rows="1"
          maxlength="500"
          aria-label="输入问题"
          placeholder="向知识库提问…"
          @keydown="handleKey"
        ></textarea>
        <button aria-label="发送消息" :disabled="busy || !input.trim()">
          <Arrow class="-rotate-90" />
        </button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.chat {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  background: #15181e;
  color: #f2f3f5;
  font-size: clamp(13px, 2.6cqw, 15px);
  --pad: clamp(14px, 4.1cqw, 26px);
}
.chat svg {
  width: 19px;
  height: 19px;
  stroke: currentColor;
  fill: none;
  stroke-width: 1.7;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.chat-head,
.actions,
.assistant,
.prompts,
form,
.citation {
  display: flex;
  align-items: center;
}
.chat-head {
  border-bottom: 1px solid #ffffff10;
  padding: 11px var(--pad);
  gap: 10px;
}
.chat-head strong {
  font-size: 14px;
  font-weight: 550;
}
.chat-head span {
  font-size: 11px;
  color: #96a5b7;
  padding-left: 10px;
  border-left: 1px solid #ffffff30;
}
.chat-head button,
.copy {
  color: #a8b1bf;
  display: grid;
  place-items: center;
  border-radius: 6px;
  height: 28px;
  width: 28px;
}
.chat-head button {
  margin-left: auto;
}
.thread {
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #4a5361 transparent;
  padding: 20px var(--pad) 12px;
  overflow-wrap: anywhere;
  line-height: 1.72;
}
.turn + .turn {
  margin-top: 24px;
}
.question {
  background: #2c323d;
  border-radius: 16px 16px 4px 16px;
  margin-left: auto;
  width: fit-content;
  max-width: 90%;
  padding: 9px 15px;
  white-space: pre-wrap;
}
.assistant {
  margin-top: 22px;
  align-items: flex-start;
  gap: 12px;
}
.assistant img,
.welcome img {
  width: 29px;
  height: 29px;
  border-radius: 9px;
}
.response {
  min-width: 0;
  flex: 1;
  padding-top: 2px;
  color: #e1e5eb;
}
.actions {
  margin-top: 10px;
  flex-wrap: wrap;
  gap: 8px;
}
.citation {
  border-radius: 6px;
  color: #a6c9ff;
  background: #283348;
  padding: 4px 7px;
  gap: 5px;
  font-size: 12px;
}
.citation svg {
  height: 14px;
  width: 14px;
}
.copy svg {
  width: 16px;
  height: 16px;
}
blockquote {
  margin-top: 12px;
  font-size: 13px;
  padding: 8px 12px;
  border-left: 2px solid #7799bf;
  color: #b5c6db;
  background: #ffffff05;
}
blockquote strong {
  font-weight: 500;
  color: #e6efff;
}
.composer {
  padding: 8px var(--pad) 18px;
}
.prompts {
  gap: 7px;
  margin-bottom: 11px;
  flex-wrap: wrap;
}
.prompts button {
  font-size: 12px;
  line-height: 1.5;
  padding: 5px 10px;
  border: 1px solid #ffffff24;
  color: #bac6d6;
  border-radius: 20px;
}
.chat button:hover:not(:disabled) {
  color: white;
  background: #374353;
}
form {
  gap: 10px;
  border: 1px solid #ffffff25;
  border-radius: 17px;
  background: #232730;
  padding: 10px 11px 10px 16px;
}
form:focus-within {
  border-color: #87b9f8;
}
textarea {
  flex: 1;
  outline: none;
  min-width: 0;
  resize: none;
  line-height: 1.5;
  field-sizing: content;
  max-height: 76px;
  color: white;
}
form button {
  display: grid;
  place-items: center;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  background: #468df7;
}
form button:disabled {
  color: #c0c8d4;
  background: #414955;
  cursor: default;
}
.welcome {
  display: grid;
  justify-items: center;
  text-align: center;
  align-content: center;
  height: 100%;
  gap: 8px;
}
.welcome strong {
  font-size: 18px;
}
.welcome p,
.thinking {
  color: #a3b0c0;
}
@container (max-width:400px) {
  .chat-head {
    gap: 7px;
  }
  .assistant {
    gap: 8px;
    margin-top: 16px;
  }
  .assistant img {
    width: 23px;
    height: 23px;
  }
  .citation {
    font-size: 11px;
    padding: 4px;
    gap: 3px;
  }
  .actions {
    gap: 3px;
  }
  .thread {
    padding-top: 16px;
  }
  .composer {
    padding-bottom: 12px;
  }
}
</style>
