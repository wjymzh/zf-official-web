<script setup lang="ts">
import Arrow from '../components/Arrow.vue'
import Scene from '../components/Scene.vue'
import ServiceIcon from '../components/ServiceIcon.vue'

const offerings = [
  {
    icon: 'prototype',
    title: '技术验证',
    text: '用样本数据搭建交互原型，验证关键功能、运行速度和设备兼容性，再决定投入范围。',
  },
  {
    icon: 'integration',
    title: '现有系统扩展',
    text: '保留已有账号、权限和操作习惯，通过接口或嵌入式组件，为现有业务平台补充新功能。',
  },
  {
    icon: 'custom',
    title: '软件定制开发',
    text: '围绕岗位分工和业务规则，设计独立应用，配套开发管理后台、数据接口与运维工具。',
  },
]

const questions = [
  [
    '前期评估需要准备哪些资料？',
    '先说明谁会使用软件、现在怎样完成工作、最希望改善哪一步。一份脱敏后的表格、一段操作录像或几页样例图纸，就能帮助双方确定首期范围。',
  ],
  [
    '项目周期和费用如何估算？',
    '估算主要看功能范围、数据整理量、外部系统接口数量和运行终端。可以先划分必需功能与后续版本，分别评估开发、联调和部署的工作量。',
  ],
  [
    '业务数据能否留在本地内网？',
    '可以按内网环境设计部署方案。需要先确认服务器配置、网络隔离要求、软件授权，以及哪些服务必须离线运行。',
  ],
  [
    '上线后如何维护和扩展？',
    '交付前约定版本更新、故障响应和日常巡检的分工。由使用单位自行运维时，可以配套部署文档、接口说明和管理员培训。',
  ],
]
</script>

<template>
  <section class="hero">
    <Scene />
    <div class="shade"></div>
    <div class="wrap hero-inner">
      <div class="hero-text">
        <div class="eyebrow">Zhifang Technology</div>
        <h1>秩方科技</h1>
        <p>
          面向智慧交通、智慧校园、园区运营与工业制造，<br />提供数字孪生、三维可视化与大模型应用开发服务。
        </p>
        <div class="flex items-center gap-8 mt-10 max-sm:mt-7 max-sm:gap-6">
          <RouterLink class="btn primary" to="/solutions">体验解决方案 <Arrow /></RouterLink>
          <RouterLink class="intro-link" to="/capabilities"
            >了解核心能力 <Arrow class="-rotate-45 size-4"
          /></RouterLink>
        </div>
      </div>
    </div>
  </section>
  <section class="wrap block-section offerings">
    <div class="section-heading">
      <h2>服务方式</h2>
      <RouterLink to="/about#process" class="more">合作流程 <Arrow /></RouterLink>
    </div>
    <div class="grid md:grid-cols-3">
      <div v-for="item in offerings" :key="item.icon" class="offering">
        <div class="flex items-center gap-4">
          <ServiceIcon :id="item.icon" class="size-11" />
          <h3>{{ item.title }}</h3>
        </div>
        <p class="body-copy mt-4">{{ item.text }}</p>
      </div>
    </div>
  </section>
  <section class="wrap block-section grid gap-6 md:grid-cols-[1fr_2fr]">
    <h2>常见问题</h2>
    <div>
      <details v-for="([title, answer], i) in questions" :key="title" :open="i === 0" name="faq">
        <summary>{{ title }}</summary>
        <p class="body-copy pb-6 pr-6">{{ answer }}</p>
      </details>
    </div>
  </section>
</template>

<style scoped>
.hero h1 {
  font-size: clamp(62px, 5.8vw, 96px);
  letter-spacing: 0.045em;
}
.offerings {
  border-bottom: 1px solid var(--edge);
}
.offering {
  padding-inline: clamp(24px, 3.8vw, 60px);
  border-left: 1px solid var(--edge);
}
.offering:first-child {
  padding-left: 0;
  border: none;
}
.offering:last-child {
  padding-right: 0;
}
details {
  border-bottom: 1px solid var(--edge);
}
summary {
  cursor: pointer;
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: clamp(16px, 1.3vw, 21px);
  padding: 22px 0;
  gap: 16px;
}
summary::-webkit-details-marker {
  display: none;
}
summary:after {
  content: '+';
  font: 25px/1 monospace;
  color: #8bb5e2;
}
details[open] summary:after {
  content: '−';
}
summary:hover {
  color: var(--accent);
}
details:first-child summary {
  padding-top: 6px;
}
@media (max-width: 767px) {
  .hero h1 {
    font-size: clamp(41px, 12vw, 58px);
  }
  .hero-text p {
    font-size: clamp(12px, 3.5vw, 15px);
  }
  .offering {
    padding: 22px 0;
    border-left: none;
    border-top: 1px solid var(--edge);
  }
  .offering:first-child {
    padding-top: 0;
  }
  .offering:last-child {
    padding-bottom: 0;
  }
  .offering p {
    margin-top: 9px;
  }
  .offering svg {
    width: 36px;
    height: 36px;
  }
}
</style>
