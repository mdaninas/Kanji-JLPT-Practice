import { beforeEach, describe, expect, it, vi } from 'vitest';

const parse = vi.hoisted(() => vi.fn());
vi.mock('@anthropic-ai/sdk', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, default: class { messages = { parse }; } };
});

import { generateKanjiReadingQuiz, selectTargetWords } from '../kanjiReadingQuiz.js';

const deck = [
  { kanji: '日', vocab: [{ word: '日本', reading: 'にほん' }, { word: '毎日', reading: 'まいにち' }] },
  { kanji: '水', vocab: [{ word: '水', reading: 'みず' }] },
];

function reply(questions) {
  parse.mockResolvedValue({
    stop_reason: 'end_turn',
    content: [],
    parsed_output: {
      quiz_title: 'クイズ',
      questions: questions.map((question) => ({
        sentence_before: '',
        sentence_after: 'がすきです。',
        sentence_translation: 'x',
        short_explanation: '',
        other_valid_readings: [],
        distractors: [],
        ...question,
      })),
    },
  });
}

describe('generated quiz content', () => {
  beforeEach(() => parse.mockReset());

  it('never offers another correct reading as a wrong choice', async () => {
    reply([
      // Known to the dataset, even when Claude does not declare it
      { target_vocab: '日本', distractors: ['にっぽん', 'ひほん', 'にちほん', 'ひもと'] },
      // Declared by Claude only
      { target_vocab: '水', other_valid_readings: ['すい'], distractors: ['すい', 'みす', 'みつ', 'もず'] },
    ]);
    const { questions } = await generateKanjiReadingQuiz({ deck, questionCount: 2 });
    const choicesFor = (word) => Object.values(questions.find((q) => q.target_vocab === word).choices).sort();
    expect(choicesFor('日本')).toEqual(['にほん', 'ひほん', 'にちほん', 'ひもと'].sort());
    expect(choicesFor('水')).toEqual(['みず', 'みす', 'みつ', 'もず'].sort());
    questions.forEach((question) => {
      expect(question.choices[question.answer]).toBe(question.answer_reading);
      expect(question).not.toHaveProperty('distractors');
    });
  });

  it.each([
    ['明日', 'あした', '日', 'みょうにち'],
    ['大人', 'おとな', '人', 'だいにん'],
    ['一日', 'いちにち', '日', 'ついたち'],
  ])('drops the other reading of %s that Claude did not declare', async (word, reading, kanji, other) => {
    reply([{ target_vocab: word, distractors: [other, 'あいう', 'かきく', 'さしす'] }]);
    const { questions } = await generateKanjiReadingQuiz({ deck: [{ kanji, vocab: [{ word, reading }] }], questionCount: 1 });
    expect(Object.values(questions[0].choices)).toContain(reading);
    expect(Object.values(questions[0].choices)).not.toContain(other);
  });

  it('keeps a natural sentence that uses only the target word', async () => {
    reply([{ target_vocab: '水', sentence_before: 'つめたい', sentence_after: 'をのみます。', sentence_translation: 'Minum air dingin.', distractors: ['みす', 'みつ', 'もず'] }]);
    const { questions } = await generateKanjiReadingQuiz({ deck: [deck[1]], questionCount: 1 });
    expect(questions[0]).toMatchObject({
      sentence_before: 'つめたい',
      sentence_target: '水',
      sentence_after: 'をのみます。',
      sentence_translation: 'Minum air dingin.',
      sentence_vocab_words: ['水'],
    });
  });

  it('names every target word in the prompt', async () => {
    reply(['日本', '毎日', '水'].map((word) => ({ target_vocab: word, distractors: ['あい', 'うえ', 'えき'] })));
    const { questions } = await generateKanjiReadingQuiz({ deck, questionCount: 10 });
    expect(questions).toHaveLength(3);
    expect(parse.mock.calls[0][0].messages[0].content).toContain('exactly 3 questions: one for each of these target words, in this order: ["日本","水","毎日"]');
  });
});

describe('selectTargetWords', () => {
  it('takes turns between kanji and skips words they share', () => {
    const shared = [
      { kanji: '一', vocab: [{ word: '一日' }, { word: '一人' }, { word: '一つ' }] },
      { kanji: '日', vocab: [{ word: '一日' }, { word: '毎日' }] },
    ];
    expect(selectTargetWords(shared, 10)).toEqual(['一日', '毎日', '一人', '一つ']);
    expect(selectTargetWords(shared, 3)).toEqual(['一日', '毎日', '一人']);
  });
});
