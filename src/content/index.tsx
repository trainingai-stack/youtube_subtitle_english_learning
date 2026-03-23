import React, { useState, useEffect, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import SubtitleDisplay from '../components/SubtitleDisplay';
import ContextMenu from '../components/ContextMenu';
import { isPriorityWord } from '../utils/helpers';
import { WordStatus } from '../types';

const App: React.FC = () => {
  const [subtitles, setSubtitles] = useState<WordStatus[][]>([]);
  const [knownWords, setKnownWords] = useState<Set<string>>(new Set());
  const [customWords, setCustomWords] = useState<Set<string>>(new Set());
  const [currentSentence, setCurrentSentence] = useState<string>('');
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    word: string;
  }>({ visible: false, x: 0, y: 0, word: '' });
  const [status, setStatus] = useState<string>('');
  
  // 拖动相关状态
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  // 初始位置会在检测到视频容器后设置
  const [containerPosition, setContainerPosition] = useState<{ left: string; top: string } | null>(null);
  const [videoRect, setVideoRect] = useState<DOMRect | null>(null);

  // 当检测到视频容器时，设置初始位置
  useEffect(() => {
    if (videoRect && !containerPosition) {
      // 初始位置：视频水平居中，视频底部下方 20px
      setContainerPosition({
        left: `${videoRect.width / 2}px`,
        top: `${videoRect.height + 20}px`
      });
    }
  }, [videoRect, containerPosition]);

  // 加载用户数据
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const response = await chrome.runtime.sendMessage({ type: 'GET_WORD_STATUS' });
        if (response) {
          // 确保转换为 Set
          const knownWordsSet = response.knownWords instanceof Set 
            ? response.knownWords 
            : new Set(Array.isArray(response.knownWords) ? response.knownWords : []);
          const customWordsSet = response.customWords instanceof Set 
            ? response.customWords 
            : new Set(Array.isArray(response.customWords) ? response.customWords : []);
          setKnownWords(knownWordsSet);
          setCustomWords(customWordsSet);
        }
      } catch (error) {
        console.error('加载用户数据失败:', error);
      }
    };
    loadUserData();
  }, []);

  // 处理字幕变化
  const processSubtitles = useCallback((captionContainer: Element) => {
    const captionTexts = captionContainer.querySelectorAll('.ytp-caption-segment');
    if (captionTexts.length === 0) return;

    const lines: WordStatus[][] = [];
    
    captionTexts.forEach((caption) => {
      const text = caption.textContent?.trim() || '';
      if (!text) return;
      
      setCurrentSentence(text);
      
      // 将文本按空格拆分单词
      const words = text.split(/\s+/).filter(w => w.length > 0);
      const wordStatuses: WordStatus[] = words.map(word => {
        const cleanWord = word.replace(/[^a-zA-Z']/g, '').toLowerCase();
        const isKnown = knownWords.has(cleanWord) || customWords.has(cleanWord);
        const isPriority = isPriorityWord(cleanWord);
        
        return {
          word,
          isKnown,
          isPriority
        };
      });
      
      lines.push(wordStatuses);
    });
    
    setSubtitles(lines);
  }, [knownWords, customWords]);

  // 处理拖动开始
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return; // 只响应左键
    setIsDragging(true);
    const container = e.currentTarget as HTMLElement;
    const rect = container.getBoundingClientRect();
    
    // 获取视频容器位置
    const videoContainer = document.querySelector('.html5-video-container') as HTMLElement;
    if (videoContainer) {
      // 计算点击点相对于容器的偏移
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  }, []);

  // 处理拖动移动
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      const videoContainer = document.querySelector('.html5-video-container') as HTMLElement;
      if (!videoContainer) return;
      
      const videoRect = videoContainer.getBoundingClientRect();
      
      // 计算新位置（相对于视频容器）
      const newX = e.clientX - dragOffset.x - videoRect.left;
      const newY = e.clientY - dragOffset.y - videoRect.top;
      
      // 限制在视频区域内（允许超出视频底部，但不限制在视频区域内）
      const minX = 0;
      const minY = 0;
      
      const constrainedX = Math.max(minX, newX);
      const constrainedY = Math.max(minY, newY);
      
      setContainerPosition({
        left: `${constrainedX}px`,
        top: `${constrainedY}px`
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  // 监控字幕变化
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        const target = mutation.target as Element;
        const captionWindow = target.closest('.ytp-caption-window-container');
        if (captionWindow) {
          processSubtitles(captionWindow);
          break;
        }
      }
    });

    // 初始检查字幕
    const checkCaptions = () => {
      const captionWindow = document.querySelector('.ytp-caption-window-container');
      if (captionWindow) {
        processSubtitles(captionWindow);
        
        // 隐藏原生字幕
        const captionSpan = captionWindow.querySelector('span');
        if (captionSpan) {
          captionSpan.style.display = 'none';
        }
        
        // 监听变化
        observer.observe(captionWindow, {
          childList: true,
          subtree: true,
          characterData: true
        });
      }
    };

    // 获取视频容器位置
    const updateVideoRect = () => {
      const videoContainer = document.querySelector('.html5-video-container') as HTMLElement;
      if (videoContainer) {
        setVideoRect(videoContainer.getBoundingClientRect());
      }
    };

    // 等待页面加载
    const interval = setInterval(() => {
      checkCaptions();
      updateVideoRect();
    }, 1000);
    
    // 页面导航时重新检查
    document.addEventListener('yt-navigate-finish', () => {
      checkCaptions();
      updateVideoRect();
    });
    
    // 窗口大小变化时更新
    window.addEventListener('resize', updateVideoRect);
    window.addEventListener('scroll', updateVideoRect);
    
    return () => {
      clearInterval(interval);
      observer.disconnect();
      document.removeEventListener('yt-navigate-finish', checkCaptions);
      window.removeEventListener('resize', updateVideoRect);
      window.removeEventListener('scroll', updateVideoRect);
    };
  }, [processSubtitles]);

  // 单词点击事件
  const handleWordClick = useCallback(async (word: string) => {
    const cleanWord = word.replace(/[^a-zA-Z']/g, '').toLowerCase();
    if (!cleanWord) return;

    // 切换已知状态
    const newKnownWords = new Set(knownWords);
    if (newKnownWords.has(cleanWord)) {
      newKnownWords.delete(cleanWord);
    } else {
      newKnownWords.add(cleanWord);
    }
    
    setKnownWords(newKnownWords);
    
    // 保存到存储
    await chrome.runtime.sendMessage({
      type: 'ADD_KNOWN_WORD',
      word: cleanWord
    });
    
    // 更新当前字幕显示
    setSubtitles(prev => prev.map(line => 
      line.map(w => ({
        ...w,
        isKnown: w.word.replace(/[^a-zA-Z']/g, '').toLowerCase() === cleanWord 
          ? !w.isKnown 
          : w.isKnown
      }))
    ));
  }, [knownWords]);

  // 单词右键事件
  const handleWordRightClick = useCallback((word: string, event: React.MouseEvent) => {
    const cleanWord = word.replace(/[^a-zA-Z']/g, '').toLowerCase();
    if (!cleanWord) return;
    
    setContextMenu({
      visible: true,
      x: event.clientX,
      y: event.clientY,
      word: cleanWord
    });
  }, []);

  // 标记为已知
  const handleMarkAsKnown = useCallback(async (word: string) => {
    const newKnownWords = new Set(knownWords);
    newKnownWords.add(word.toLowerCase());
    setKnownWords(newKnownWords);
    
    await chrome.runtime.sendMessage({
      type: 'ADD_KNOWN_WORD',
      word: word.toLowerCase()
    });
    
    setStatus(`已将 "${word}" 标记为已知单词`);
    setTimeout(() => setStatus(''), 2000);
  }, [knownWords]);

  // 添加到词典库
  const handleAddToDictionary = useCallback(async (word: string) => {
    const newCustomWords = new Set(customWords);
    newCustomWords.add(word.toLowerCase());
    setCustomWords(newCustomWords);
    
    await chrome.runtime.sendMessage({
      type: 'ADD_CUSTOM_WORD',
      word: word.toLowerCase()
    });
    
    setStatus(`已将 "${word}" 添加到词典库`);
    setTimeout(() => setStatus(''), 2000);
  }, [customWords]);

  // 复制整句并标记所有单词
  const handleCopySentence = useCallback(async () => {
    if (!currentSentence) return;
    
    // 提取所有单词
    const words = currentSentence.match(/[a-zA-Z']+/g) || [];
    const uniqueWords = [...new Set(words.map(w => w.toLowerCase()))];
    
    if (words.length > 0) {
      await chrome.runtime.sendMessage({
        type: 'ADD_MULTIPLE_KNOWN_WORDS',
        words: uniqueWords
      });
      
      // 更新已知单词列表
      const newKnownWords = new Set(knownWords);
      uniqueWords.forEach(w => newKnownWords.add(w));
      setKnownWords(newKnownWords);
      
      // 复制到剪贴板
      await navigator.clipboard.writeText(currentSentence);
      
      setStatus(`已复制 "${currentSentence.substring(0, 30)}..." 并标记 ${uniqueWords.length} 个单词为已知`);
      setTimeout(() => setStatus(''), 3000);
    }
  }, [currentSentence, knownWords]);

  // 关闭上下文菜单
  const handleCloseContextMenu = useCallback(() => {
    setContextMenu(prev => ({ ...prev, visible: false }));
  }, []);

  return (
    <>
      <SubtitleDisplay
        subtitles={subtitles}
        onWordClick={handleWordClick}
        onWordRightClick={handleWordRightClick}
        onMouseDown={handleMouseDown}
        position={containerPosition}
        isDragging={isDragging}
      />
      
      <ContextMenu
        x={contextMenu.x}
        y={contextMenu.y}
        word={contextMenu.word}
        visible={contextMenu.visible}
        onClose={handleCloseContextMenu}
        onMarkAsKnown={handleMarkAsKnown}
        onAddToDictionary={handleAddToDictionary}
        onCopySentence={handleCopySentence}
      />
      
      {status && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: '#10B981',
          color: 'white',
          padding: '12px 20px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          zIndex: 10001,
          fontSize: '14px'
        }}>
          {status}
        </div>
      )}
    </>
  );
};

// 初始化 React 应用
const initApp = () => {
  const container = document.createElement('div');
  container.id = 'youtube-subtitle-learning-root';
  container.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    z-index: 9998;
    pointer-events: none;
  `;
  document.body.appendChild(container);
  
  const root = createRoot(container);
  root.render(<App />);
  
  console.log('YouTube 字幕英语学习插件已启动');
};

// 启动应用
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
