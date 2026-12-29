# 室外材质来源

步行场景使用了以下四组 [Poly Haven](https://polyhaven.com/) 材质。原始贴图按 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 提供，详见 [Poly Haven 的授权说明](https://polyhaven.com/license)。这些通用材质用于模拟南校区表面质感。校园植物的位置、轮廓、落叶、天空和灯光在本地计算。

| 资源 | 选用的 1K 通道 | 应用位置 |
| --- | --- | --- |
| [Asphalt 02](https://polyhaven.com/a/asphalt_02) | 颜色与高度 | 沥青、路面起伏和旧标线 |
| [Bark Brown 02](https://polyhaven.com/a/bark_brown_02) | 颜色与高度 | 树干、树枝、树根 |
| [Concrete Floor 02](https://polyhaven.com/a/concrete_floor_02) | 颜色和 OpenGL 法线 | 铺装、墙面、石材和砖缝 |
| [Leafy Grass](https://polyhaven.com/a/leafy_grass) | 颜色 | 草皮、草叶之间的地表 |

七张 JPEG 合计 4,086,932 字节。构建时内嵌到 `index.html`，漫游时无需访问材质网站。以下校验值对应源码目录的各张原始 JPEG 文件。仅有本地体验包时，贴图已打包在网页内。

| 文件 | 字节数 | SHA-256 |
| --- | ---: | --- |
| `asphalt_02_diff_1k.jpg` | 731707 | `1aa5ce99f58a625c71d48cfc3e68b65ca85ccb00f39e045c0a928608a0ea25ed` |
| `asphalt_02_disp_1k.jpg` | 354943 | `9e651a0fdb6f9749e9cd7a85b0f470b76c4b1a96837bd7ff30fb5f6bea92d3f1` |
| `bark_brown_02_diff_1k.jpg` | 659592 | `920fa0bed0c9d78c1d530e99795113afd532d7db746de440f4a85d7c83ed0f1a` |
| `bark_brown_02_disp_1k.jpg` | 176442 | `03a771fd43038257bffc2ebdd12e5599ebba8a30ffae2ed4774c05e4bbab4e45` |
| `concrete_floor_02_diff_1k.jpg` | 776097 | `6db84a6d87dc50508b9d134d6fbd2b7e876b8081a5f43a118a249ca18de73af5` |
| `concrete_floor_02_nor_gl_1k.jpg` | 192757 | `fcda391b57a816d646ae15544688be53790478da5cd48dbe514b3c6901415e61` |
| `leafy_grass_diff_1k.jpg` | 1195394 | `cfa40bc9d9417d1852db8753a8d5917f110c40101179f63543c382e39bc05e4a` |

贴图的授权与航拍模型、地图数据、第三方软件的许可分别适用。详情见 [项目说明](../README.md)。
