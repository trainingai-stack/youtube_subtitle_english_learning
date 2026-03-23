import React, { useEffect, useRef } from 'react';

interface ContextMenuProps {
  x: number;
  y: number;
  word: string;
  visible: boolean;
  onClose: () => void;
  onMarkAsKnown: (word: string) => void;
  onAddToDictionary: (word: string) => void;
  onCopySentence: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  word,
  visible,
  onClose,
  onMarkAsKnown,
  onAddToDictionary,
  onCopySentence,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (visible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  // 确保菜单不超出屏幕
  const menuStyle: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(x, window.innerWidth - 220),
    top: Math.min(y, window.innerHeight - 200),
    backgroundColor: '#1F2937',
    border: '1px solid #374151',
    borderRadius: '8px',
    padding: '8px 0',
    minWidth: '200px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)',
    zIndex: 10000,
  };

  const menuItemStyle: React.CSSProperties = {
    padding: '10px 16px',
    cursor: 'pointer',
    color: '#E5E7EB',
    fontSize: '14px',
    transition: 'background-color 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.backgroundColor = '#374151';
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.backgroundColor = 'transparent';
  };

  return (
    <div ref={menuRef} style={menuStyle}>
      <div style={{ ...menuItemStyle, borderBottom: '1px solid #374151', paddingBottom: '8px', marginBottom: '8px' }}>
        <span style={{ color: '#9CA3AF', fontSize: '12px' }}>当前单词:</span>
        <span style={{ color: '#F97316', fontWeight: 'bold' }}>{word}</span>
      </div>
      
      <div
        style={menuItemStyle}
        onClick={() => {
          onMarkAsKnown(word);
          onClose();
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <span>✓</span>
        <span>标记为已知单词</span>
      </div>
      
      <div
        style={menuItemStyle}
        onClick={() => {
          onAddToDictionary(word);
          onClose();
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <span>+</span>
        <span>添加到词典库</span>
      </div>
      
      <div
        style={menuItemStyle}
        onClick={() => {
          onCopySentence();
          onClose();
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <span>📋</span>
        <span>复制整句并标记所有单词</span>
      </div>
    </div>
  );
};

export default ContextMenu;
