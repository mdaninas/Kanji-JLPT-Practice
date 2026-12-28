import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  DEFAULT_QUIZ_MODEL,
  isSupportedQuizModel,
  LEVEL_LABEL_BY_VALUE,
  LEVELS,
  MAX_SELECTED_KANJI,
  migrateQuizModelId,
  SUPPORTED_LANGUAGES,
} from './constants.js';
import { DEFAULT_LANGUAGE, normalizeLanguage } from './languages.js';
import { useKanjiData } from './hooks/useKanjiData.js';
import { usePersistedState } from './hooks/usePersistedState.js';
import { useProgress } from './hooks/useProgress.js';
import { useQuizCache } from './hooks/useQuizCache.js';
import { useStudyStats } from './hooks/useStudyStats.js';
import { useTheme } from './hooks/useTheme.js';
import { useVocabData } from './hooks/useVocabData.js';
import {
  buildKanjiSearchEntry,
  formatText,
  getKanjiMeanings,
  KANJI_SORT_MODES,
  normalizeSearchText,
  rankKanjiMatch,
  sampleItems,
  sortKanjiList,
  vocabSortForLevels,
} from './utils.js';
import { withViewTransition } from './viewTransition.js';

import { DeckPanel } from './components/DeckPanel.jsx';
import { FlashcardMode } from './components/FlashcardMode.jsx';
import { Icon } from './components/Icon.jsx';
import { HeroScene } from './components/HeroScene.jsx';
import { KanjiBreakdown } from './components/KanjiBreakdown.jsx';
import { KanjiHistory } from './components/KanjiHistory.jsx';
import { KanjiShelf } from './components/KanjiShelf.jsx';
import { KanjiSpotlight } from './components/KanjiSpotlight.jsx';
import { QuizSession } from './components/QuizSession.jsx';
import { VocabPreviewModal } from './components/VocabPreviewModal.jsx';
import { StatsDashboard } from './components/StatsDashboard.jsx';
import { StrokeOrder } from './components/StrokeOrder.jsx';

const VALID_LEVEL_VALUES = new Set(LEVELS.map((level) => level.value));

function validateSelectedLevels(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((level) => VALID_LEVEL_VALUES.has(level));
}

function validateSelectedKanji(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((character) => typeof character === 'string').slice(0, MAX_SELECTED_KANJI);
}

function validateOnlyWithVocab(value) {
  return typeof value === 'boolean' ? value : true;
}

function validateSortMode(value) {
  return Object.values(KANJI_SORT_MODES).includes(value) ? value : KANJI_SORT_MODES.default;
}

function validateQuizModel(value) {
  const model = migrateQuizModelId(value);
  return isSupportedQuizModel(model) ? model : DEFAULT_QUIZ_MODEL;
}

export default function App() {
  const [language, setLanguage] = usePersistedState('kanjiApp:language', DEFAULT_LANGUAGE, normalizeLanguage);
  const [selectedLevels, setSelectedLevels] = usePersistedState('kanjiApp:selectedLevels', [], validateSelectedLevels);
  const [selectedKanji, setSelectedKanji] = usePersistedState('kanjiApp:selectedKanji', [], validateSelectedKanji);
  const [onlyWithVocab, setOnlyWithVocab] = usePersistedState('kanjiApp:onlyWithVocab', true, validateOnlyWithVocab);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [preferredVocabLevels, setPreferredVocabLevels] = usePersistedState('kanjiApp:preferredVocabLevels', []);
  const [quizModel, setQuizModel] = usePersistedState('kanjiApp:quizModel', DEFAULT_QUIZ_MODEL, validateQuizModel);
  const [isVocabModalOpen, setIsVocabModalOpen] = useState(false);
  const [previewKanjiCharacter, setPreviewKanjiCharacter] = useState('');
  const [isFlashcardOpen, setIsFlashcardOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [strokeOrderKanji, setStrokeOrderKanji] = useState('');
  const [breakdownKanji, setBreakdownKanji] = useState('');
  const [sortMode, setSortMode] = usePersistedState('kanjiApp:sortMode', KANJI_SORT_MODES.default, validateSortMode);
  const [query, setQuery] = useState('');
  const { theme, toggleTheme } = useTheme();

  const t = useCallback((key, params) => formatText(language, key, params), [language]);

  const activeLevelValues = useMemo(
    () => (selectedLevels.length > 0 ? selectedLevels : LEVELS.map((l) => l.value)),
    [selectedLevels],
  );
  const activeLevelLabel =
    selectedLevels.length > 0
      ? selectedLevels.map((l) => LEVEL_LABEL_BY_VALUE[l]).join(', ')
      : t('allLevels');

  const { allKanji, currentKanji, isKanjiLoading, loadError: kanjiError, levelCounts } = useKanjiData(
    activeLevelValues,
    activeLevelLabel,
    language,
  );
  // The deck keeps its cards when the level filter changes, so their words stay loaded too
  const deckKanji = useMemo(() => {
    const byCharacter = new Map(allKanji.map((kanji) => [kanji.character, kanji]));
    return selectedKanji.map((character) => byCharacter.get(character)).filter(Boolean);
  }, [allKanji, selectedKanji]);
  const vocabLevelKey = LEVELS.map((level) => level.value)
    .filter((level) => activeLevelValues.includes(level) || deckKanji.some((kanji) => kanji.jlpt === level))
    .join(',');
  const vocabLevelValues = useMemo(() => vocabLevelKey.split(',').map(Number), [vocabLevelKey]);
  const { vocabByCharacter, isVocabLoading, vocabError } = useVocabData(language, vocabLevelValues);
  const {
    progress,
    recordResult,
    recordQuizResults,
    getProgressStats,
    getKanjiStatus,
    getDueKanji,
    replaceProgress,
  } = useProgress();
  const { stats, recordSession, reset: resetStats, replaceStats } = useStudyStats();
  const quizCache = useQuizCache();

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(normalizeSearchText(query)), 180);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const model = validateQuizModel(quizModel);
    if (model !== quizModel) {
      setQuizModel(model);
    }
  }, [quizModel, setQuizModel]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        withViewTransition(() => {
          setIsVocabModalOpen(false);
          setPreviewKanjiCharacter('');
          setIsFlashcardOpen(false);
          setIsStatsOpen(false);
          setStrokeOrderKanji('');
          setBreakdownKanji('');
        });
      }
    }
    if (isVocabModalOpen || previewKanjiCharacter || isFlashcardOpen || isStatsOpen || strokeOrderKanji || breakdownKanji) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
    return undefined;
  }, [isVocabModalOpen, previewKanjiCharacter, isFlashcardOpen, isStatsOpen, strokeOrderKanji, breakdownKanji]);

  // Drop selected characters that the collection does not contain
  useEffect(() => {
    if (isKanjiLoading || allKanji.length === 0) return;
    const knownKanji = new Set(allKanji.map((k) => k.character));
    setSelectedKanji((current) => {
      const available = current.filter((character) => knownKanji.has(character));
      return available.length === current.length ? current : available;
    });
  }, [allKanji, isKanjiLoading, setSelectedKanji]);

  useEffect(() => {
    if (selectedKanji.length === 0) {
      setIsVocabModalOpen(false);
      setPreviewKanjiCharacter('');
    }
  }, [selectedKanji]);

  useEffect(() => {
    if (previewKanjiCharacter && !selectedKanji.includes(previewKanjiCharacter)) {
      setPreviewKanjiCharacter('');
    }
  }, [previewKanjiCharacter, selectedKanji]);

  const vocabOptionsByKanji = useMemo(() => {
    const sorter = vocabSortForLevels(selectedLevels);
    const activeLevels = new Set(activeLevelValues);
    return new Map(
      currentKanji.map((kanji) => [
        kanji.character,
        (vocabByCharacter.get(kanji.character) || [])
          .filter((vocab) => activeLevels.has(vocab.level))
          .sort(sorter),
      ]),
    );
  }, [currentKanji, activeLevelValues, selectedLevels, vocabByCharacter]);

  const getVocabForKanji = (character) => vocabOptionsByKanji.get(character) || [];

  const selectedStudySet = deckKanji.map((kanji) => ({
    ...kanji,
    meanings: getKanjiMeanings(kanji, language),
    vocab: [...(vocabByCharacter.get(kanji.character) || [])].sort(vocabSortForLevels([kanji.jlpt])),
  }));

  const searchableKanji = useMemo(
    () => currentKanji.map((kanji) => buildKanjiSearchEntry(kanji, vocabOptionsByKanji.get(kanji.character))),
    [currentKanji, vocabOptionsByKanji],
  );

  const filteredKanji = useMemo(() => {
    const ranks = new Map();
    searchableKanji.forEach((entry) => {
      if (onlyWithVocab && !vocabOptionsByKanji.get(entry.kanji.character)?.length) return;
      const rank = rankKanjiMatch(entry, debouncedQuery);
      if (rank !== null) ranks.set(entry.kanji, rank);
    });
    // Sorting is stable, so the chosen order still holds within each rank
    return sortKanjiList([...ranks.keys()], sortMode)
      .sort((first, second) => ranks.get(first) - ranks.get(second));
  }, [searchableKanji, debouncedQuery, sortMode, onlyWithVocab, vocabOptionsByKanji]);

  const selectedSet = new Set(selectedKanji);
  const canPickMore = selectedKanji.length < MAX_SELECTED_KANJI;
  const canOpenVocabPicker = selectedStudySet.length > 0 && !isVocabLoading;
  const previewKanji = selectedStudySet.find((k) => k.character === previewKanjiCharacter);
  const randomPool = filteredKanji.filter((kanji) => getVocabForKanji(kanji.character).length > 0);
  const dueKanji = getDueKanji(currentKanji.map((kanji) => kanji.character));
  const themeLabel = theme === 'dark' ? t('themeToLight') : t('themeToDark');

  function handleLevelToggle(level) {
    setSelectedLevels((current) =>
      current.includes(level)
        ? current.filter((item) => item !== level)
        : [...current, level].sort((a, b) => b - a),
    );
  }

  function toggleKanji(character) {
    setSelectedKanji((current) => {
      if (current.includes(character)) return current.filter((item) => item !== character);
      if (current.length >= MAX_SELECTED_KANJI) return current;
      return [...current, character];
    });
  }

  function pickRandomKanji() {
    if (randomPool.length === 0) return;
    setSelectedKanji(sampleItems(randomPool, MAX_SELECTED_KANJI).map((kanji) => kanji.character));
  }

  function loadDueReviewQueue() {
    if (dueKanji.length === 0) return;
    setSelectedKanji(dueKanji.slice(0, MAX_SELECTED_KANJI));
  }

  function openQuizSetup() {
    setPreviewKanjiCharacter('');
    setIsVocabModalOpen(true);
  }

  const loadError = kanjiError || vocabError;

  return (
    <>
      <header className="siteHeader">
        <div className="topBar appShell">
          <a className="brandBlock" href="#study-home">
            <img className="brandMark" src="/kanji-study-logo.png" width="40" height="40" alt="" />
            JLPT Atlas
          </a>
          <nav className="topNav" aria-label={t('primaryNav')}>
            <a className="topNavItem collectionNav" href="#kanjiShelfSection">
              <Icon name="torii" size={24} />
              {t('collectionNav')}
            </a>
            <button
              type="button"
              className="topNavItem"
              onClick={() => setIsFlashcardOpen(true)}
              disabled={selectedStudySet.length === 0}
              title={selectedStudySet.length === 0 ? t('flashcardNeedsSet') : undefined}
            >
              <Icon name="fan" size={24} />
              {t('flashcards')}
            </button>
            <button
              type="button"
              className="topNavItem"
              onClick={openQuizSetup}
              disabled={!canOpenVocabPicker}
              title={selectedStudySet.length === 0 ? t('quizNeedsSet') : undefined}
            >
              <Icon name="brush" size={24} />
              {t('quizNav')}
            </button>
            <button type="button" className="topNavItem" onClick={() => setIsStatsOpen(true)}>
              <Icon name="fuji" size={24} />
              {t('statsButton')}
            </button>
          </nav>
          <div className="topActions">
            <label className="languagePicker">
              <Icon name="globe" size={16} />
              <span className="visuallyHidden">{t('language')}</span>
              <select value={language} onChange={(event) => setLanguage(event.target.value)}>
                {SUPPORTED_LANGUAGES.map((item) => (
                  <option key={item.value} value={item.value} lang={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <Icon name="chevronDown" size={13} />
            </label>
            <button
              type="button"
              className="iconButton themeToggle"
              onClick={() => withViewTransition(toggleTheme)}
              aria-label={themeLabel}
              aria-pressed={theme === 'dark'}
              title={themeLabel}
            >
              <Icon name="lantern" size={22} />
            </button>
          </div>
        </div>
      </header>

      <main className="studyPage" id="study-home">
        <section className="studyHero" aria-labelledby="study-title">
          <HeroScene />
          <div className="heroContent appShell">
            <h1 id="study-title">{t('heroTitle')} <span>{t('heroSubject')}</span></h1>
            <p>{t('subtitle')}</p>
            <a className="primaryButton heroLink" href="#kanjiShelfSection">
              {t('browseKanji')}
              <Icon name="arrowDown" size={17} />
            </a>
          </div>
        </section>

        <div className="questBoard appShell">
          <KanjiShelf
            t={t}
            language={language}
            activeLevelLabel={activeLevelLabel}
            selectedLevels={selectedLevels}
            levelCounts={levelCounts}
            onToggleLevel={handleLevelToggle}
            onClearLevels={() => setSelectedLevels([])}
            filteredKanji={filteredKanji}
            selectedSet={selectedSet}
            canPickMore={canPickMore}
            isKanjiLoading={isKanjiLoading}
            isVocabLoading={isVocabLoading}
            loadError={loadError}
            query={query}
            sortMode={sortMode}
            onSortChange={setSortMode}
            onQueryChange={setQuery}
            onToggleKanji={toggleKanji}
            randomCount={Math.min(randomPool.length, MAX_SELECTED_KANJI)}
            onPickRandom={pickRandomKanji}
            dueCount={dueKanji.length}
            onLoadDueReview={loadDueReviewQueue}
            onlyWithVocab={onlyWithVocab}
            onToggleOnlyWithVocab={() => setOnlyWithVocab((current) => !current)}
            getVocabForKanji={getVocabForKanji}
            getKanjiStatus={getKanjiStatus}
          />

          <DeckPanel
            t={t}
            selectedStudySet={selectedStudySet}
            canOpenVocabPicker={canOpenVocabPicker}
            onOpenVocabPicker={openQuizSetup}
            onOpenPreview={(character) => {
              setIsVocabModalOpen(false);
              setPreviewKanjiCharacter(character);
            }}
            onClearDeck={() => setSelectedKanji([])}
            onToggleKanji={toggleKanji}
            onOpenFlashcard={() => setIsFlashcardOpen(true)}
            onOpenStrokeOrder={(character) => setStrokeOrderKanji(character)}
            onOpenBreakdown={(character) => setBreakdownKanji(character)}
            getProgressStats={getProgressStats}
            getKanjiStatus={getKanjiStatus}
          />
        </div>

        <div className="storyBand">
          <div className="storyGrid appShell">
            <KanjiSpotlight
              t={t}
              language={language}
              kanjiList={currentKanji}
              selectedSet={selectedSet}
              canPickMore={canPickMore}
              onToggleKanji={toggleKanji}
              onOpenStrokeOrder={setStrokeOrderKanji}
            />
            <KanjiHistory language={language} />
          </div>
        </div>
      </main>

      <footer className="appFooter appShell">
        <small className="appCopyright">© 2026 Muhammad Dani Nasution</small>
        <small>{t('dataAttribution')}</small>
        {language === 'zh-Hans' && (
          <small>
            {' '}
            <a href="/chinese-data-notice.txt">中文释义取自 Tomoshi (Y1Z)、JMdict 与 KANJIDIC2（CC BY-SA 4.0）。</a>
          </small>
        )}
        {(language === 'tl' || language === 'vi') && (
          <small>
            {' '}
            <a href="/tagalog-vietnamese-data-notice.txt">{t('studyDataAttribution')}</a>
          </small>
        )}
      </footer>

      <QuizSession
        isOpen={isVocabModalOpen}
        onOpen={openQuizSetup}
        onClose={() => withViewTransition(() => setIsVocabModalOpen(false))}
        t={t}
        language={language}
        selectedStudySet={selectedStudySet}
        isVocabLoading={isVocabLoading}
        preferredVocabLevels={preferredVocabLevels}
        onPreferredVocabLevelsChange={setPreferredVocabLevels}
        quizModel={quizModel}
        onQuizModelChange={setQuizModel}
        onRecordQuizResults={recordQuizResults}
        onRecordSession={recordSession}
        quizCache={quizCache}
      />

      {isStatsOpen && (
        <StatsDashboard
          t={t}
          stats={stats}
          onReset={() => {
            resetStats();
            replaceProgress({});
            quizCache.clear();
            setIsStatsOpen(false);
          }}
          onClearQuizCache={() => quizCache.clear()}
          onExport={() => {
            const payload = {
              schemaVersion: 1,
              exportedAt: new Date().toISOString(),
              progress,
              stats,
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], {
              type: 'application/json',
            });
            const url = URL.createObjectURL(blob);
            const pad = (n) => String(n).padStart(2, '0');
            const now = new Date();
            const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
            const link = document.createElement('a');
            link.href = url;
            link.download = `kanji-progress-${date}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          }}
          onImport={(parsed) => {
            replaceProgress(parsed.progress || {});
            replaceStats(parsed.stats || {});
          }}
          onClose={() => withViewTransition(() => setIsStatsOpen(false))}
        />
      )}

      {strokeOrderKanji && (
        <StrokeOrder
          t={t}
          character={strokeOrderKanji}
          onClose={() => withViewTransition(() => setStrokeOrderKanji(''))}
        />
      )}

      {breakdownKanji && (
        <KanjiBreakdown
          t={t}
          character={breakdownKanji}
          onClose={() => withViewTransition(() => setBreakdownKanji(''))}
        />
      )}

      {previewKanji && (
        <VocabPreviewModal
          t={t}
          previewKanji={previewKanji}
          onClose={() => withViewTransition(() => setPreviewKanjiCharacter(''))}
        />
      )}

      {isFlashcardOpen && selectedStudySet.length > 0 && (
        <FlashcardMode
          t={t}
          studySet={selectedStudySet}
          onClose={() => withViewTransition(() => setIsFlashcardOpen(false))}
          onRecordResult={recordResult}
          onRecordSession={recordSession}
        />
      )}
    </>
  );
}
