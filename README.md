# SpaceClaim 脚本库

[浏览脚本库](https://wuhe1564920376.github.io/spaceclaim-scripts/) · [打包下载三个 Python 脚本](https://wuhe1564920376.github.io/spaceclaim-scripts/scripts/spaceclaim-scripts.zip)

本项目分享三个独立的 SpaceClaim 几何建模示例。网页提供分类、搜索、收藏、源码预览与下载。无需登录，收藏保存在当前浏览器。

| 脚本 | 默认模型 | 生成对象 |
| --- | --- | --- |
| [参数化法兰盘](scripts/flange.py) | 外径 160 mm，8 个均布沉孔 | 1 个实体 |
| [错列针肋阵列](scripts/pin_fins.py) | 80 × 56 mm 底板，6 排共 45 根圆柱针肋 | 1 个实体 |
| [简化离心叶轮](scripts/impeller.py) | 外径 160 mm，12 片等高弯叶片 | 1 个带轮毂的轮盘和 12 个叶片实体 |

## 运行

1. 下载所需的 .py 文件，若使用 ZIP 请先解压。
2. 在 SpaceClaim 2025 R1 中新建空白设计，从“文件”菜单选择“打开”，选择下载的 .py 文件。
3. 在内置脚本编辑器中检查参数，点击“运行”。长度单位为毫米，角度单位为度。
4. 检查生成的几何体，按需另存设计。再次运行前请新建空白设计。

默认参数已在 SpaceClaim 2025 R1（API V251）中测试。其他版本及自行修改的参数组合未逐一验证。示例面向几何建模练习，法兰尺寸未套用工程标准，叶轮未进行气动设计。配图由示例的默认模型渲染。

[Ansys 脚本文档](https://ansyshelp.ansys.com/public/Views/Secured/corp/v251/en/spaceclaim/Discovery/user_manual/scripting.html)

## 网站维护

站点由 GitHub Pages 从 main 分支根目录发布。更新脚本后，请同步更新 scripts/spaceclaim-scripts.zip、assets/site.js 中的参数信息以及对应预览图。未发布项目只在待补充清单中列出名称。页面无上传入口。

本项目由个人维护，与 Ansys 官方无隶属关系。
