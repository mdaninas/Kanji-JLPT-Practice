// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FlashcardMode } from '../../components/FlashcardMode.jsx';

const card = (character, jlpt) => ({
  character, jlpt, meanings: ['meaning'], onReadings: [], kunReadings: [], strokeCount: 1,
});

function open() {
  const props = {
    t: (key) => key,
    studySet: [card('日', 5), card('会', 4)],
    onClose: vi.fn(),
    onRecordResult: vi.fn(),
    onRecordSession: vi.fn(),
  };
  return { ...props, ...render(createElement(FlashcardMode, props)) };
}

const flip = () => fireEvent.click(screen.getByRole('button', { name: 'flashcardFront' }));
const answer = (name) => fireEvent.click(screen.getByText(name).closest('button'));

describe('FlashcardMode', () => {
  afterEach(cleanup);

  it('records one session when the last card is answered', () => {
    const { onRecordSession, unmount } = open();
    flip();
    answer('flashcardGotIt');
    expect(onRecordSession).not.toHaveBeenCalled();
    flip();
    answer('flashcardPractice');
    unmount();

    expect(onRecordSession).toHaveBeenCalledTimes(1);
    expect(onRecordSession).toHaveBeenCalledWith(
      [{ id: '日', answer: true, jlpt: 5 }, { id: '会', answer: true, jlpt: 4 }],
      { 日: true, 会: false },
    );
  });

  it('records the answered cards when closed early, and nothing when none were answered', () => {
    const first = open();
    flip();
    answer('flashcardGotIt');
    first.unmount();
    expect(first.onRecordSession).toHaveBeenCalledWith([{ id: '日', answer: true, jlpt: 5 }], { 日: true });

    const second = open();
    second.unmount();
    expect(second.onRecordSession).not.toHaveBeenCalled();
  });

  it('leaves Enter and Space to a focused button', () => {
    open();
    flip();
    const gotIt = screen.getByText('flashcardGotIt').closest('button');
    expect(fireEvent.keyDown(gotIt, { key: 'Enter' })).toBe(true);
    expect(fireEvent.keyDown(gotIt, { key: ' ' })).toBe(true);
  });

  it('returns focus to the card after an answer', () => {
    open();
    flip();
    answer('flashcardGotIt');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'flashcardFront' }));
  });
});
