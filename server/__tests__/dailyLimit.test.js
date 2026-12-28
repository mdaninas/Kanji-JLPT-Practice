import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const create = vi.fn();
vi.mock('@anthropic-ai/sdk', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, default: class { messages = { parse: create }; } };
});

const validDeck = [{ kanji: '日', vocab: [{ word: '日本', reading: 'にほん' }] }];

describe('daily quiz quota', () => {
  let app;

  beforeEach(async () => {
    vi.resetModules();
    vi.stubEnv('QUIZ_DAILY_LIMIT', '2');
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-key');
    vi.stubEnv('VERCEL', undefined);
    vi.stubEnv('UPSTASH_REDIS_REST_URL', undefined);
    vi.stubEnv('TURNSTILE_SECRET_KEY', undefined);
    create.mockReset();
    create.mockResolvedValue({
      stop_reason: 'end_turn',
      content: [],
      parsed_output: { quiz_title: 'q', questions: [{ target_vocab: '日本', distractors: ['あい', 'うえ', 'えき'] }] },
    });
    ({ app } = await import('../app.js'));
  });

  afterEach(() => vi.unstubAllEnvs());

  function post(deck, ip) {
    return app.request('/api/generate-reading-quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-real-ip': ip },
      body: JSON.stringify({ deck }),
    });
  }

  it('spends the quota only on requests that reach Claude', async () => {
    // Invalid decks, including ones past the per-IP limit
    const rejected = [];
    for (let index = 0; index < 12; index += 1) rejected.push((await post([], '1.1.1.1')).status);
    expect(rejected.slice(0, 10).every((status) => status === 400)).toBe(true);
    expect(rejected.slice(10)).toEqual([429, 429]);

    expect((await post(validDeck, '2.2.2.2')).status).toBe(200);
    expect((await post(validDeck, '3.3.3.3')).status).toBe(200);

    const blocked = await post(validDeck, '4.4.4.4');
    expect(blocked.status).toBe(429);
    expect((await blocked.json()).code).toBe('daily_limit_exceeded');
    expect(create).toHaveBeenCalledTimes(2);
  });
});
