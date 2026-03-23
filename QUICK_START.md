# 快速安装和开发指南

## 首次安装

### 1. 安装依赖
```bash
npm install
```

### 2. 构建项目
```bash
npm run build
```

### 3. 加载到 Chrome
1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 开启右上角的"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目的 `dist` 文件夹
6. 插件加载成功！

### 4. 测试插件
1. 打开任意 YouTube 视频（必须有英文字幕 CC）
2. 点击视频右下角的 CC 按钮开启字幕
3. 插件会自动处理字幕并显示

## 开发模式（实时编译）

### 启动开发模式
```bash
npm run dev
```

这会启动 watch 模式，每次保存文件都会自动编译到 `dist` 目录。

### Chrome 自动重新加载
1. 在 `chrome://extensions/` 页面
2. 找到已加载的插件
3. 点击"自动重新加载"按钮（刷新图标）
4. 现在每次代码变更都会自动重新加载

### 开发工作流
1. 运行 `npm run dev`
2. 在 Chrome 中打开 YouTube
3. 修改代码并保存
4. Chrome 会自动重新加载插件
5. 刷新 YouTube 页面查看效果

## 功能使用说明

### 单词颜色说明
- **灰色**：已熟知的单词
- **橙色加粗**：麦克米伦高频词（优先学习）
- **白色**：未知单词

### 基本操作

#### 标记已知单词
- **点击**任意单词 → 标记为已知/取消已知

#### 右键菜单
**右键点击**任意单词，弹出菜单：
1. **标记为已知单词** - 将当前单词标记为已知
2. **添加到词典库** - 将单词加入自定义词典
3. **复制整句并标记所有单词** - 复制当前句子并将所有单词标记为已知

### 数据存储
- 所有数据存储在 Chrome Storage Local
- 数据包括：已知单词列表、自定义词典
- 数据永久保存，除非清除浏览器数据

## 常见问题

### Q: 插件没有反应？
A: 确保：
1. YouTube 视频开启了英文字幕（CC）
2. 刷新 YouTube 页面
3. 检查 Chrome 控制台是否有错误

### Q: 看不到自定义字幕？
A: 检查：
1. 视频是否有英文字幕
2. 是否开启了 CC 字幕
3. 按 F12 查看 Console 中的错误信息

### Q: 如何清除学习数据？
A: 
1. 打开 `chrome://extensions/`
2. 找到插件
3. 点击"详细信息"
4. 找到"网站数据"
5. 点击"清除数据"

### Q: 开发时如何调试？
A:
1. 打开 YouTube 页面
2. 按 F12 打开开发者工具
3. 在 Console 中查看插件日志
4. 在 Elements 中查看自定义字幕元素

## 项目结构
```
youtube_subtitle_english_learning/
├── dist/                      # 构建输出目录（加载到 Chrome）
├── public/
│   └── manifest.json         # Chrome 插件配置
├── src/
│   ├── background/
│   │   └── index.ts          # 后台服务脚本
│   ├── content/
│   │   ├── index.tsx         # 内容脚本入口
│   │   └── styles.css        # 样式
│   ├── components/
│   │   ├── SubtitleDisplay.tsx  # 字幕显示组件
│   │   └── ContextMenu.tsx      # 右键菜单
│   ├── types/
│   │   └── index.ts          # TypeScript 类型
│   └── utils/
│       ├── wordList.ts       # 麦克米伦词库
│       ├── helpers.ts        # 工具函数
│       └── storage.ts        # 存储管理
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 构建命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发模式（watch 模式） |
| `npm run build` | 生产构建 |
| `npm run preview` | 预览构建结果 |

## 技术细节

### 字幕捕获
插件通过监听 `.ytp-caption-window-container` 的 DOM 变化来获取 YouTube 字幕。

### 单词处理
1. 从字幕文本中提取单词
2. 检查是否是麦克米伦高频词
3. 检查是否在已知单词列表中
4. 根据状态应用不同样式

### 数据存储
使用 Chrome Storage Local API：
- `knownWords`: 用户标记的已知单词
- `customWords`: 用户自定义添加的单词

## 下一步

开始使用插件学习英语吧！

1. 打开你喜欢的 YouTube 视频
2. 开启英文字幕
3. 点击未知单词标记为已知
4. 右键复制句子批量标记
5. 重点学习橙色的高频词

祝你学习愉快！🎉
