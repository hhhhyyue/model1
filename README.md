# 悬椅与红月

飞鱼服手办与五幕互动舞台，使用 WebGL 2。用 WASD 或屏幕按钮走位，按 R 复位。红月按 E 登阶击鼓，大屏按 E 跳上右端红凳，等《风·舞·阳》播放到第 11 秒开始行走。覆阶红绸按 5 扯绸。悬刀随《影子》从第 22 秒开始下降。

## 发布

将本目录的文件及 assets 文件夹放在仓库根目录。打开 Settings → Pages，选择 Deploy from a branch、实际上传的分支和 /(root)，保存。参见 [GitHub Pages 文档](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

本地可在本目录运行 python -m http.server 8080 --bind 127.0.0.1 并打开 [本地舞台](http://127.0.0.1:8080/)。

两个 bin 文件是无损 gzip 压缩的 GLB。浏览器优先原生解压，备用解压模块采用 pako 1.0.11，授权声明保留在 inflate.js。音频、歌词、美术及模型需按各自授权使用。
