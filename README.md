# 西电南校区第一人称漫游

在 Chrome 或 Edge 中打开 [index.html](index.html)，移动鼠标就能环视。单击场景可以连续转身，按 Esc 暂停鼠标跟随。建议开启浏览器硬件加速。步行场景可独立离线运行，无需安装软件或启动本地服务器。

本版提供步行场景与实景浏览器。下载源码并完整解压，保留 index.html 与 reality.html 在同一目录。步行、飞行、地图与路径引导均可直接使用。

按 V 查看航拍时，请在浏览器中选择自己下载的 [8.0m 裁剪版 SOG 模型](https://github.com/yuhaowang774/xdu-south-campus-3dgs/releases/tag/v1.0.0)。模型仅在本机读取，未随本版本分发。实景模型采用 CC BY-NC 4.0 许可，仅限非商业用途。

### 数据范围

此版本不包含原始照片或航拍重建文件。地图源文件只保留生成场景所需的校园几何、公开坐标、地物名称及分类。商户电话、商户地址、网址、自由文本备注、地图编辑者标识与无关地图要素已经去除。只有点击外部资料、模型下载或在线全景链接时，才会访问对应网站。

## 先试一段路线

1. 从礼仪广场出发，按 W 朝观光塔走，经过旗台旁边，登上扇形台阶。继续穿过两侧建筑之间的通道，沿南侧阶梯下行。按住 Shift 可以加速。
2. 按 M 打开地图，选择「步行引导」，再点「图书馆」。上方显示方向和剩余距离，小地图和地面显示路线。沿绿色箭头前行，到达后引导自动结束。也可以点目的地旁的 × 取消。
3. 想直接换地点，可在地图中改选「直接前往」。地点列表支持搜索「钟楼」「大金碗」「A楼」等名称。点击地图右下角的「查看全校」，可看到更南侧的区域。
4. 点击「实景航拍」或按 V，查看当前地标附近的实景模型。用下拉菜单在 12 个航拍机位间切换，点击「返回漫游」回到先前的站位。
5. 按 G 打开「校方全景」。点击「到馆前」可在本地场景看图书馆或博物馆。点击机位名称时，浏览器会另开在线全景。全景包含建筑实拍，可能显示平台广告或观看限制。
6. 点右上角问号，选择「查看建模资料与来源」。有对应资料的站位会自动筛出该地点的参考图或链接。

## 操作

| 操作 | 桌面浏览器 |
| --- | --- |
| 前后左右移动 | W / S / A / D |
| 观察四周 | 直接移动鼠标或按方向键。单击画面锁定鼠标，可连续转身 |
| 暂停或恢复跟随 | 按 Esc 暂停，单击场景恢复 |
| 变焦 | 滚轮 |
| 加速、跳跃 | Shift、空格 |
| 打开校园地图 | M 或点击左下小地图 |
| 快速前往 | 数字 1–9 对应地点列表前九项 |
| 回到广场 | R |
| 飞行和落地 | F 切换，飞行中 Q 下降、E 或空格上升 |
| 查看附近实景 | V 或右下角「实景航拍」 |
| 全景机位与馆前入口 | G 或右下角「校方全景」 |
| 切换晴昼、日落、蓝调 | T |
| 保存不带界面的 PNG | P |
| 隐藏和显示界面 | H |
| 打开帮助 | 右上角问号或 / |

打开地图、查看帮助、切换窗口或进入实景时会暂停鼠标跟随，回到步行画面后单击场景恢复。浏览器限制鼠标锁定时，单击场景后仍可直接移动鼠标环视，把指针移到左右边缘可连续转向。按 Esc 即可暂停。

触屏上用左侧摇杆移动，用右侧区域拖动转向，可以同时操作。摇杆推到外圈加速。设备性能有限时优先使用步行场景。

实景航拍采用独立的操作方式。拖动环绕，右键平移，滚轮缩放。点击「自由飞行」后可用 WASD 移动，按 F 回到环绕模式。实景采用约 796 万个高斯点，在独显电脑上体验较好，载入需要几秒到十几秒。航拍缺少地面细节，低视角、树下、边界和建筑背面可能模糊或出现空洞。实景飞行没有地面碰撞。

## 范围与精度

这是西安电子科技大学南校区（长安校区）的非官方室外漫游。第一人称部分依据公开地图、建筑照片和实景模型参考，采用程序化几何、材质和植被。涵盖中央教学楼群、礼仪广场、观光塔、图书馆、远望谷体育馆、博物馆、海棠、竹园、丁香、操场和主要校门等区域，设有 30 个可选站位。

以 D 楼附近为本地原点，横轴朝东门，纵深轴朝南操场方向。地图的上方指向北门，N 标记指示近似地理北。建筑平面按路网近似，部分立面共用结构，塔高、台阶、树木、家具、交通工具、校园标志、远处建筑与山景经过艺术化处理。没有模拟楼内房间。导航距离基于虚拟场景，仅用于体验。不同年份的资料存在差异，不用于测绘、校内实地导向或工程决策。

## 校方全景参考

[西电信息网络技术中心 2017 年的公告](https://xxzx.xidian.edu.cn/info/1245/2098.htm)列出首期 25 个南校区全景点。此次在[当前校园地图的「校园实景」](https://gis.xidian.edu.cn/#/live)中实际核对了长安校区图书馆和博物馆，旧版全校入口未能打开。浏览器内的五个机位都来自现有页面中的全景选择器。图像留在原平台，离线包只保留链接。

- [图书馆主门](https://www.720yun.com/t/5e0jz7waea7?scene_id=10463636)及[航拍](https://www.720yun.com/t/5e0jz7waea7?scene_id=59843481)用于核对入口处的矮台阶、侧楼梯、弧形玻璃雨棚、圆形中庭、斜撑和非对称两翼。[B 区西门与 C 区](https://www.720yun.com/t/5e0jz7waea7?scene_id=10463640)用于核对连廊、窗框和铺地。[一层大厅](https://www.720yun.com/t/5e0jz7waea7?scene_id=59931943)供在线参观。
- [博物馆广场](https://720yun.com/t/eevkzy7wz8m?scene_id=79232612)用于核对馆名、格栅、入口和金属栏杆。[学校报道](https://news.xidian.edu.cn/info/2105/197798.htm)确认博物馆位于远望谷体育馆副馆。它在步行地图中为第 30 个地点。
- 五个机位均可从场景内选择。上方的馆前入口用于本地步行。实景航拍基于独立的三维模型，视角可连续移动。两种浏览方式都保留原先的步行站位。

## 资料与许可

- [学校校园地图](https://gis.xidian.edu.cn/)用于核对地名。[校园航拍与正门](https://www.xidian.edu.cn/xxgk/xydy/xyfj/7.htm)、[观光塔](https://www.xidian.edu.cn/xxgk/xydy/xyfj/6.htm)、[教学楼](https://www.xidian.edu.cn/xxgk/xydy/xyfj/5.htm)、[图书馆及生活区](https://www.xidian.edu.cn/xxgk/xydy/xyfj/4.htm)和[西电录取通知书专题](https://m.thepaper.cn/newsDetail_forward_27915775)用于核对外观。照片版权归原作者，便携包内未包含原图。
- [西电地图网历史平面图](https://map.xidian.cc/htmls/south.html)及[早期三维示意](https://map.xidian.cc/htmls/south_3d.html)提供历史布局参考。东南侧体育设施按实景调整。[远望谷体育馆介绍](https://www.peopleapp.com/rmharticle/30022299564)支持主馆和训练馆的组合。[后勤保障部道路公告](https://hqbzb.xidian.edu.cn/info/1029/6676.htm)用于核对 FAST50 实验场地名。
- [OpenStreetMap 校区及周边](https://www.openstreetmap.org/way/287806713) © OpenStreetMap contributors。坐标提取和转换后的 src/plan.json 依据 [ODbL 1.0](https://www.openstreetmap.org/copyright) 提供。按场景需要简化道路，归整或重新构造部分建筑。交互地图的方向、路线和标注为本项目生成。
- 「西安电子科技大学南校区 3DGS 模型」由 [yuhaowang774](https://github.com/yuhaowang774/xdu-south-campus-3dgs) 发布，采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) 许可。实景视图可选择 v1.0.0 裁剪模型原始 SOG 文件，未重新训练、修改点属性或重新压缩。机位、色彩显示和浏览控件由本项目配置。原始文件 119,294,631 字节，7,958,807 个高斯点，SHA-256 为 db8fd155c23b635c56407844cc0468e8d23ed004b4e758fde7c9906a78486533。随附该模型的版本仅限非商业使用，分享时须保留署名与许可。模型未提供真实地理比例尺，实景与步行位置只在地标层面对应。
- [Qsber/Xidian-Campus](https://github.com/Qsber/Xidian-Campus) 是检索到的 Blender 工程，本项目未使用其中的模型资产。
- 步行渲染使用 [Three.js r180](https://github.com/mrdoob/three.js)，实景显示使用 [SuperSplat Viewer 1.44.0](https://github.com/playcanvas/supersplat-viewer)。随附第三方许可与说明。

## 源码与验证

[建模资料.html](建模资料.html) 保留 39 条资料来源链接和场景跳转。research/references.json 记录来源、原图尺寸及参考用途。

使用源码时，请在项目根目录运行命令。正常浏览无需安装任何开发工具。

- 用 Python 3.10 或更新版本运行 `python tools/build.py` 生成步行入口。脚本依次查找 tools/esbuild.exe、PATH 中的 esbuild。本次使用 esbuild 0.25.10。Three.js 已保存在 vendor 目录。
- 运行 `python tools/real.py` 重建含模型的实景页面。脚本使用 research/viewer 中的 SuperSplat Viewer 1.44.0，优先读取 research/xdu-south-campus-cropped-8.0m.sog。也可以从含模型的 reality.html 读取原始字节并核对 SHA-256。若使用源码版，请先从[作者发布页](https://github.com/yuhaowang774/xdu-south-campus-3dgs/releases/tag/v1.0.0)下载裁剪版并放入 research 目录。运行 `python tools/real.py --lite` 可单独生成允许选择本地模型的 reality-lite.html。
- 运行 `python tools/plan.py` 可从 research/campus.osm 重建坐标，并生成平面核查图。此步骤需要 Pillow。地图与模型中的数组索引依赖本次提取的数据顺序，更换源地图后需重新核对地标。
- 运行 `python tools/package.py` 打包完整离线版，运行 `python tools/package.py --source` 打包不含模型的仓库源码。本版所带地图数据已经过筛选。如果替换地图数据，请先核查隐私及许可。

验证脚本使用 Node.js、Chrome 与 Playwright。可用 `npm install --no-save playwright` 准备测试依赖。

- `node tools/mouse.cjs` 检查无需按键环视、鼠标锁定、Esc、地图暂停、窗口失焦和锁定被拒绝时的转向。
- `node tools/verify.cjs` 检查桌面端、模拟触屏、搜索、飞行、阶梯、墙体阻挡和实景入口。
- `node tools/routes.cjs` 和 `node tools/routes.cjs mobile` 检查桌面和触屏布局下 30 个目标之间的 870 组有向路线。路径检查覆盖虚拟场景的可通行性，不代表实地准确性。
