<script setup lang="ts">
import { company } from '../content'
import Arrow from '../components/Arrow.vue'

const work = [
  ['需求调研', '和实际使用者一起梳理业务流程，确定数据来源、使用环境和验收标准。'],
  ['原型验证', '选取代表性的模型和数据搭建可交互原型，验证操作流程与技术可行性。'],
  ['开发集成', '分阶段完成三维场景、数据接口和业务功能开发，在目标设备上进行联调与测试。'],
  ['部署交付', '根据现场网络与权限要求部署系统，提供操作培训和维护文档，根据使用反馈迭代。'],
]
</script>

<template>
  <h1 class="sr-only">关于我们</h1>
  <div class="wrap">
    <section class="service-row block-section">
      <div class="logo-display"><img src="/logo.svg" alt="秩方科技" /></div>
      <div>
        <h2>立足南京，专注研发</h2>
        <p class="body-copy mt-6">
          {{
            company
          }}为交通管理部门、院校、园区运营单位和制造企业开发软件。团队由软件工程师、三维开发工程师和产品设计师组成。
        </p>
        <p class="body-copy mt-4">
          开发过程中，我们邀请一线使用者试用原型。从定位一次楼宇告警到复盘一段早高峰车流，每轮评审都用具体任务检验软件，并据此调整下一版。
        </p>
        <RouterLink to="/capabilities" class="more mt-7">了解核心能力 <Arrow /></RouterLink>
      </div>
    </section>
    <section id="process" class="block-section border-t border-white/10">
      <div class="section-heading">
        <h2>合作流程 <span>Process</span></h2>
      </div>
      <ol class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <li v-for="([title, desc], i) in work" :key="title">
          <span class="text-sky-400 font-mono text-sm">STEP 0{{ i + 1 }}</span>
          <h3 class="my-3">{{ title }}</h3>
          <p class="body-copy">{{ desc }}</p>
        </li>
      </ol>
    </section>
  </div>
</template>
