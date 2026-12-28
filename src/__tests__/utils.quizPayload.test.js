import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildQuizPayload,
  countPayloadVocab,
  dedupeQuizCandidates,
  getQuizCandidateKey,
  getVocabKey,
  isValidQuizCandidate,
  sampleItems,
  toLlmKanjiItem,
} from '../utils.js';

const kanji = (character, overrides = {}) => ({
  character,
  freq: 1,
  grade: 1,
  heisig: '',
  jlpt: 5,
  kunReadings: [],
  meanings: ['m'],
  onReadings: [],
  strokeCount: 0,
  ...overrides,
});

const vocab = (word, reading, overrides = {}) => ({
  id: `v-${word}`,
  level: 5,
  reading,
  translation: '',
  word,
  ...overrides,
});

describe('getVocabKey / getQuizCandidateKey', () => {
  const SEP = '\u0000';

  it('combines word and reading with the internal separator', () => {
    expect(getVocabKey(vocab('日本', 'にほん'))).toBe(`日本${SEP}にほん`);
  });

  it('combines kanji character with the vocab key', () => {
    expect(getQuizCandidateKey(kanji('日'), vocab('日本', 'にほん'))).toBe(
      `日${SEP}日本${SEP}にほん`,
    );
  });

  it('produces stable keys that dedupeQuizCandidates can rely on', () => {
    const a = getQuizCandidateKey(kanji('日'), vocab('日本', 'にほん'));
    const b = getQuizCandidateKey(kanji('日'), vocab('日本', 'にほん'));
    expect(a).toBe(b);
  });
});

describe('isValidQuizCandidate', () => {
  it('returns true when the vocab word contains the kanji character', () => {
    expect(isValidQuizCandidate(kanji('日'), vocab('日本', 'にほん'))).toBe(true);
  });

  it('returns false when the vocab word does not include the kanji character', () => {
    expect(isValidQuizCandidate(kanji('火'), vocab('日本', 'にほん'))).toBe(false);
  });

  it('returns false when kanji is missing', () => {
    expect(isValidQuizCandidate(undefined, vocab('日本', 'にほん'))).toBe(false);
    expect(isValidQuizCandidate({ character: '' }, vocab('日本', 'にほん'))).toBe(false);
  });

  it('returns false when vocab is missing word or reading', () => {
    expect(isValidQuizCandidate(kanji('日'), undefined)).toBe(false);
    expect(isValidQuizCandidate(kanji('日'), vocab('', 'にほん'))).toBe(false);
    expect(isValidQuizCandidate(kanji('日'), vocab('日本', ''))).toBe(false);
  });
});

describe('dedupeQuizCandidates', () => {
  it('drops invalid pairs', () => {
    const result = dedupeQuizCandidates([
      { kanji: kanji('火'), vocab: vocab('日本', 'にほん') },
      { kanji: kanji('日'), vocab: vocab('日本', 'にほん') },
    ]);
    expect(result).toHaveLength(1);
    expect(result[0].kanji.character).toBe('日');
  });

  it('removes duplicates keyed by kanji + vocab key, keeping the first occurrence', () => {
    const a = { kanji: kanji('日'), vocab: vocab('日本', 'にほん', { translation: 'first' }) };
    const b = { kanji: kanji('日'), vocab: vocab('日本', 'にほん', { translation: 'second' }) };
    const result = dedupeQuizCandidates([a, b]);
    expect(result).toHaveLength(1);
    expect(result[0].vocab.translation).toBe('first');
  });

  it('treats different readings of the same word as different candidates', () => {
    const result = dedupeQuizCandidates([
      { kanji: kanji('日'), vocab: vocab('日', 'ひ') },
      { kanji: kanji('日'), vocab: vocab('日', 'にち') },
    ]);
    expect(result).toHaveLength(2);
  });
});

describe('sampleItems', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns at most `amount` items', () => {
    const result = sampleItems([1, 2, 3, 4, 5], 3);
    expect(result).toHaveLength(3);
  });

  it('only returns elements drawn from the input array', () => {
    const input = [1, 2, 3, 4, 5];
    const result = sampleItems(input, 3);
    expect(result.every((item) => input.includes(item))).toBe(true);
  });
});

describe('buildQuizPayload', () => {
  it('sorts vocab deterministically per kanji', () => {
    const studySet = [kanji('日')];
    const randomVocabDeck = [{
      ...studySet[0],
      vocab: [
        vocab('日本', 'にほん'),
        vocab('毎日', 'まいにち'),
      ],
    }];

    const payload = buildQuizPayload({
      selectedStudySet: studySet,
      randomVocabDeck,
    });

    expect(payload[0].vocab.map((item) => item.word)).toEqual(['日本', '毎日']);
  });
});

describe('countPayloadVocab / toLlmKanjiItem', () => {
  it('counts vocab entries across kanji items', () => {
    const payload = [
      { vocab: [{ word: 'a' }, { word: 'b' }] },
      { vocab: [{ word: 'c' }] },
    ];
    expect(countPayloadVocab(payload)).toBe(3);
  });

  it('maps kanji and vocab into the LLM payload shape', () => {
    const item = toLlmKanjiItem(kanji('日'), [vocab('日本', 'にほん', { level: 5, translation: 'Japan' })]);
    expect(item.kanji).toBe('日');
    expect(item.vocab[0]).toMatchObject({ word: '日本', reading: 'にほん', translation: 'Japan' });
  });
});
