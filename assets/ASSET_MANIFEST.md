# 资产清单（按 02 资产规范 §8.2 模板登记）

| 资产 ID | 名称 | 类别 | 来源 | 参考图 | 格式 | 面数 | 贴图 | 尺寸/比例 | 动画 | 优化状态 | 验收状态 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| chr_souya_q | souya（Q 版，占位） | characters | Meshy（用户生成） | Q 版三视图 | GLB | — | — | Q 版大头比例，骨架内归一化到 1.15 m | 无骨骼；节点拆分走路/坐下 | 网页版 2.5 MB，运行时副本 `public/assets/characters/chr_souya_q.glb` | 已在小镇验收；本项目仅占位，阶段 2 骨架已加载 |
| chr_ker_q | 可儿（Q 版，占位） | characters | Meshy（用户生成） | Q 版三视图（去底座版） | GLB | — | — | Q 版大头比例，骨架内归一化到 1.15 m | 同上 | 网页版 2.2 MB，运行时副本 `public/assets/characters/chr_ker_q.glb` | 同上 |
| chr_souya_real | souya | characters | **形象图已定版（2026-12-10）**→ 待 Meshy | 定版写实图（souya v2）+ 真实照片 + 新衣照片 | GLB（待） | — | — | 身高设定 185 cm / 23 岁；模型比例以定版图为准 | 目标：可绑骨骼；抽绳需可摆动（动态基础项） | **定版图（半写实风格化 3D）**：`imagine_media/media-generation-souya-final-single-*.webp`、`...-souya-final-three-views-*.webp`（黑春夏薄款棒球夹克，字母 HGDE NUSHI 黑字白边、奶白连帽、白 T、灰运动裤、白鞋；无底座）。写实版 v2 留作身份参考 | 定版 |
| chr_ker_real | 可儿 | characters | **形象图已定版（2026-12-10）**→ 待 Meshy | 定版写实图（ker v3）+ 真实照片 7 张 | GLB（待） | — | — | 身高设定 172 cm / 21 岁；模型比例以定版图为准 | 目标：可绑骨骼；裙摆需可摆动（动态基础项） | **定版图（半写实风格化 3D）**：`imagine_media/media-generation-ker-final-single-*.webp`、`...-ker-final-three-views-*.webp`（原造型不变；肤色白皙、淡妆、唇形按本人；背面无纽扣；无底座）。写实版 v3 留作身份参考 | 定版 |
| env_tree_meshy | 圣诞树（小镇中央同款） | environment | Meshy（用户生成） | 圣诞树照片 | GLB | ≈314k（网页版） | WebP ≤1024 | 高约 9 m（小镇缩放）；骨架内同样缩放到 9 m | 无 | 原模 171 MB → 网页版 2.23 MB，运行时副本 `public/assets/environment/christmas-tree-web.glb` | 已在小镇验收；阶段 2 骨架已加载 |
| furn_sofa_01 | 客厅沙发（FUR-001，P0） | furniture | 参考图已出（2026-12-11）→ 待 Meshy | `assets/furniture/furn_sofa_01_ref.png` | GLB（待） | — | — | 三人位，目标宽约 2.1 m、座高约 0.45 m | — | 深红布艺、卷边扶手、两只奶白抱枕、木腿；纯背景无底座 | 待生成 |
| furn_coffee_table_01 | 茶几（FUR-002，P0） | furniture | 参考图已出（2026-12-11）→ 待 Meshy | `assets/furniture/furn_coffee_table_01_ref.png` | GLB（待） | — | — | 目标约 1.2×0.6 m、高 0.45 m | — | 暖橡木、圆角桌面、下层搁板、桌面空置 | 待生成 |
| furn_fireplace_01 | 壁炉（FUR-003，P0） | furniture | 参考图已出（2026-12-11）→ 待 Meshy | `assets/furniture/furn_fireplace_01_ref.png` | GLB（待） | — | — | 目标宽约 1.5 m、高约 1.3 m | 火焰特效独立（代码粒子） | 河石砌体、深色木壁炉台（台面空置）、拱形炉膛+柴火、无火焰 | 待生成 |
| env_lamppost_01 | 路灯（ENV-004，P1） | environment | 参考图已出（2026-12-11）→ 待 Meshy | `assets/environment/env_lamppost_01_ref.png` | GLB（待） | — | — | 目标高约 3.2 m | 发光独立（代码光源） | 复古黑铸铁、暖琥珀灯罩、灯帽积雪 | 待生成 |
| env_pine_01 | 松树（ENV-003，P1） | environment | 参考图已出（2026-12-11）→ 待 Meshy | `assets/environment/env_pine_01_ref.png` | GLB（待） | — | — | 目标高 4–6 m，可缩放复用变体 | — | 深绿分层枝叶、积雪、无装饰 | 待生成 |
| decor_snowman_01 | 雪人（DEC-005，P2） | decorations | 参考图已出（2026-12-11）→ 待 Meshy | `assets/decorations/decor_snowman_01_ref.png` | GLB（待） | — | — | 目标高约 1.4 m | — | 三段雪球、胡萝卜鼻、煤块眼扣、树枝手臂、深红围巾 | 待生成 |
| decor_wreath_01 | 花环（DEC-003，P1） | decorations | 参考图已出（2026-12-11）→ 待 Meshy | `assets/decorations/decor_wreath_01_ref.png` | GLB（待） | — | — | 目标直径约 0.6 m，挂前门 | — | 松枝、冬青红果、松果、底部红蝴蝶结 | 待生成 |
| bldg_house_concept | 房屋设计概念图（BLD-001~006） | buildings | 概念图已出（2026-12-11），待用户定版 | `assets/buildings/bldg_house_exterior_front_concept.png`、`bldg_house_exterior_side_concept.png`、`bldg_house_interior_living_concept.png`、`bldg_house_interior_kitchen_concept.png` | 代码建模（结构件） | — | — | 单层小屋：客厅 5×4.5、厨房 4×3.5、玄关走廊，层高 2.8 m | 门可开合（独立枢轴） | 奶油色横墙板、深色瓦屋顶积雪、砖烟囱、白柱门廊+栏杆、深红前门挂花环、深绿百叶窗、暖光窗、门廊灯串；室内木梁、河石壁炉墙、红沙发、奶油橱柜 | 待定版 |
| env_mailbox_01 | 邮箱（ENV-005，P2） | environment | 参考图已出（2026-12-11）→ 待 Meshy | `assets/environment/env_mailbox_01_ref.png` | GLB（待） | — | — | 目标高约 1.1 m | — | 深绿路边邮箱、红旗竖起、顶部积雪、木柱挂小花环、无文字 | 待生成 |
| furn_dining_set_01 | 餐桌椅（FUR-004，P1） | furniture | 参考图已出（2026-12-11）→ 待 Meshy | `assets/furniture/furn_dining_set_01_ref.png` | GLB（待） | — | — | 圆桌直径约 1.0 m，配两把椅子 | — | 暖橡木圆桌（独柱脚）、桌面空置、奶白坐垫木椅 | 待生成 |
| furn_kitchen_cabinets_01 | 厨房橱柜（FUR-005，P1） | furniture | 参考图已出（2026-12-11）→ 待 Meshy | `assets/furniture/furn_kitchen_cabinets_01_ref.png` | GLB（待） | — | — | 目标长约 2.4 m、高 0.9 m | — | 奶白 shaker 柜门、黄铜圆钮、木台面、农舍水槽+黄铜龙头、台面空置 | 待生成 |
| prop_hot_chocolate_01 | 热巧克力杯（PROP-001，P1） | props | 参考图已出（2026-12-11）→ 待 Meshy | `assets/props/prop_hot_chocolate_01_ref.png` | GLB（待） | — | — | 杯高约 0.12 m | — | 深红陶瓷杯碟、奶油顶+小棉花糖（蒸汽为图面效果，模型清理时留意） | 待生成 |
