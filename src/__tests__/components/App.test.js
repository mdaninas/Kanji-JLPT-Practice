// @vitest-environment jsdom
import { fireEvent, render, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { expect, it, vi } from 'vitest';
import App from '../../App.jsx';

it('keeps the deck and its words when the level filter changes', async () => {
  window.matchMedia ??= vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  localStorage.setItem('kanjiApp:selectedLevels', '[5]');
  localStorage.setItem('kanjiApp:selectedKanji', '["食"]');
  const { container } = render(createElement(App));
  const levelButton = (name) => [...container.querySelectorAll('.levelBlocks button')]
    .find((button) => button.textContent.startsWith(name));
  const deckWords = () => container.querySelector('.deckVocabCount')?.textContent;

  await waitFor(() => expect(deckWords()).toMatch(/[1-9]/), { timeout: 5000 });
  fireEvent.click(levelButton('N4'));
  fireEvent.click(levelButton('N5'));

  await waitFor(() => expect(container.querySelector('.kanjiTile.level-4')).toBeTruthy(), { timeout: 5000 });
  expect(container.querySelector('.kanjiTile.level-5')).toBeNull();
  expect(container.querySelector('.deckGlyph').textContent).toBe('食');
  expect(deckWords()).toMatch(/[1-9]/);
});
