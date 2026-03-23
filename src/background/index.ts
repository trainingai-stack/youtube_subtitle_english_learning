chrome.runtime.onInstalled.addListener(() => {
  console.log('YouTube 字幕英语学习插件已安装');
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_WORD_STATUS') {
    chrome.storage.local.get(['knownWords', 'customWords'], (result) => {
      const knownWords = result.knownWords || [];
      const customWords = result.customWords || [];
      sendResponse({
        knownWords: knownWords,  // 直接返回数组，content script 会转换为 Set
        customWords: customWords
      });
    });
    return true;
  }
  
  if (message.type === 'ADD_KNOWN_WORD') {
    chrome.storage.local.get(['knownWords'], (result) => {
      const knownWords = new Set(result.knownWords || []);
      knownWords.add(message.word.toLowerCase());
      chrome.storage.local.set({ knownWords: Array.from(knownWords) });
      sendResponse({ success: true });
    });
    return true;
  }
  
  if (message.type === 'ADD_CUSTOM_WORD') {
    chrome.storage.local.get(['customWords'], (result) => {
      const customWords = new Set(result.customWords || []);
      customWords.add(message.word.toLowerCase());
      chrome.storage.local.set({ customWords: Array.from(customWords) });
      sendResponse({ success: true });
    });
    return true;
  }
  
  if (message.type === 'ADD_MULTIPLE_KNOWN_WORDS') {
    chrome.storage.local.get(['knownWords'], (result) => {
      const knownWords = new Set(result.knownWords || []);
      message.words.forEach((word: string) => {
        const cleaned = word.toLowerCase().replace(/[^a-z']/g, '');
        if (cleaned) {
          knownWords.add(cleaned);
        }
      });
      chrome.storage.local.set({ knownWords: Array.from(knownWords) });
      sendResponse({ success: true, count: message.words.length });
    });
    return true;
  }
});
