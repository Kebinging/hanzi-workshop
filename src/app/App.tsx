import { useEffect, useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getSettings } from '../db/db';
import { ensureCards } from '../srs/controller';
import { content } from '../content';
import { HomeView } from './HomeView';
import { SessionView } from './SessionView';
import { DiagnosticView } from './DiagnosticView';
import { ProgressView } from './ProgressView';
import { SettingsView } from './SettingsView';
import { GrammarView } from './GrammarView';
import { setEffectPrefs, stopSpeaking } from '../ui/effects';
import { WordsView } from './WordsView';
import { TabBar, type Tab } from '../ui/kit';
import { ListeningView } from './ListeningView';
import { ReaderView, ReadingListView } from './ReadingView';

export type Route = 'home' | 'session' | 'quick' | 'flight' | 'words' | 'listen' | 'diagnostic' | 'progress' | 'settings' | 'grammar' | 'reading' | `read/${string}`;
const ROUTES: Route[] = ['home', 'session', 'quick', 'flight', 'words', 'listen', 'diagnostic', 'progress', 'settings', 'grammar', 'reading'];

function readHash(): Route {
  const r = location.hash.replace(/^#\/?/, '') as Route;
  if (r.startsWith('read/')) return r;
  return ROUTES.includes(r) ? r : 'home';
}

export function App() {
  const [route, setRoute] = useState<Route>(readHash);
  const settings = useLiveQuery(() => getSettings(), []);
  const isEmpty = useLiveQuery(async () => (await db.diagnostic.count()) === 0 && (await db.cards.count()) === 0, []);
  // Calibration has just saved its result; the query above catches up a moment later and must not send the learner back.
  const [calibrated, setCalibrated] = useState(false);
  const needsCalibration = isEmpty && !calibrated;

  useEffect(() => {
    const onHash = () => setRoute(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!settings) return;
    setEffectPrefs(settings);
    const el = document.documentElement;
    if (settings.theme === 'system') el.removeAttribute('data-theme');
    else el.setAttribute('data-theme', settings.theme);
    el.style.setProperty('--hanzi-size', `${settings.hanziSizePx}px`);
    // The phone's status bar matches the page.
    const paintBar = () => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(el).getPropertyValue('--bg').trim());
    paintBar();
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    dark.addEventListener('change', paintBar);
    return () => dark.removeEventListener('change', paintBar);
  }, [settings]);

  useEffect(() => stopSpeaking, [route]);

  /**
   * Going home unwinds the history instead of adding to it, so the phone's back button never reopens a finished
   * session or calibration. `d` counts the steps from home; without it (opened on another page) home replaces the page.
   */
  const go = (r: Route) => {
    const d = (history.state as { d?: number } | null)?.d ?? 0;
    const page = location.pathname + location.search;
    if (r === 'home') {
      if (d > 0) history.go(-d);
      else history.replaceState(null, '', page);
    } else if (r === 'reading' && route.startsWith('read/') && d > 1) history.back();
    else history.pushState({ d: route === 'home' || d > 0 ? d + 1 : 0 }, '', `${page}#/${r}`);
    setRoute(r);
    window.scrollTo(0, 0);
  };
  const home = () => go('home');

  // First run: send to calibration (as a route, so the results screen survives the data write).
  useEffect(() => {
    if (needsCalibration && route !== 'diagnostic') {
      history.replaceState(null, '', `${location.pathname}${location.search}#/diagnostic`);
      setRoute('diagnostic');
    }
    if (needsCalibration === false) void ensureCards(content);
  }, [needsCalibration, route]);

  if (needsCalibration === undefined) return null;
  if (needsCalibration && route !== 'diagnostic') return null;

  if (route.startsWith('read/')) return <ReaderView key={route} passageId={route.slice(5)} onBack={() => go('reading')} />;
  const tabs = (current: Tab, view: ReactNode) => <>{view}<TabBar current={current} onGo={go} /></>;
  switch (route) {
    case 'session': return <SessionView key="normal" mode="normal" onExit={home} />;
    case 'quick': return <SessionView key="quick" mode="quick" onExit={home} />;
    case 'words': return <WordsView onBack={home} />;
    case 'listen': return <ListeningView onExit={home} />;
    case 'flight': return <SessionView key="flight" mode="flight" onExit={home} />;
    case 'diagnostic': return <DiagnosticView onDone={() => { setCalibrated(true); home(); }} />;
    case 'progress': return tabs('progress', <ProgressView />);
    case 'settings': return <SettingsView onBack={home} onRecalibrate={() => go('diagnostic')} />;
    case 'grammar': return tabs('grammar', <GrammarView />);
    case 'reading': return tabs('reading', <ReadingListView onOpen={(id) => go(`read/${id}`)} />);
    default: return tabs('home', <HomeView go={go} />);
  }
}
