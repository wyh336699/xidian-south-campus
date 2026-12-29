# 西电南校区 · 秋日写实版 V3.0

西安电子科技大学长安校区的非官方室外漫游。按 2026 年公开资料更新，包含 **72 个站位、11 站近年地标导览、可旋转的三维总图、步行引导和 36 个航拍机位**。

![银杏大道](views/13.webp)

## 秋日校园

进入后点右上角的 **?** 或按 **/**，在漫游指南中选「雨后银杏」。从银杏大道的水洼向远处望，走近树下，再抬头看看逆光的枝叶。按 **Y** 收起积水，按 **T** 切换时段。晴昼、日落、蓝调都能分别配合干燥和雨后两种地面。

- 「高画质」适合支持浮点渲染的独立显卡。包含近景分枝和针叶、草簇及落叶、近远两级动态日影、环境遮蔽、泛光、玻璃环境反射、湖面和湿路面的平面倒影。转动视角时这些效果随镜头变化。
- 「流畅」降低树木细节、反射和后期处理开销。触屏或小窗口默认使用此模式。缺少所需浮点渲染能力的设备会自动选用流畅模式。若切换画质，页面会重新加载并定位到附近地标，保留当前时段和路面。
- 从漫游指南可直接到银杏大道、23 号公寓、湖畔夕照、雨后银杏、雨后教学楼、图书馆夜景。支持在网页地址后添加 `?spot=13&time=sunset&wet=1` 或 `?spot=21&time=blue&wet=1`。在低配置设备上可用 `?quality=lite` 直接进入流畅模式。

| 礼仪广场 | 湖畔步道 | 长安校区图书馆 |
| --- | --- | --- |
| ![礼仪广场](views/0.webp) | ![湖畔](views/49.webp) | ![图书馆](views/2.webp) |

## 从这里开始

完整解压后，用支持 WebGL 2 的 Chrome 或 Edge 打开 [index.html](index.html)。步行、飞行、地图、路线与场景图册均可离线使用。直接浏览无需启动服务器或安装开发工具。建议开启浏览器硬件加速。

- 按 **O** 打开三维总图，选「近年新增」查看橙色标注。点地标到楼下，按 Esc 回到原来的位置。按住鼠标右键拖动可环绕或俯仰，左键平移，滚轮缩放。手机从校园地图左上角进入三维总图，可用双指旋转和缩放。
- 按 **N** 打开近年地标列表，点「开始」。用 **B** 切换地面与高处，用 **[** 和 **]** 切换站点。每一站都有对应的校方资料链接。
- 按 **M** 搜索地点。选择「直接前往」切换位置，或选「步行引导」后点击地标，跟随地面的绿色箭头。目的地旁的 × 可以结束路线。
- [场景图册与建模资料](建模资料.html) 包括 72 张地面预览、11 张高处预览、66 条资料记录及校方收录的全景。点预览图可以到达对应视角。图片均由本项目的步行场景渲染。
- 在网站托管时，可以使用 `index.html?map=3d` 打开总图，`index.html?spot=31&tour=1&view=above` 查看未来信息大楼全貌，`index.html?spot=71` 到网安大楼前的雕塑旁。

## 近年地标

按步行导览的顺序列出。层数与工程节点取自项目记录。场景中的细部与尺寸为近似重建。

| 站点 | 校方记录 | 模型中的辨识点 |
| --- | --- | --- |
| 01 · [23 号学生公寓](https://jjc.xidian.edu.cn/info/1039/2581.htm) | 11 层，列入 [2026 年 9 月开学检查](https://news.xidian.edu.cn/info/2106/310636.htm) | 竹园东侧，错落的双排楼体、内街与屋顶光伏板 |
| 02 · [校医院](https://jjc.xidian.edu.cn/info/1039/2129.htm) | 2023 年 10 月交付，4 层 | 东北角，退台、门诊入口、屋顶设备与停车区 |
| 03 · [研究生公寓一期](https://jjc.xidian.edu.cn/info/1039/2128.htm) | 2023 年 8 月交付，3 栋各 8 层 | 海棠东侧的围合楼与两栋条形楼 |
| 04 · [研究生公寓二期](https://jjc.xidian.edu.cn/info/1039/2348.htm) | 2024 年 8 月完工，2 栋各 6 层 | 海棠西侧，砖色外墙与楼间广场 |
| 05 · [逐日工程验证塔](https://news.xidian.edu.cn/info/2106/220926.htm) | 2022 年 6 月验收，塔高 75 米 | 西侧实验区，双环钢架与环形步道 |
| 06 · [单身教师公寓项目](https://jjc.xidian.edu.cn/info/1039/2138.htm) | 2025 年 6 月完工，17 层 | 梧桐大道东侧，包含教师、学生宿舍各一栋 |
| 07 · [网安天下·智创未来](https://news.xidian.edu.cn/info/2106/315466.htm) | 2026 年 10 月落成 | 网安大楼北侧的不锈钢波面、方块阵列与三个球形节点 |
| 08 · [终南游泳馆](https://jjc.xidian.edu.cn/info/1039/2391.htm) | 2026 年 4 月完工，地上 1 层、局部 4 层 | 博物馆南侧，大跨屋面、折板与玻璃首层 |
| 09 · [半导体国家工程研究中心实验大楼](https://jjc.xidian.edu.cn/info/1039/2130.htm) | 2022 年 12 月验收，地上 4 层 | 石材墙身与内凹方窗 |
| 10 · [未来信息科技创新研究大楼](https://jjc.xidian.edu.cn/info/1039/2378.htm) | 2026 年建成，地上 11 层 | 南向庭院和 [2026 年 10 月落成的主题雕塑](https://sme.xidian.edu.cn/html/xyxw/2026/1116/3795.html) |
| 11 · [测试分析中心大楼](https://jjc.xidian.edu.cn/info/1039/2511.htm) | 2025 年 3 月开工，设计地上 11 层 | 横向双翼和中部连廊，按设计与可见外形推估，启用时间待核实 |

[西电暑期建设报道](https://news.xidian.edu.cn/info/2106/306986.htm)记录了游泳馆投用、未来信息大楼建成及 23 号公寓的 8 月交付计划。开学检查记录可以确认公寓已被实地检查，具体交付日期未作推定。测试分析中心的[配套工程采购公告](https://cg.xidian.edu.cn/gccgjggs/3634339905.chtml)仅用于核对进度。

| 23 号学生公寓 | 未来信息大楼 | 网安大楼北侧 |
| --- | --- | --- |
| ![23 号公寓](views/30-above.webp) | ![未来信息大楼](views/31-above.webp) | ![西电网安主题雕塑](views/71.webp) |

## 控制

| 操作 | 按键或手势 |
| --- | --- |
| 环视 | 直接移动鼠标或按方向键。单击场景可锁定鼠标并连续转身 |
| 暂停跟随 | Esc。单击画面恢复。若浏览器拒绝锁定，单击后靠近左右边缘可连续转向 |
| 行走、加速、跳跃 | W A S D、Shift、空格 |
| 变焦 | 滚轮 |
| 地图、三维总图、近年新增 | M、O、N |
| 导览中切换角度、上一站、下一站 | B、[、] |
| 快速前往前九个站位、回礼仪广场 | 数字 1–9、R |
| 飞行或步行 | F。飞行时按 Q 下降，E 或空格上升 |
| 晴昼、日落、蓝调 | T 循环切换 |
| 干燥或雨后 | Y 切换。画质与推荐场景在右上角的 ? 菜单 |
| 截图、隐藏界面、帮助 | P、H、/ |
| 实景航拍、校方全景 | V、G |

开启对话框和航拍时会暂停行走。切换窗口或退出鼠标锁定后，可单击场景恢复环视。触屏上用左摇杆移动，右侧滑动转向，摇杆推至外圈加速。地图支持拖动和双指缩放。三维总图的 N 按钮可旋转到地理北朝上。

## 范围与精度

- 依据公开资料对全校主要区域做了室外建模。调整了巨构教学楼群、礼仪广场与观光塔、图书馆、体育馆及博物馆、网安与会议中心、三片宿舍餐厅、两处家属区、运动场、校门和水岸步道。校园以 D 楼附近为局部原点，地图上方朝北门，指北针指示近似地理北。
- 1–15 号学生公寓可按楼号查看，18–22 号按研究生公寓组团定位。未确认的楼号不另行分配。FAST 历史场地与逐日工程分别示意。不同年份的照片、全景和重建模型存在差异。
- 天气、植被、车辆、晾晒物和亮灯分布由程序生成。玻璃内的空间感由着色器模拟，楼内房间不可进入。建筑形体、门窗、景观、小路与标识有简化，校外街区、山景为示意背景。路线距离和碰撞只反映虚拟场景。无测绘或实地导航精度保证。

## 实景与隐私

- 保留同目录的 `reality.html`。公开源码包使用本地文件选择器。按 **V** 后，选择从[作者发布页](https://github.com/yuhaowang774/xdu-south-campus-3dgs/releases/tag/v1.0.0)下载的 `xdu-south-campus-cropped-8.0m.sog`。含模型的本地体验版会自动载入。切换机位、拖动环绕、右键平移、滚轮缩放，按 F 可进入或退出实景飞行。较弱的设备建议优先使用步行场景。
- 机位只在地标层面对应。实景来自另一个时间点，边缘、树下和背面可能模糊，部分建筑可能仍在施工。作者的发布日不能当作拍摄日。实景没有步行碰撞。
- 按 **G** 可以打开[校方地图](https://gis.xidian.edu.cn/#/live)收录的图书馆与博物馆共 5 个 720 云全景链接。学校的[早期 VR 公告](https://xxzx.xidian.edu.cn/info/1245/2098.htm)介绍过更多点位。可直接访问[图书馆正门](https://www.720yun.com/t/5e0jz7waea7?scene_id=10463636)、[航拍](https://www.720yun.com/t/5e0jz7waea7?scene_id=59843481)、[西门与 C 区](https://www.720yun.com/t/5e0jz7waea7?scene_id=10463640)、[大厅](https://www.720yun.com/t/5e0jz7waea7?scene_id=59931943)或[博物馆广场](https://720yun.com/t/eevkzy7wz8m?scene_id=79232612)。
- 公开包不含校方原图、原始航拍模型、个人目录、测试录像或调试截图。地图保留地物几何、名称、坐标和类别，移除地图编辑者资料、联系方式和自由文本。浏览器本地读取选择的模型。点击外部来源、模型下载或全景链接时会打开第三方网站。

## 数据与许可

- [学校地图](https://gis.xidian.edu.cn/)、[校园风景](https://www.xidian.edu.cn/xxgk/xydy/xyfj/7.htm)、[校友校园导览](https://xyzh.xidian.edu.cn/info/1158/7664.htm)与[后勤服务点](https://hqbzb.xidian.edu.cn/yzsfwdt1/cdzfw.htm)用于核查。旧[平面图](https://map.xidian.cc/htmls/south.html)和[三维示意](https://map.xidian.cc/htmls/south_3d.html)仅作历史参考。照片版权归各原作者。项目没有导入 [Qsber/Xidian-Campus](https://github.com/Qsber/Xidian-Campus) 的 Blender 资产。
- [校园路网与基础轮廓](https://www.openstreetmap.org/way/287806713) © OpenStreetMap contributors。地图数据和派生数据库按 [ODbL 1.0](https://www.openstreetmap.org/copyright) 提供。见 `research/campus.osm`、`src/plan.json` 与 `src/district.js` 的几何修订。
- 「西安电子科技大学南校区 3DGS 模型」由 [yuhaowang774](https://github.com/yuhaowang774/xdu-south-campus-3dgs) 发布，采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) 许可，仅限非商业使用。裁剪版原始 SOG 为 119,294,631 字节，7,958,807 个高斯点，SHA-256 为 `db8fd155c23b635c56407844cc0468e8d23ed004b4e758fde7c9906a78486533`。本项目另配机位、显示参数及控件，未改变高斯点属性。分发含模型的版本时须保留署名及许可。
- 沥青、树皮、混凝土和草地采用 [Poly Haven 提供的 CC0 贴图](https://polyhaven.com/license)。七张 1K 贴图已嵌入网页，[来源和校验值](materials/SOURCES.md)可供核对。场景运行时不会从网上自动请求贴图或模型。
- 步行渲染使用 [Three.js r180](https://github.com/mrdoob/three.js)，实景显示使用 [SuperSplat Viewer 1.44.0](https://github.com/playcanvas/supersplat-viewer)。第三方许可见 `vendor/LICENSE` 和 `research/viewer/`。

## 开发与验证

在包含 `tools/` 的完整源码目录中运行。以下命令仅用于开发与重新打包。

1. 用 Python 3.10 或更新版本运行 `python tools/build.py`。使用 PATH 中的 esbuild 或 `tools/esbuild.exe`。本版使用 esbuild 0.25.10。脚本生成 `index.html` 和 `建模资料.html`，无需外部 CDN。
2. 运行 `python tools/real.py --lite --output reality.html` 建立本地模型选择器。需生成内嵌模型的本地版本时，使用 `python tools/real.py --model 模型路径 --output 本地目录/reality.html`，工具在写入前核对模型校验值。不要将含模型的 HTML 推送到公开仓库。
3. `python tools/plan.py` 依赖 Pillow，从筛选后的 OSM 重建基础坐标及平面核查图。模型引用建筑、道路及区域数组的原始顺序，更换地图源后需要重新核对。近期变动请同时核对 `src/district.js`、`src/places.js`、`research/references.json` 和 `src/air.html`。
4. 预览和验证需 Node.js、Playwright 与 Chrome。可用 `npm install --no-save playwright` 准备依赖。先运行一次构建，再运行 `node tools/thumbs.cjs` 生成 `views/` 与 `src/previews.json`，最后再次构建更新图册。
5. `python tools/package.py --source` 使用文件清单重建不含模型的公开 ZIP。完整本地打包命令 `python tools/package.py` 需要先在本地构建含模型的 `reality.html`。

| 测试 | 覆盖内容 |
| --- | --- |
| `node tools/lighting.cjs` | 画质切换、六处推荐场景、时段和路面、模拟触屏与离线渲染 |
| `node tools/mouse.cjs` | 无需按键环视、单击锁定、Esc、失焦、锁定拒绝与降级操作 |
| `node tools/verify.cjs` | 桌面、模拟触屏、飞行、台阶、截图、墙体、站位与实景入口 |
| `node tools/atlas.cjs` | 楼号检索、地图平移缩放、11 站导览和地面视角恢复 |
| `node tools/bird.cjs` | 三维总图、标注避让、旋转、缩放和双向切换 |
| `node tools/gallery.cjs` | 图册载入、资料筛选、直达链接与离线访问 |
| `node tools/access.cjs` | 站位安全和礼仪广场到各站路径的密集采样 |
| `node tools/routes.cjs`、`node tools/routes.cjs mobile` | 分别验证 72 个地点之间的 5,112 个有序站点对是否可寻路 |
| `node tools/air.cjs` | 指定环境变量 `SOG_FILE` 后检查 36 个机位与返回漫游。没有模型时仅检查选择器 |
