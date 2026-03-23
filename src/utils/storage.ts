import { STORAGE_KEYS } from '../types';

/**
 * 从 Chrome Storage 获取已知单词
 */
export async function getKnownWords(): Promise<Set<string>> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEYS.KNOWN_WORDS], (result) => {
      const knownWords = result[STORAGE_KEYS.KNOWN_WORDS] || [];
      resolve(new Set(knownWords));
    });
  });
}

/**
 * 保存已知单词到 Chrome Storage
 */
export async function saveKnownWords(words: Set<string>): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({
      [STORAGE_KEYS.KNOWN_WORDS]: Array.from(words)
    }, resolve);
  });
}

/**
 * 添加单词到已知单词列表
 */
export async function addKnownWord(word: string): Promise<void> {
  const knownWords = await getKnownWords();
  knownWords.add(word.toLowerCase());
  await saveKnownWords(knownWords);
}

/**
 * 从 Chrome Storage 获取自定义单词
 */
export async function getCustomWords(): Promise<Set<string>> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEYS.CUSTOM_WORDS], (result) => {
      const customWords = result[STORAGE_KEYS.CUSTOM_WORDS] || [];
      resolve(new Set(customWords));
    });
  });
}

/**
 * 保存自定义单词到 Chrome Storage
 */
export async function saveCustomWords(words: Set<string>): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({
      [STORAGE_KEYS.CUSTOM_WORDS]: Array.from(words)
    }, resolve);
  });
}

/**
 * 添加单词到自定义单词列表
 */
export async function addCustomWord(word: string): Promise<void> {
  const customWords = await getCustomWords();
  customWords.add(word.toLowerCase());
  await saveCustomWords(customWords);
}

/**
 * 获取所有单词（已知 + 自定义）
 */
export async function getAllUserWords(): Promise<Set<string>> {
  const [knownWords, customWords] = await Promise.all([
    getKnownWords(),
    getCustomWords()
  ]);
  return new Set([...knownWords, ...customWords]);
}

/**
 * 检查单词是否已知
 */
export async function checkIfWordIsKnown(word: string): Promise<boolean> {
  const knownWords = await getKnownWords();
  return knownWords.has(word.toLowerCase());
}

/**
 * 批量添加已知单词
 */
export async function addMultipleKnownWords(words: string[]): Promise<void> {
  const knownWords = await getKnownWords();
  words.forEach(word => {
    const cleaned = word.toLowerCase().replace(/[^a-z']/g, '');
    if (cleaned) {
      knownWords.add(cleaned);
    }
  });
  await saveKnownWords(knownWords);
}

/**
 * 移除已知单词
 */
export async function removeKnownWord(word: string): Promise<void> {
  const knownWords = await getKnownWords();
  knownWords.delete(word.toLowerCase());
  await saveKnownWords(knownWords);
}
