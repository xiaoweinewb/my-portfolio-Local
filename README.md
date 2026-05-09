# 个人创作展示网站

一个展示摄影、视频、音乐和文字作品的个人网站。

## 项目结构

```
my-portfolio/
├── index.html          # 主页面
├── css/
│   └── styles.css      # 样式文件
├── js/
│   ├── script.js       # 交互脚本
│   └── marked.min.js   # Markdown 解析库
└── data/
    └── config.json     # 资源路径配置
```

## 功能特点

- **摄影作品** - 横向滚动展示，灯箱浏览，默认显示前3张
- **视频创作** - 横向滚动展示，模态框播放，默认显示前3个
- **音乐创作** - 横向滚动展示，自定义音频播放器，默认显示前3首
- **文字记录** - 垂直滚动展示，Markdown 文章预览，默认显示前3篇
- **自动隐藏** - 当数据为空时对应 Section 自动隐藏
- **Hero 区域** - 直接使用 HTML 内容，便于定制
- **响应式设计** - 适配桌面和移动设备

## 使用方法

由于网站通过 JavaScript 动态加载远程资源，**需要通过本地服务器运行**：

```bash
# 使用 Python（Python 3）
cd my-portfolio
python -m http.server 8000

# 或使用 Node.js
npx serve .
```

打开浏览器访问 `http://localhost:8000`

## 配置说明

### 资源路径配置 (data/config.json)

```json
{
  "photos": "ShowData/Photos",
  "videos": "ShowData/Videos",
  "music": "ShowData/Musics",
  "writings": "ShowData/Writes",
  "defaultCovers": "ShowData/Covers"
}
```

将资源目录路径改为你的图床地址或本地服务器地址即可。

### 资源目录结构

网站会自动扫描配置的目录，读取目录下的文件并生成展示内容：

- **照片** - 扫描目录下的图片文件（jpg, jpeg, png, gif, webp）
- **视频** - 扫描目录下的视频文件（mp4, webm）和封面（jpg, png）
- **音乐** - 扫描目录下的音频文件（mp3, m4a, aac, ogg）和封面（cover_*.jpg）
- **文字** - 扫描目录下的 Markdown 文件（.md）

## 技术栈

- HTML5
- CSS3 (CSS Variables, Flexbox, Grid, Animations, Glassmorphism)
- Vanilla JavaScript (ES6+, Fetch API, Intersection Observer)
- marked.js (Markdown 解析)
- Google Fonts

## License

MIT
