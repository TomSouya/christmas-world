# Christmas World — 阶段 2 工程骨架（已落地，可构建）

**日期：** 2026-12-10（Meshy 模型等待期间先行推进，不依赖新模型）
**状态：** `npm run build` 通过；构建产物 `builds/web/` 经本地 HTTP 实测全部 200。
**未验证：** 浏览器实拍画面（本机无 headless Chrome；需用户或交付时在浏览器打开核验）。

## 建了什么

- `index.html` — 入口 + HUD（加载状态、操作提示、占位说明）
- `src/main.js` — 渲染器（阴影/ACES）、冷蓝夜景 + 月光、第三人称跟随相机（拖动环绕/滚轮缩放）、WASD 移动 souya、院子范围钳制、可儿在树旁待机朝向圣诞树
- `src/core/loader.js` — GLB 加载器（Draco 解码 + 3 次重试，沿用小镇“一次失败不等于没救”的教训）+ `normaliseHeight()`（按目标身高归一化模型，换角不用重调世界）
- `src/environment/world.js` — 真人比例世界壳：雪地、街道、8×6 m 房屋外壳（门洞 1.0×2.1 m 真实贯通、层高 2.8 m、暖光从门洞溢出）、路灯、1200 粒降雪
- `src/character/characters.js` — 占位角色 + 圣诞树加载：Q 版 GLB 归一化到 1.15 m；加载失败时用程序化胶囊/锥形树兜底，场景永不空白
- `public/assets/` — 运行时资产：Q 版占位 GLB（chr_souya_q 2.5 MB、chr_ker_q 2.2 MB，小镇优化版原样复制）、Meshy 圣诞树网页版（2.2 MB）、Draco 解码器

## 换角路径（Meshy GLB 一到）

把新 GLB 放进 `public/assets/characters/`（建议名 `chr_souya_real.glb` / `chr_ker_real.glb`），
在 `src/main.js` 里把 URL 和目标身高改成 1.85 / 1.72 m 即可；`normaliseHeight` 会自动归一化。
抽绳摆动、可儿裙摆摆动按 2026-12-10 定案属于阶段 3 动画系统，骨架里已预留位置（角色模块内单独部件）。

## 待用户验收（阶段 2 收尾）

1. 在浏览器打开构建产物走一圈：WASD 移动、视角环绕、雪和灯光观感。
2. Meshy 抉择仍待定（见主聊天 2026-12-10 07:22 的消息）：A 重新云端登录生成，或 B 用户自己生成发 GLB。
