import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Footer } from './components/Footer';
import { AppView, Header, ThemeMode } from './components/Header';
import { HowItWorksPage } from './components/HowItWorksPage';
import { JudgeBanner } from './components/JudgeBanner';
import { LandingPage } from './components/LandingPage';
import { MatchCard } from './components/MatchCard';
import { PublicFeed } from './components/PublicFeed';
import { ReportItemForm } from './components/ReportItemForm';
import { SecurityCenter } from './components/SecurityCenter';
import { VerificationModal } from './components/VerificationModal';
import { findCandidateMatches, MatchPipelineResult } from './engine/matchingEngine';
import { toPublicItemDTO } from './engine/verificationAgent';
import { ItemSubmission, PublicItemDTO, ReportType, StoredItem } from './schemas/itemSchemas';
import { getStoredItems, resetDemoDatabase, saveItem } from './services/storageService';

const VALID_VIEWS: readonly AppView[] = ['landing', 'intake', 'vault', 'how-it-works', 'security'];

function parseHashView(): AppView {
  const hash = window.location.hash.replace('#', '') as AppView;
  return VALID_VIEWS.includes(hash) ? hash : 'landing';
}

export function App() {
  const reducedMotion = Boolean(useReducedMotion());
  const [items, setItems] = useState<StoredItem[]>(() => getStoredItems());
  const [activeView, setActiveView] = useState<AppView>(() => parseHashView());
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [intakeMode, setIntakeMode] = useState<ReportType>('LOST');
  const [autoFillNonce, setAutoFillNonce] = useState(0);
  const [autoFillVariant, setAutoFillVariant] = useState<'phone' | 'wallet'>('phone');
  const [selectedZoneIdx, setSelectedZoneIdx] = useState(0);
  const [showBanner, setShowBanner] = useState(true);
  const [matchResult, setMatchResult] = useState<MatchPipelineResult | null>(null);
  const [verifyingItem, setVerifyingItem] = useState<StoredItem | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => setActiveView(parseHashView());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  function navigateTo(view: AppView, sectionId?: string) {
    setActiveView(view);
    window.location.hash = view;
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const publicItems = useMemo(() => items.map(toPublicItemDTO), [items]);
  const openFoundItems = useMemo(
    () => publicItems.filter((i) => i.reportType === 'FOUND' && i.status === 'OPEN'),
    [publicItems]
  );

  function handleReportSubmit(submission: ItemSubmission) {
    saveItem(submission);
    const updated = getStoredItems();
    setItems(updated);
    if (submission.reportType === 'LOST') {
      setMatchResult(findCandidateMatches(submission, updated));
    } else {
      setMatchResult(null);
      navigateTo('vault');
    }
  }

  function handleSelectPublicItem(publicItem: PublicItemDTO) {
    const fullItem = items.find((i) => i.id === publicItem.id);
    if (fullItem) setVerifyingItem(fullItem);
  }

  function handleResetDemo() {
    const fresh = resetDemoDatabase();
    setItems(fresh);
    setMatchResult(null);
    setVerifyingItem(null);
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#060913] dark:text-slate-100">
      <Header
        activeView={activeView}
        onNavigate={navigateTo}
        openCount={openFoundItems.length}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onResetDemo={handleResetDemo}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-3 pb-6">
        {showBanner && <JudgeBanner theme={theme} onDismiss={() => setShowBanner(false)} />}

        <motion.div
          key={activeView}
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.25 }}
        >
          {activeView === 'landing' && (
            <LandingPage
              theme={theme}
              openVaultCount={openFoundItems.length}
              recentFoundItems={openFoundItems}
              onStartLost={() => {
                setIntakeMode('LOST');
                navigateTo('intake');
              }}
              onStartFound={() => {
                setIntakeMode('FOUND');
                navigateTo('intake');
              }}
              onLaunchDemo={() => {
                setIntakeMode('LOST');
                setAutoFillNonce((n) => n + 1);
                navigateTo('intake');
              }}
              onInspectVault={() => navigateTo('vault')}
            />
          )}

          {activeView === 'intake' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900/85 backdrop-blur-md border border-white/10 px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs font-bold tracking-wider text-amber-300">
                    DETECTIVE STUDIO // MULTIMODAL INTAKE &amp; FORENSIC MATCHER
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" aria-hidden="true" />
                    Engine Armed · 3.0 km Geo-Fence
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIntakeMode('LOST');
                      setAutoFillVariant('phone');
                      setAutoFillNonce((n) => n + 1);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-xs font-semibold text-sky-300 transition-colors"
                  >
                    Sample Lost Phone (No-Photo)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIntakeMode('LOST');
                      setAutoFillVariant('wallet');
                      setAutoFillNonce((n) => n + 1);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-xs font-semibold text-amber-300 transition-colors"
                  >
                    Sample Lost Item
                  </button>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-6">
                  <ReportItemForm
                    initialMode={intakeMode}
                    autoFillNonce={autoFillNonce}
                    autoFillVariant={autoFillVariant}
                    selectedZoneIdx={selectedZoneIdx}
                    onZoneChange={setSelectedZoneIdx}
                    onSubmitReport={handleReportSubmit}
                  />
                </div>
                <div className="lg:col-span-6">
                  <MatchCard
                    result={matchResult}
                    openVaultItems={openFoundItems}
                    selectedZoneIdx={selectedZoneIdx}
                    onSelectZone={setSelectedZoneIdx}
                    onSelectForVerification={handleSelectPublicItem}
                    onInspectVault={() => navigateTo('vault')}
                  />
                </div>
              </div>
            </div>
          )}

          {activeView === 'vault' && (
            <PublicFeed
              items={publicItems}
              onSelectForVerification={handleSelectPublicItem}
            />
          )}

          {activeView === 'how-it-works' && (
            <HowItWorksPage onLaunchStudio={() => navigateTo('intake')} />
          )}

          {activeView === 'security' && <SecurityCenter />}
        </motion.div>
      </main>

      <Footer onNavigate={navigateTo} onResetDemo={handleResetDemo} />

      {verifyingItem && (
        <VerificationModal
          item={verifyingItem}
          onClose={() => setVerifyingItem(null)}
          onClaimed={() => setItems(getStoredItems())}
        />
      )}
    </div>
  );
}

export default App;
