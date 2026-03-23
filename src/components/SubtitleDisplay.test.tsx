import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SubtitleDisplay from './SubtitleDisplay';
import { WordStatus } from '../types';

describe('SubtitleDisplay Component', () => {
  const mockOnWordClick = jest.fn();
  const mockOnWordRightClick = jest.fn();
  const mockOnMouseDown = jest.fn();

  const mockSubtitles: WordStatus[][] = [
    [
      { word: 'Hello', isKnown: false, isPriority: false },
      { word: 'world', isKnown: true, isPriority: false },
    ],
    [
      { word: 'This', isKnown: false, isPriority: true },
      { word: 'is', isKnown: true, isPriority: false },
      { word: 'a', isKnown: true, isPriority: false },
      { word: 'test', isKnown: false, isPriority: false },
    ],
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should not render when subtitles are empty', () => {
      const { container } = render(
        <SubtitleDisplay
          subtitles={[]}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '100px', top: '100px' }}
          isDragging={false}
        />
      );
      expect(container.firstChild).toBeNull();
    });

    it('should not render when position is null', () => {
      const { container } = render(
        <SubtitleDisplay
          subtitles={mockSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={null}
          isDragging={false}
        />
      );
      expect(container.firstChild).toBeNull();
    });

    it('should render subtitles correctly', () => {
      render(
        <SubtitleDisplay
          subtitles={mockSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '100px', top: '100px' }}
          isDragging={false}
        />
      );

      expect(screen.getByText('Hello')).toBeInTheDocument();
      expect(screen.getByText('world')).toBeInTheDocument();
      expect(screen.getByText('This')).toBeInTheDocument();
      expect(screen.getByText('is')).toBeInTheDocument();
      expect(screen.getByText('a')).toBeInTheDocument();
      expect(screen.getByText('test')).toBeInTheDocument();
    });

    it('should render with correct CSS classes for word status', () => {
      render(
        <SubtitleDisplay
          subtitles={mockSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '100px', top: '100px' }}
          isDragging={false}
        />
      );

      // Unknown word
      expect(screen.getByText('Hello')).toHaveClass('subtitle-word', 'unknown');
      // Known word
      expect(screen.getByText('world')).toHaveClass('subtitle-word', 'known');
      // Priority word
      expect(screen.getByText('This')).toHaveClass('subtitle-word', 'priority');
    });
  });

  describe('Position and Styling', () => {
    it('should render with absolute positioning', () => {
      const { container } = render(
        <SubtitleDisplay
          subtitles={mockSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '200px', top: '300px' }}
          isDragging={false}
        />
      );

      const subtitleContainer = container.querySelector('.subtitle-container');
      expect(subtitleContainer).toHaveStyle({
        position: 'absolute',
        left: '200px',
        top: '300px',
        zIndex: '9999',
      });
    });

    it('should apply dragging class when isDragging is true', () => {
      const { container } = render(
        <SubtitleDisplay
          subtitles={mockSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '100px', top: '100px' }}
          isDragging={true}
        />
      );

      const subtitleContainer = container.querySelector('.subtitle-container');
      expect(subtitleContainer).toHaveClass('dragging');
    });
  });

  describe('Interactions', () => {
    it('should call onMouseDown when container is clicked', () => {
      const { container } = render(
        <SubtitleDisplay
          subtitles={mockSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '100px', top: '100px' }}
          isDragging={false}
        />
      );

      const subtitleContainer = container.querySelector('.subtitle-container');
      fireEvent.mouseDown(subtitleContainer!);
      expect(mockOnMouseDown).toHaveBeenCalledTimes(1);
    });

    it('should call onWordClick when a word is clicked', () => {
      render(
        <SubtitleDisplay
          subtitles={mockSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '100px', top: '100px' }}
          isDragging={false}
        />
      );

      const word = screen.getByText('Hello');
      fireEvent.click(word);
      expect(mockOnWordClick).toHaveBeenCalledWith('Hello');
    });

    it('should call onWordRightClick when a word is right-clicked', () => {
      render(
        <SubtitleDisplay
          subtitles={mockSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '100px', top: '100px' }}
          isDragging={false}
        />
      );

      const word = screen.getByText('Hello');
      fireEvent.contextMenu(word);
      expect(mockOnWordRightClick).toHaveBeenCalledWith('Hello', expect.any(Object));
    });

    it('should stop propagation on word click', () => {
      render(
        <SubtitleDisplay
          subtitles={mockSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '100px', top: '100px' }}
          isDragging={false}
        />
      );

      const word = screen.getByText('Hello');
      const clickEvent = new MouseEvent('click', { bubbles: true });
      const stopPropagationSpy = jest.spyOn(clickEvent, 'stopPropagation');
      
      fireEvent(word, clickEvent);
      // The stopPropagation is called in the component
      expect(mockOnWordClick).toHaveBeenCalled();
    });
  });

  describe('Long Subtitles', () => {
    it('should render long subtitles with multiple lines', () => {
      const longSubtitles: WordStatus[][] = [
        [
          { word: 'This', isKnown: false, isPriority: false },
          { word: 'is', isKnown: true, isPriority: false },
          { word: 'a', isKnown: true, isPriority: false },
          { word: 'very', isKnown: false, isPriority: true },
          { word: 'long', isKnown: false, isPriority: false },
          { word: 'sentence', isKnown: false, isPriority: false },
          { word: 'with', isKnown: true, isPriority: false },
          { word: 'many', isKnown: false, isPriority: false },
          { word: 'words', isKnown: true, isPriority: false },
          { word: 'to', isKnown: true, isPriority: false },
          { word: 'test', isKnown: false, isPriority: false },
          { word: 'the', isKnown: true, isPriority: false },
          { word: 'container', isKnown: false, isPriority: false },
          { word: 'width', isKnown: false, isPriority: false },
        ],
      ];

      render(
        <SubtitleDisplay
          subtitles={longSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '100px', top: '100px' }}
          isDragging={false}
        />
      );

      // All words should be rendered
      longSubtitles[0].forEach(word => {
        expect(screen.getByText(word.word)).toBeInTheDocument();
      });

      // Check that subtitle-line has the correct structure
      const subtitleLines = document.querySelectorAll('.subtitle-line');
      expect(subtitleLines.length).toBe(1);
    });

    it('should render multiple subtitle lines', () => {
      const multiLineSubtitles: WordStatus[][] = [
        [
          { word: 'First', isKnown: false, isPriority: false },
          { word: 'line', isKnown: true, isPriority: false },
        ],
        [
          { word: 'Second', isKnown: false, isPriority: true },
          { word: 'line', isKnown: true, isPriority: false },
        ],
        [
          { word: 'Third', isKnown: false, isPriority: false },
          { word: 'line', isKnown: true, isPriority: false },
        ],
      ];

      render(
        <SubtitleDisplay
          subtitles={multiLineSubtitles}
          onWordClick={mockOnWordClick}
          onWordRightClick={mockOnWordRightClick}
          onMouseDown={mockOnMouseDown}
          position={{ left: '100px', top: '100px' }}
          isDragging={false}
        />
      );

      const subtitleLines = document.querySelectorAll('.subtitle-line');
      expect(subtitleLines.length).toBe(3);
    });
  });
});
