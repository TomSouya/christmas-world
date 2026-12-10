# Christmas World（项目工程）

把圣诞夜小镇升级为可探索、可控制角色、可观看故事动画的 3D 圣诞世界。
设计文档（总方案 V0.1 / Pipeline V1.0 / 01 视觉风格 / 02 资产规范 / 03 空间设计）与阶段 1 审计在 `~/workspace/christmas-world/`，本目录是按文档第八章结构建立的**代码工程**，不是单页 HTML。

## 已确认的工程决策（2026-12-10）

1. **引擎：Three.js**（不用 PlayCanvas）。理由：PlayCanvas 分编辑器版（工程在其云端、靠鼠标拖拽搭建，无法可靠自动化）和引擎库版（纯代码，可本地用，但相对 Three.js 无能力增益，且现有小镇的碰撞/骨骼/加载经验全在 Three.js）。用户已同意：PlayCanvas 走不通就用 Three.js。
2. **角色比例：真人比例**。souya 185 cm / 23 岁，可儿 172 cm / 21 岁。新角色形象（真人画风、单图+三视图、无底座无杂物）生成后经 Meshy 出 3D 模型，再进 `assets/characters/`。在此之前，现有 Q 版 GLB 只作占位与管线验证。
3. **空间尺寸按真人比例执行** 03 文档原表（门洞 0.9–1.1 m、层高 2.7–3.0 m 等），不再按 Q 版反推。
4. **构建方式**：Vite + Three.js，`npm run build` 产物放 `builds/`；开发期可直接预览。

## 目录

- `docs/` — 工程内文档（架构说明、决策记录、验收记录）
- `assets/` — 3D 资产与素材，按 characters / buildings / furniture / decorations / environment / animations / textures / audio 分类；每个资产在 `assets/ASSET_MANIFEST.md` 登记（ID、来源、面数、贴图、尺寸、优化与验收状态，按 02 文档模板）
- `src/` — 源码模块：core（引擎/加载/主循环）、character（控制与状态机）、camera、interaction（交互框架）、animation、story（剧情事件系统）、environment（天气/灯光/音效）、ui
- `builds/` — 构建产物

## 阶段（按 Muse 执行路线图，每阶段验收后进入下一阶段）

1. ✅ 项目理解与工程审计（`~/workspace/christmas-world/STAGE1_AUDIT_AND_PLAN.md`）
2. ✅ 工程初始化（本目录）：结构、依赖、基础场景、资产加载机制、坐标/比例验证 —— 2026-12-10 已落地可构建骨架，见 `docs/STAGE2_SKELETON.md`（`npm run build` 通过，产物在 `builds/web/`；浏览器实拍画面待验收）。
3. 角色系统：导入 GLB、第三人称控制与摄像机、动画状态机、碰撞验证
4. 住宅世界：房屋主体、室内外空间、家具装饰、碰撞与通行、灯光降雪
5. 交互和剧情：开关门、拾礼物、坐下起身、对话、剧情动画
6. 测试与交付：浏览器实测、自动化测试、性能优化、V1.0 工程
