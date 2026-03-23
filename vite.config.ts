import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { copyFileSync, existsSync } from 'fs'

// 复制 CSS 文件的插件
function copyCssPlugin() {
  return {
    name: 'copy-css-plugin',
    closeBundle() {
      const cssSrc = resolve(__dirname, 'src/content/styles.css');
      const cssDest = resolve(__dirname, 'dist/content.css');
      if (existsSync(cssSrc)) {
        copyFileSync(cssSrc, cssDest);
        console.log('✓ Copied content.css to dist');
      }
    }
  }
}

export default defineConfig({
  plugins: [react(), copyCssPlugin()],
  build: {
    outDir: 'dist',
    watch: process.env.NODE_ENV === 'development' ? {} : null,
    rollupOptions: {
      input: {
        background: resolve(__dirname, 'src/background/index.ts'),
        content: resolve(__dirname, 'src/content/index.tsx'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name].js',
        assetFileNames: 'assets/[name].[ext]'
      }
    }
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  // 构建完成后复制 manifest.json
  closeBundle() {
    copyFileSync(
      resolve(__dirname, 'public/manifest.json'),
      resolve(__dirname, 'dist/manifest.json')
    );
    console.log('✓ Copied manifest.json to dist');
  }
})
