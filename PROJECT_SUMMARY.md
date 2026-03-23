# YouTube 字幕英语学习 Chrome 插件 - 项目总结

## ✅ 已完成的功能

### 1. YouTube 字幕捕获和处理
- ✅ 自动检测 YouTube 视频的英文字幕
- ✅ 隐藏原生字幕
- ✅ 实时监听字幕变化
- ✅ 处理字幕文本并拆分单词

### 2. 单词颜色区分系统
- ✅ **灰色**：已熟知的单词
- ✅ **橙色加粗**：麦克米伦高频词（优先学习）
- ✅ **白色**：未知单词

### 3. 单词标记功能
- ✅ 点击单词标记为已知/未知
- ✅ 右键菜单提供更多选项
- ✅ 实时同步到 Chrome Storage

### 4. 麦克米伦词典库
- ✅ 内置 7500+ 麦克米伦高阶美语高频词
- ✅ 自动识别并高亮显示
- ✅ 作为优先学习词库

### 5. 词典库扩充
- ✅ 右键菜单添加单词到词典库
- ✅ 复制整句并自动拆分所有单词
- ✅ 批量标记句子中的单词为已知

## 📁 项目结构

```
youtube_subtitle_english_learning/
├── dist/                      # 构建输出（加载到 Chrome）
│   ├── background.js         # 后台服务脚本
│   ├── content.js            # 内容脚本
│   └── manifest.json         # 插件配置
├── public/
│   └── manifest.json         # 原始 manifest 文件
├── src/
│   ├── background/
│   │   └── index.ts          # Chrome 后台服务
│   ├── content/
│   │   ├── index.tsx         # React 入口
│   │   └── styles.css        # 样式
│   ├── components/
│   │   ├── SubtitleDisplay.tsx  # 字幕显示
│   │   └── ContextMenu.tsx      # 右键菜单
│   ├── types/
│   │   └── index.ts          # TypeScript 类型
│   └── utils/
│       ├── wordList.ts       # 麦克米伦词库
│       ├── helpers.ts        # 工具函数
│       └── storage.ts        # 存储管理
├── package.json              # 依赖配置
├── tsconfig.json            # TypeScript 配置
├── vite.config.ts           # Vite 配置
├── README.md                # 项目说明
├── QUICK_START.md           # 快速开始指南
└── test.html                # 测试页面
```

## 🛠️ 技术栈

- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具（支持 watch 模式）
- **Chrome Extension API (Manifest V3)** - 插件框架
- **Chrome Storage Local** - 数据存储

## 🚀 使用方法

### 安装到 Chrome

1. **构建项目**
   ```bash
   npm run build
   ```

2. **加载扩展**
   - 打开 `chrome://extensions/`
   - 开启"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择 `dist` 文件夹

### 开发模式

```bash
npm run dev
```

这会启动 watch 模式，自动编译到 dist 目录。

### 使用插件

1. 打开 YouTube 视频（必须有英文字幕 CC）
2. 开启 CC 字幕
3. 插件自动处理并显示字幕
4. 点击单词标记已知/未知
5. 右键单词使用更多功能

## 📝 核心功能实现

### 1. 字幕捕获
```typescript
// 监听字幕容器变化
const observer = new MutationObserver((mutations) => {
  // 处理字幕变化
  processSubtitles(captionWindow);
});
```

### 2. 单词状态判断
```typescript
// 检查单词状态
const isKnown = knownWords.has(cleanWord);
const isPriority = isPriorityWord(cleanWord); // 麦克米伦词库
```

### 3. 数据存储
```typescript
// Chrome Storage
chrome.storage.local.get(['knownWords', 'customWords']);
chrome.storage.local.set({ knownWords: [...] });
```

### 4. 颜色系统
- 已知单词：`#9CA3AF` (灰色)
- 高频词：`#F97316` (橙色)
- 未知单词：`#FFFFFF` (白色)

## 🎯 学习理念

1. **优先学习高频词** - 麦克米伦 7500 词覆盖日常使用 95%
2. **渐进式学习** - 先掌握高频词，再扩展词汇量
3. **上下文学习** - 在真实语境中记忆单词
4. **主动标记** - 通过标记加深印象

## 🔄 开发工作流

1. 运行 `npm run dev` 启动 watch 模式
2. 在 Chrome 中加载 dist 目录
3. 开启 Chrome 扩展的"自动重新加载"
4. 修改代码自动编译
5. 刷新 YouTube 页面查看效果

## 📊 测试建议

### 功能测试
- [ ] 字幕正确显示
- [ ] 单词颜色正确
- [ ] 点击标记功能正常
- [ ] 右键菜单功能正常
- [ ] 数据存储持久化
- [ ] 整句复制功能正常

### 兼容性测试
- [ ] 不同 YouTube 视频类型
- [ ] 不同分辨率
- [ ] 不同网络环境

## 🔮 后续优化方向

### 功能增强
- [ ] 单词发音（TTS）
- [ ] 在线词典集成
- [ ] 单词本导出
- [ ] 学习统计
- [ ] Anki 卡片导出

### 用户体验
- [ ] 自定义颜色主题
- [ ] 字体大小调节
- [ ] 字幕位置调节
- [ ] 快捷键支持

### 技术优化
- [ ] 性能优化
- [ ] 减少内存占用
- [ ] 支持更多视频网站
- [ ] 多语言支持

## 📚 学习资源

### 麦克米伦高频词
- 包含 7500 个最常用英语单词
- 覆盖日常交流 95% 以上
- 按使用频率分级

### Chrome 扩展开发
- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Manifest V3](https://developer.chrome.com/docs/extensions/mv3/intro/)

## ⚠️ 注意事项

1. 仅对有英文字幕（CC）的视频有效
2. 需要允许插件访问 YouTube
3. 数据存储在本地，清除浏览器数据会丢失
4. 建议在 1080p 或更高分辨率下使用

## 🎉 开始使用

现在你可以：

1. 运行 `npm run build` 构建项目
2. 加载到 Chrome
3. 打开 YouTube 开始学习！

祝你学习愉快！📖✨
