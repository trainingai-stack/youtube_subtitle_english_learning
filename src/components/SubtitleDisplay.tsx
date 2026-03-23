import React from 'react';
import { WordStatus } from '../types';

interface SubtitleWordProps {
  word: WordStatus;
  onWordClick: (word: string) => void;
  onWordRightClick: (word: string, event: React.MouseEvent) => void;
}

const SubtitleWord: React.FC<SubtitleWordProps> = ({ word, onWordClick, onWordRightClick }) => {
  const getWordClassName = () => {
    const classes = ['subtitle-word'];
    if (word.isKnown) {
      classes.push('known');
    } else if (word.isPriority) {
      classes.push('priority');
    } else {
      classes.push('unknown');
    }
    return classes.join(' ');
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onWordClick(word.word);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onWordRightClick(word.word, e);
  };

  return (
    <span
      className={getWordClassName()}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      title={word.isKnown ? '已知单词' : (word.isPriority ? '高频词 - 点击学习' : '未知单词')}
    >
      {word.word}
    </span>
  );
};

interface SubtitleLineProps {
  words: WordStatus[];
  onWordClick: (word: string) => void;
  onWordRightClick: (word: string, event: React.MouseEvent) => void;
}

const SubtitleLine: React.FC<SubtitleLineProps> = ({ words, onWordClick, onWordRightClick }) => {
  return (
    <div className="subtitle-line">
      {words.map((word, index) => (
        <SubtitleWord
          key={`${word.word}-${index}`}
          word={word}
          onWordClick={onWordClick}
          onWordRightClick={onWordRightClick}
        />
      ))}
    </div>
  );
};

interface SubtitleDisplayProps {
  subtitles: WordStatus[][];
  onWordClick: (word: string) => void;
  onWordRightClick: (word: string, event: React.MouseEvent) => void;
  onMouseDown: (e: React.MouseEvent) => void;
  position: { left: string; top: string } | null;
  isDragging: boolean;
}

const SubtitleDisplay: React.FC<SubtitleDisplayProps> = ({
  subtitles,
  onWordClick,
  onWordRightClick,
  onMouseDown,
  position,
  isDragging
}) => {
  if (!subtitles || subtitles.length === 0 || !position) {
    return null;
  }

  return (
    <div
      className={`subtitle-container ${isDragging ? 'dragging' : ''}`}
      onMouseDown={onMouseDown}
      style={{
        position: 'absolute',
        left: position.left,
        top: position.top,
        zIndex: 9999,
      }}
    >
      {subtitles.map((lineWords, lineIndex) => (
        <SubtitleLine
          key={lineIndex}
          words={lineWords}
          onWordClick={onWordClick}
          onWordRightClick={onWordRightClick}
        />
      ))}
    </div>
  );
};

export default SubtitleDisplay;
