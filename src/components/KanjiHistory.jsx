import { getKanjiHistory } from '../kanjiHistory.js';

export function KanjiHistory({ language }) {
  const { title, intro, eras } = getKanjiHistory(language);
  return (
    <section aria-labelledby="history-title">
      <div className="historyIntro">
        <h2 id="history-title">{title}</h2>
        <p>{intro}</p>
      </div>
      <ol className="historyList">
        {eras.map((era) => (
          <li key={era.name}>
            <span className="historyEra" lang="ja">{era.name}</span>
            <time>{era.year}</time>
            <h3>{era.title}</h3>
            <p>{era.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
