import { describe, expect, it } from 'vitest';
import { buildKanjiSearchEntry, normalizeSearchText, rankKanjiMatch } from '../utils.js';

const eat = {
  character: '食',
  meanings: ['eat', 'food'],
  localizedMeanings: { id: ['makan'] },
  kunReadings: ['く.う', 'た.べる', '-ぐい'],
  onReadings: ['ショク'],
};
const entry = buildKanjiSearchEntry(eat, [{ word: '食べ物', reading: 'たべもの' }]);
const rank = (query) => rankKanjiMatch(entry, normalizeSearchText(query));

describe('kanji search', () => {
  it('finds a dictionary reading with or without its marks, in either kana', () => {
    ['たべる', 'た.べる', 'タベル', 'しょく', 'ショク', 'ぐい', '食'].forEach((query) => {
      expect(rank(query), query).toBe(0);
    });
  });

  it('ranks partial matches and words after exact ones', () => {
    expect(rank('たべ')).toBe(1);
    expect(rank('makan')).toBe(1);
    expect(rank('食べ物')).toBe(2);
    expect(rank('たべもの')).toBe(2);
  });

  it('matches everything for an empty query and nothing for an unrelated one', () => {
    expect(rank('  ')).toBe(0);
    expect(rank('のむ')).toBeNull();
  });
});
