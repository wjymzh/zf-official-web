# 秩方科技官网

Vue 3、TypeScript、Vue Router、Tailwind CSS 4 和 Vite 8。建议使用 Node.js 22.12+ 或 24 LTS。

## 本地开发

```sh
npm ci
npm run dev
```

`npm run build` 先做类型检查，再将静态站点写入 `dist/`。使用 `npm run preview` 检查构建产物。

## 页面与维护

- `src/content.ts` 维护公司名、导航、业务文案和解决方案。
- 首页介绍公司定位、服务方式与常见问题，核心能力页说明技术细节，解决方案页提供业务演示和实施路径，关于我们页介绍团队与合作流程。
- `src/components/Scene.vue` 负责首页数字城市和 SVG 光轨，`CapabilityArt.vue` 绘制核心能力页的技术插图。系统开启减少动态效果后会停用连续动画。
- `src/components/ProjectPreview.vue` 按场景展示园区管理、智慧交通、智慧校园、工业制造和知识管理。场景、读数、手册和问答均为演示内容，未接入实际业务系统。
- `src/scenes/` 按需加载 Three.js 模型。园区支持告警定位、楼层旋转、给水管网、供电回路和光伏阵列监测。交通场景可切换平峰与早晚高峰，校园可按场馆查看使用情况。工业制造默认显示机器人装配线，支持暂停、变速和切换至电机拆解。
- 启用减少动态效果后，可通过「下一步」查看生产工序。WebGL 2 不可用时，改用 `public/images/` 下的静态渲染图，更改场景模型时需同步更新对应的 WebP 文件。
- `src/components/KnowledgeChat.vue` 在本地匹配示例手册内容，不调用外部模型服务。离开演示后对话记录即清空。

## 静态部署

将 `dist/` 内文件部署至网站根路径。Vue Router 使用 History 模式，服务器需将未命中静态文件的前端路由回退至 `/index.html`。例如在 Nginx 的站点配置内使用以下规则。

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

正式发布前，请核对业务介绍与交付范围，并根据实际备案情况补充页脚信息。
