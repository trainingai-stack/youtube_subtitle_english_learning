import { macmillanHighFrequencyWords } from './wordList';

/**
 * 检查单词是否是麦克米伦高频词
 */
export function isPriorityWord(word: string): boolean {
  return macmillanHighFrequencyWords.has(word.toLowerCase());
}

/**
 * 检查单词是否是已知单词
 */
export function isKnownWord(word: string, knownWords: Set<string>): boolean {
  return knownWords.has(word.toLowerCase());
}

/**
 * 将文本拆分成单词数组
 */
export function splitIntoWords(text: string): string[] {
  // 使用正则表达式提取单词，保留原始格式
  return text.match(/[a-zA-Z']+/g) || [];
}

/**
 * 清理单词（去除标点符号等）
 */
export function cleanWord(word: string): string {
  return word.replace(/[^a-zA-Z']/g, '').toLowerCase();
}

/**
 * 从 YouTube 字幕元素中提取字幕数据
 */
export function extractSubtitleData(captionLines: NodeListOf<Element>): Array<{
  start: number;
  end: number;
  text: string;
}> {
  const subtitles: Array<{ start: number; end: number; text: string }> = [];
  
  captionLines.forEach((line) => {
    const textElement = line.querySelector('.ytp-caption-segment');
    if (textElement) {
      const text = textElement.textContent || '';
      // 尝试从时间属性中获取时间（如果可用）
      subtitles.push({
        start: 0,
        end: 0,
        text: text.trim()
      });
    }
  });
  
  return subtitles;
}

/**
 * 延迟执行
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 检查元素是否在视口中
 */
export function isElementInViewport(el: Element): boolean {
  const rect = el.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}
