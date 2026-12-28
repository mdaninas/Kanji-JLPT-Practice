import { useState } from 'react';
import { LEVEL_LABEL_BY_VALUE } from '../constants.js';
import { formatReadings, getKanjiMeanings } from '../utils.js';
import { Icon } from './Icon.jsx';

const DAY_MS = 24 * 60 * 60 * 1000;

export function KanjiSpotlight({
  t,
  language,
  kanjiList,
  selectedSet,
  canPickMore,
  onToggleKanji,
  onOpenStrokeOrder,
}) {
  // Same kanji all day, until the learner asks for another one
  const [position, setPosition] = useState(() => Math.floor(Date.now() / DAY_MS) * 37);
  const kanji = kanjiList[position % kanjiList.length];
  if (!kanji) return <div className="spotlight hangingScroll" aria-hidden="true" />;

  const isSelected = selectedSet.has(kanji.character);
  const pickLabel = t(isSelected ? 'removeKanjiLabel' : 'addKanjiLabel', { kanji: kanji.character });
  const readings = [kanji.onReadings, kanji.kunReadings]
    .filter((list) => list.length > 0)
    .map((list) => formatReadings(list, 2))
    .join(' · ');

  function showAnother() {
    setPosition((current) => current + 1 + Math.floor(Math.random() * (kanjiList.length - 1)));
  }

  return (
    <section className={`spotlight hangingScroll level-${kanji.jlpt}`} aria-label={t('spotlightLabel')}>
      <span className="spotlightGlyph" key={kanji.character} lang="ja">{kanji.character}</span>
      <div className="spotlightInfo" key={`info-${kanji.character}`}>
        <small>{t('spotlightLabel')} · {LEVEL_LABEL_BY_VALUE[kanji.jlpt]}</small>
        <h2>{getKanjiMeanings(kanji, language).slice(0, 2).join(', ') || t('fallbackMeaning')}</h2>
        <span className="spotlightReadings" lang="ja">{readings}</span>
      </div>
      <div className="spotlightActions">
        <button
          type="button"
          className="spotlightPick"
          onClick={() => onToggleKanji(kanji.character)}
          disabled={!isSelected && !canPickMore}
          aria-label={pickLabel}
          title={pickLabel}
        >
          <Icon name={isSelected ? 'check' : 'plus'} />
        </button>
        <button
          type="button"
          onClick={() => onOpenStrokeOrder(kanji.character)}
          aria-label={t('strokeOrder')}
          title={t('strokeOrder')}
        >
          <Icon name="pen" />
        </button>
        <button
          type="button"
          onClick={showAnother}
          disabled={kanjiList.length < 2}
          aria-label={t('spotlightNext')}
          title={t('spotlightNext')}
        >
          <Icon name="shuffle" />
        </button>
      </div>
    </section>
  );
}
