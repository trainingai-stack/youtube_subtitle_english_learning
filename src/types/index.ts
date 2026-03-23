export interface WordStatus {
  word: string;
  isKnown: boolean; // 是否已熟知
  isPriority: boolean; // 是否是麦克米伦高频词
  addedAt?: number; // 加入时间
}

export interface SubtitleItem {
  start: number;
  end: number;
  text: string;
  words: WordStatus[];
}

export interface UserWordDatabase {
  knownWords: Set<string>; // 用户标记的已知单词
  customWords: Set<string>; // 用户自定义添加的单词
}

// 存储键名
export const STORAGE_KEYS = {
  KNOWN_WORDS: 'knownWords',
  CUSTOM_WORDS: 'customWords',
};
