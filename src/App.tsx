import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ArrowRight, Menu, X } from 'lucide-react';
import {
  AncientPatternChart,
  BirthInput,
  calculateAncientPatternChart,
  LanguageCode,
  ReportTier,
} from './lib/ancientEngine';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from './lib/firebase';
import { TRANSLATIONS } from './lib/i18n';
import { AiReportData, FullAnalysisDossier } from './lib/pdfReport';
import { formatClientApiError } from './lib/aiError';
import { UiAiError } from './components/AiErrorBanner';
import { ComparisonPillar, ReportSubTab, ReportView } from './components/ReportView';
import { PremiumFunnel } from './components/PremiumFunnel';
import { TimelineEngine } from './components/TimelineEngine';
import { ChatTurn, MentorChat } from './components/MentorChat';
import { LearningAcademy } from './components/LearningAcademy';
import { DashboardView, SavedReportDoc } from './components/DashboardView';

type AppTab = 'decode' | 'systems' | 'timeline' | 'mentor' | 'academy' | 'dashboard';

const CONCERN_OPTIONS = [
  'Career Direction & Purpose',
  'Emotional Balance & Overthinking',
  'Relationship Dynamics & Boundaries',
  'Financial Stability & Growth',
  'Current Life Transition & Timing',
  'Self-Awareness & Inner Clarity',
];

const DEFAULT_INPUT: BirthInput = {
  fullName: 'Aarav Sharma',
  birthDate: '1994-08-18',
  birthTime: '07:45',
  birthPlace: 'Jaipur, India',
  concern: 'Career Direction & Purpose',
};

function sanitizeStr(val: string | undefined, max: number): string {
  return (val || '').trim().slice(0, max);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('decode');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>('en');

  // Auth & Firebase State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileInitialized, setProfileInitialized] = useState(false);

  // Birth Input & Computed Deterministic Chart
  const [formInput, setFormInput] = useState<BirthInput>(DEFAULT_INPUT);
  const [activeInput, setActiveInput] = useState<BirthInput>(DEFAULT_INPUT);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Intelligence Reports & Funnel State
  const [unlockedTiers, setUnlockedTiers] = useState<ReportTier[]>(['free']);
  const [activeReportTier, setActiveReportTier] = useState<ReportTier>('free');
  const [activeReportSubTab, setActiveReportSubTab] = useState<ReportSubTab>('insights');
  const [reports, setReports] = useState<Partial<Record<ReportTier, AiReportData>>>({});
  const [loadingTier, setLoadingTier] = useState<ReportTier | null>(null);
  const [reportError, setReportError] = useState<UiAiError | null>(null);
  const [checkoutModalTier, setCheckoutModalTier] = useState<Exclude<ReportTier, 'free'> | null>(
    null
  );

  // Full Details Analysis (8-Chapter Gemini Dossier) State
  const [fullDossier, setFullDossier] = useState<FullAnalysisDossier | null>(null);
  const [loadingFullDossier, setLoadingFullDossier] = useState(false);
  const [fullDossierError, setFullDossierError] = useState<UiAiError | null>(null);

  // Multi-system Comparison State
  const [comparisonPillars, setComparisonPillars] = useState<ComparisonPillar[] | null>(null);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [compareError, setCompareError] = useState<UiAiError | null>(null);

  // Save & History State
  const [isSavingReport, setIsSavingReport] = useState(false);
  const [savedReportKeys, setSavedReportKeys] = useState<Record<string, boolean>>({});
  const [savedReports, setSavedReports] = useState<SavedReportDoc[]>([]);

  // Mentor Chat State
  const [chatMessages, setChatMessages] = useState<ChatTurn[]>([]);
  const [mentorPrefill, setMentorPrefill] = useState<string | null>(null);

  const reportSectionRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[language];

  const chart: AncientPatternChart = useMemo(
    () => calculateAncientPatternChart(activeInput),
    [activeInput]
  );

  // Boot Firestore connectivity check & Auth subscription
  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfileInitialized(false);
        setSavedReports([]);
      }
    });
    return () => unsub();
  }, []);

  // Ensure /users/{uid} profile exists & hydrate saved preferences/entitlements
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;

    const ensureUserProfile = async () => {
      const userRef = doc(db, 'users', user.uid);
      try {
        const snap = await getDoc(userRef);
        if (cancelled) return;

        if (!snap.exists()) {
          await setDoc(userRef, {
            uid: user.uid,
            displayName: sanitizeStr(user.displayName || 'Seeker', 120) || 'Seeker',
            language,
            unlockedTiers: ['free'],
            birthName: sanitizeStr(activeInput.fullName, 120),
            birthDate: activeInput.birthDate,
            birthTime: sanitizeStr(activeInput.birthTime, 10),
            birthPlace: sanitizeStr(activeInput.birthPlace, 140),
            concern: sanitizeStr(activeInput.concern, 160),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const data = snap.data();
          if (Array.isArray(data.unlockedTiers) && data.unlockedTiers.length > 0) {
            setUnlockedTiers(data.unlockedTiers as ReportTier[]);
          }
          if (data.language && ['en', 'hi', 'hinglish'].includes(data.language)) {
            setLanguage(data.language as LanguageCode);
          }
          if (data.birthName && data.birthDate) {
            const loadedInput: BirthInput = {
              fullName: data.birthName,
              birthDate: data.birthDate,
              birthTime: data.birthTime || '',
              birthPlace: data.birthPlace || '',
              concern: data.concern || CONCERN_OPTIONS[0],
            };
            setFormInput(loadedInput);
            setActiveInput(loadedInput);
          }
        }
        setProfileInitialized(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }
    };

    ensureUserProfile();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Attach real-time Firestore listeners once user & profile are ready
  useEffect(() => {
    if (!authReady || !user || !profileInitialized) return;

    const reportsPath = `users/${user.uid}/reports`;
    const reportsQuery = query(
      collection(db, 'users', user.uid, 'reports'),
      where('ownerId', '==', user.uid)
    );

    const unsubReports = onSnapshot(
      reportsQuery,
      (snapshot) => {
        const list: (SavedReportDoc & { _ts: number })[] = snapshot.docs.map((d) => {
          const data = d.data();
          const tsMs = data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now();
          return {
            id: d.id,
            tier: data.tier || 'free',
            language: data.language || 'en',
            subjectName: data.subjectName || 'Seeker',
            birthDate: data.birthDate || '',
            birthTime: data.birthTime || '',
            birthPlace: data.birthPlace || '',
            concern: data.concern || '',
            headline: data.headline || '',
            summary: data.summary || '',
            strengths: Array.isArray(data.strengths) ? data.strengths : [],
            imbalanceAreas: Array.isArray(data.imbalanceAreas) ? data.imbalanceAreas : [],
            practicalActions: Array.isArray(data.practicalActions) ? data.practicalActions : [],
            selfReflection: data.selfReflection || '',
            driverNumber: data.driverNumber || 1,
            conductorNumber: data.conductorNumber || 1,
            personalYear: data.personalYear || 1,
            dominantTrine: data.dominantTrine || 'East',
            lalKitabFocusHouse: data.lalKitabFocusHouse || 1,
            createdAtLabel: new Date(tsMs).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            }),
            _ts: tsMs,
          };
        });
        list.sort((a, b) => b._ts - a._ts);
        setSavedReports(list.map(({ _ts: _unused, ...rest }) => rest));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, reportsPath)
    );

    const messagesPath = `users/${user.uid}/mentorMessages`;
    const messagesQuery = query(
      collection(db, 'users', user.uid, 'mentorMessages'),
      where('ownerId', '==', user.uid)
    );

    const unsubMessages = onSnapshot(
      messagesQuery,
      (snapshot) => {
        const turns: (ChatTurn & { _ts: number })[] = snapshot.docs.map((d) => {
          const data = d.data();
          const tsMs = data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now();
          return {
            id: d.id,
            role: data.role === 'assistant' ? 'assistant' : 'user',
            content: data.content || '',
            focusTopic: data.focusTopic || 'General Clarity',
            _ts: tsMs,
          };
        });
        turns.sort((a, b) => a._ts - b._ts);
        setChatMessages(turns.map(({ _ts: _unused, ...rest }) => rest));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, messagesPath)
    );

    return () => {
      unsubReports();
      unsubMessages();
    };
  }, [authReady, user, profileInitialized]);

  // Call Server-Side Gemini AI Report Generator
  const generateTierReport = useCallback(
    async (
      targetChart: AncientPatternChart,
      tier: ReportTier,
      lang: LanguageCode,
      forceRefresh = false
    ) => {
      setLoadingTier(tier);
      setReportError(null);
      try {
        const res = await fetch('/api/ai/report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chart: targetChart, tier, language: lang, forceRefresh }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const parsed = formatClientApiError(
            data?.error,
            'Could not generate your AI intelligence report right now.'
          );
          setReportError({
            message: parsed.message,
            retryAfterSeconds: data?.retryAfterSeconds ?? parsed.retryAfterSeconds,
          });
          return;
        }
        setReports((prev) => ({ ...prev, [tier]: data.report as AiReportData }));
      } catch (err: unknown) {
        setReportError(
          formatClientApiError(err, 'Unable to generate your pattern report right now.')
        );
      } finally {
        setLoadingTier(null);
      }
    },
    []
  );

  // Call Server-Side Gemini 8-Chapter Full Details Analysis
  const generateFullAnalysis = useCallback(
    async (targetChart: AncientPatternChart, lang: LanguageCode, forceRefresh = false) => {
      setLoadingFullDossier(true);
      setFullDossierError(null);
      try {
        const res = await fetch('/api/ai/full-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chart: targetChart, language: lang, forceRefresh }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const parsed = formatClientApiError(
            data?.error,
            'Could not generate your full details analysis right now.'
          );
          setFullDossierError({
            message: parsed.message,
            retryAfterSeconds: data?.retryAfterSeconds ?? parsed.retryAfterSeconds,
          });
          return;
        }
        setFullDossier(data.dossier as FullAnalysisDossier);
      } catch (err: unknown) {
        setFullDossierError(
          formatClientApiError(err, 'Unable to generate full details analysis right now.')
        );
      } finally {
        setLoadingFullDossier(false);
      }
    },
    []
  );

  // Helper to commit cleaned form inputs & sync user profile
  const commitFormInputs = () => {
    const cleaned: BirthInput = {
      fullName: sanitizeStr(formInput.fullName, 120) || 'Seeker',
      birthDate: /^\d{4}-\d{2}-\d{2}$/.test(formInput.birthDate)
        ? formInput.birthDate
        : '1994-08-18',
      birthTime: sanitizeStr(formInput.birthTime, 10),
      birthPlace: sanitizeStr(formInput.birthPlace, 140),
      concern: sanitizeStr(formInput.concern, 160),
    };

    setActiveInput(cleaned);
    setHasSubmitted(true);
    setActiveReportTier('free');
    setReports({});
    setReportError(null);
    setFullDossier(null);
    setFullDossierError(null);
    setComparisonPillars(null);
    setCompareError(null);
    setSavedReportKeys({});

    if (user && profileInitialized) {
      const userRef = doc(db, 'users', user.uid);
      updateDoc(userRef, {
        displayName: sanitizeStr(user.displayName || cleaned.fullName, 120) || 'Seeker',
        language,
        birthName: cleaned.fullName,
        birthDate: cleaned.birthDate,
        birthTime: cleaned.birthTime || '',
        birthPlace: cleaned.birthPlace || '',
        concern: cleaned.concern || '',
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
    }

    return calculateAncientPatternChart(cleaned);
  };

  // Submit Step 1 Free Entry Form (Standard Summary)
  const handleFreeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const freshChart = commitFormInputs();
    setActiveReportSubTab('insights');

    setTimeout(() => {
      reportSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    await generateTierReport(freshChart, 'free', language);
  };

  // Direct Launch: Full 8-Chapter Details Analysis via Gemini API
  const handleLaunchFullAnalysis = async () => {
    const freshChart = commitFormInputs();
    setActiveReportSubTab('full');

    setTimeout(() => {
      reportSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    await generateFullAnalysis(freshChart, language);
  };

  // Multi-System Intelligence Comparison
  const handleRunComparison = async (forceRefresh = false) => {
    setLoadingCompare(true);
    setCompareError(null);
    try {
      const res = await fetch('/api/ai/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chart, language, forceRefresh }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const parsed = formatClientApiError(
          data?.error,
          'Could not generate the multi-system comparison right now.'
        );
        setCompareError({
          message: parsed.message,
          retryAfterSeconds: data?.retryAfterSeconds ?? parsed.retryAfterSeconds,
        });
        return;
      }
      setComparisonPillars(data.pillars || []);
    } catch (err: unknown) {
      setCompareError(
        formatClientApiError(err, 'Unable to generate the multi-system comparison right now.')
      );
    } finally {
      setLoadingCompare(false);
    }
  };

  // Tier selection & unlocking
  const handleSelectTier = async (tier: ReportTier) => {
    setActiveReportTier(tier);
    setHasSubmitted(true);
    if (!reports[tier]) {
      await generateTierReport(chart, tier, language);
    }
  };

  const handleUnlockTier = async (
    tier: Exclude<ReportTier, 'free'>,
    birthTime?: string,
    birthPlace?: string
  ) => {
    const nextTiers = Array.from(new Set([...unlockedTiers, tier])) as ReportTier[];
    setUnlockedTiers(nextTiers);

    let targetChart = chart;
    if (birthTime || birthPlace) {
      const updatedInput: BirthInput = {
        ...activeInput,
        birthTime: birthTime || activeInput.birthTime,
        birthPlace: birthPlace || activeInput.birthPlace,
      };
      setFormInput(updatedInput);
      setActiveInput(updatedInput);
      targetChart = calculateAncientPatternChart(updatedInput);
    }

    if (user && profileInitialized) {
      const userRef = doc(db, 'users', user.uid);
      updateDoc(userRef, {
        unlockedTiers: nextTiers,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
    }

    setActiveTab('decode');
    setHasSubmitted(true);
    setActiveReportTier(tier);
    setTimeout(() => {
      reportSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    await generateTierReport(targetChart, tier, language);
  };

  // Save report to Firestore
  const handleSaveReport = async (report: AiReportData) => {
    if (!user) {
      try {
        await signInWithGoogle();
      } catch {
        return;
      }
      return;
    }
    if (!profileInitialized) return;

    const saveKey = `${activeInput.fullName}_${activeInput.birthDate}_${report.tier}`;
    setIsSavingReport(true);
    const reportId = makeDocId('rep');
    const path = `users/${user.uid}/reports/${reportId}`;

    try {
      await setDoc(doc(db, 'users', user.uid, 'reports', reportId), {
        ownerId: user.uid,
        tier: report.tier,
        language,
        subjectName: sanitizeStr(chart.input.fullName, 120) || 'Seeker',
        birthDate: chart.input.birthDate,
        birthTime: sanitizeStr(chart.input.birthTime, 10),
        birthPlace: sanitizeStr(chart.input.birthPlace, 140),
        concern: sanitizeStr(chart.input.concern, 160),
        headline: sanitizeStr(report.headline, 220) || 'Pattern Intelligence Report',
        summary: sanitizeStr(report.executiveSummary, 4500) || 'Pattern summary.',
        strengths: report.strengths.slice(0, 8).map((s) => sanitizeStr(s, 380)),
        imbalanceAreas: report.imbalanceAreas.slice(0, 8).map((s) => sanitizeStr(s, 380)),
        practicalActions: report.practicalActions.slice(0, 8).map((s) => sanitizeStr(s, 380)),
        selfReflection: sanitizeStr(report.selfReflection, 2000),
        driverNumber: chart.numerology.driverNumber,
        conductorNumber: chart.numerology.conductorNumber,
        personalYear: chart.numerology.personalYear,
        dominantTrine: sanitizeStr(
          `${chart.bnn.dominantTrine.direction} · ${chart.bnn.dominantTrine.trineName}`,
          80
        ),
        lalKitabFocusHouse: chart.lalKitab.focusHouse,
        createdAt: serverTimestamp(),
      });
      setSavedReportKeys((prev) => ({ ...prev, [saveKey]: true }));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setIsSavingReport(false);
    }
  };

  // Save Full Details Dossier summary to Firestore history
  const handleSaveFullDossier = async (dossier: FullAnalysisDossier) => {
    if (!user) {
      try {
        await signInWithGoogle();
      } catch {
        return;
      }
      return;
    }
    if (!profileInitialized) return;

    const saveKey = `${activeInput.fullName}_${activeInput.birthDate}_full_dossier`;
    setIsSavingReport(true);
    const reportId = makeDocId('full');
    const path = `users/${user.uid}/reports/${reportId}`;

    try {
      await setDoc(doc(db, 'users', user.uid, 'reports', reportId), {
        ownerId: user.uid,
        tier: unlockedTiers.includes('level3')
          ? 'level3'
          : unlockedTiers.includes('level2')
            ? 'level2'
            : unlockedTiers.includes('level1')
              ? 'level1'
              : 'free',
        language,
        subjectName: sanitizeStr(chart.input.fullName, 120) || 'Seeker',
        birthDate: chart.input.birthDate,
        birthTime: sanitizeStr(chart.input.birthTime, 10),
        birthPlace: sanitizeStr(chart.input.birthPlace, 140),
        concern: sanitizeStr(chart.input.concern, 160),
        headline: sanitizeStr(dossier.dossierTitle, 220) || 'Complete 8-Chapter Pattern Dossier',
        summary: sanitizeStr(dossier.executiveOverview, 4500) || 'Full pattern synthesis.',
        strengths: [
          sanitizeStr(dossier.corePolarity.gift, 380),
          ...dossier.careerAndWealth.idealWorkEnvironments.slice(0, 3).map((s) => sanitizeStr(s, 380)),
        ],
        imbalanceAreas: [
          sanitizeStr(dossier.corePolarity.shadow, 380),
          ...dossier.relationshipsAndEmotion.recurringTriggers.slice(0, 3).map((s) => sanitizeStr(s, 380)),
        ],
        practicalActions: dossier.remedyProtocol.dailyHabits
          .slice(0, 5)
          .map((h) => sanitizeStr(`${h.title}: ${h.practice}`, 380)),
        selfReflection: sanitizeStr(
          dossier.remedyProtocol.reflectionPrompts[0] || dossier.corePolarity.integrationPath,
          2000
        ),
        driverNumber: chart.numerology.driverNumber,
        conductorNumber: chart.numerology.conductorNumber,
        personalYear: chart.numerology.personalYear,
        dominantTrine: sanitizeStr(
          `${chart.bnn.dominantTrine.direction} · ${chart.bnn.dominantTrine.trineName}`,
          80
        ),
        lalKitabFocusHouse: chart.lalKitab.focusHouse,
        createdAt: serverTimestamp(),
      });
      setSavedReportKeys((prev) => ({ ...prev, [saveKey]: true }));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setIsSavingReport(false);
    }
  };

  const handleDeleteSavedReport = async (id: string) => {
    if (!user) return;
    const path = `users/${user.uid}/reports/${id}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'reports', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleOpenSavedReport = (saved: SavedReportDoc) => {
    const loadedInput: BirthInput = {
      fullName: saved.subjectName,
      birthDate: saved.birthDate,
      birthTime: saved.birthTime || '',
      birthPlace: saved.birthPlace || '',
      concern: saved.concern || '',
    };
    setFormInput(loadedInput);
    setActiveInput(loadedInput);
    setHasSubmitted(true);
    setActiveReportTier(saved.tier);
    setReports((prev) => ({
      ...prev,
      [saved.tier]: {
        tier: saved.tier,
        headline: saved.headline,
        executiveSummary: saved.summary,
        personalityOverview: saved.summary,
        emotionalTendencies: `Pattern anchored by Personal Year ${saved.personalYear} and ${saved.dominantTrine}.`,
        currentLifePhase: `Active Personal Year ${saved.personalYear} · Lal Kitab House ${saved.lalKitabFocusHouse}.`,
        careerDirection: 'Align vocation with your natural strengths and disciplined rhythms listed below.',
        relationshipDynamics: 'Foster direct, calm communication and balanced reciprocity.',
        strengths: saved.strengths,
        imbalanceAreas: saved.imbalanceAreas,
        practicalActions: saved.practicalActions,
        selfReflection: saved.selfReflection,
      },
    }));
    setActiveTab('decode');
    setTimeout(() => {
      reportSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  // Persist AI Mentor message (Firestore when signed in, local state otherwise)
  const handlePersistMentorMessage = async (
    role: 'user' | 'assistant',
    content: string,
    focusTopic: string
  ) => {
    const safeContent = sanitizeStr(content, 4900);
    const safeTopic = sanitizeStr(focusTopic, 80) || 'General Clarity';

    if (user && profileInitialized) {
      const msgId = makeDocId('msg');
      const path = `users/${user.uid}/mentorMessages/${msgId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'mentorMessages', msgId), {
          ownerId: user.uid,
          role,
          content: safeContent,
          focusTopic: safeTopic,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    } else {
      setChatMessages((prev) => [
        ...prev,
        { id: makeDocId('local'), role, content: safeContent, focusTopic: safeTopic },
      ]);
    }
  };

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    if (user && profileInitialized) {
      updateDoc(doc(db, 'users', user.uid), {
        language: nextLang,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
    }
  };

  const handleOpenMentorWithContext = (prompt: string) => {
    setMentorPrefill(prompt);
    setActiveTab('mentor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'decode', label: t.navDecode },
    { id: 'systems', label: t.navSystems },
    { id: 'timeline', label: t.navTimeline },
    { id: 'mentor', label: t.navMentor },
    { id: 'academy', label: t.navAcademy },
  ];

  const activeSaveKey = `${activeInput.fullName}_${activeInput.birthDate}_${activeReportTier}`;

  return (
    <div className="min-h-screen cosmic-canvas text-[#F4F1EA] flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#06060C]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('decode');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-2xl font-semibold tracking-tight text-[#F4F1EA] hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
          >
            SutraAI
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B8B4C4]">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#F4F1EA] border-[#D4AF37]'
                      : 'border-transparent hover:text-[#F4F1EA]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (Desktop) + Mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors whitespace-nowrap shrink-0"
            >
              {user ? t.navDashboard : t.signIn}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-[#C8C4D4] hover:text-[#F4F1EA] hover:bg-white/5"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#080812] px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  activeTab === item.id
                    ? 'bg-[#D4AF37]/15 text-[#F4F1EA]'
                    : 'text-[#B8B4C4] hover:text-[#F4F1EA]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1">
        {/* TAB 1: DECODE (Landing + Free Entry + Generated Report + Premium Funnel) */}
        {activeTab === 'decode' && (
          <>
            <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14">
              {/* Language Switcher Utility Row (below header, inside hero canvas) */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/8 mb-10">
                <div className="text-xs text-[#C8C4D4] tracking-wide">
                  {t.brandPositioning}
                </div>
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0D0D18] border border-white/10">
                  {(
                    [
                      { code: 'en', label: 'English' },
                      { code: 'hi', label: 'हिन्दी' },
                      { code: 'hinglish', label: 'Hinglish' },
                    ] as { code: LanguageCode; label: string }[]
                  ).map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        language === lang.code
                          ? 'bg-white/12 text-[#F4F1EA]'
                          : 'text-[#9E9AA8] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2-Column Hero Split (items-stretch for balanced desktop height) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
                  <div className="space-y-4">
                    <h1
                      className="font-display font-medium text-[#F4F1EA] leading-[1.06] tracking-tight text-balance"
                      style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4.25rem)' }}
                    >
                      {t.heroHeadline}
                    </h1>
                    <p className="text-base sm:text-lg text-[#C4C0D0] leading-relaxed max-w-xl">
                      {t.heroSubheadline}
                    </p>
                  </div>

                  {/* Step 1 Free Entry Form */}
                  <form
                    onSubmit={handleFreeSubmit}
                    className="p-6 sm:p-7 rounded-xl bg-[#0C0C16] border border-white/10 space-y-5"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-display text-[#F4F1EA]">{t.formTitle}</h2>
                      <span className="text-xs text-[#D4AF37]">Free · No Fear Predictions</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="fullName"
                          className="block text-xs text-[#B8B4C4] mb-1.5"
                        >
                          {t.fullNameLabel}
                        </label>
                        <input
                          id="fullName"
                          type="text"
                          required
                          maxLength={120}
                          value={formInput.fullName}
                          onChange={(e) =>
                            setFormInput((prev) => ({ ...prev, fullName: e.target.value }))
                          }
                          placeholder="e.g., Meera Krishnan"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#07070F] border border-white/12 text-[#F4F1EA] placeholder:text-[#666278] focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      <div>
                        <label htmlFor="birthDate" className="block text-xs text-[#B8B4C4] mb-1.5">
                          {t.dobLabel}
                        </label>
                        <input
                          id="birthDate"
                          type="date"
                          required
                          value={formInput.birthDate}
                          onChange={(e) =>
                            setFormInput((prev) => ({ ...prev, birthDate: e.target.value }))
                          }
                          className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-lg bg-[#07070F] border border-white/12 text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      <div>
                        <label htmlFor="birthTime" className="block text-xs text-[#B8B4C4] mb-1.5">
                          {t.birthTimeLabel}{' '}
                          <span className="text-[#787488]">({t.optionalTag})</span>
                        </label>
                        <input
                          id="birthTime"
                          type="time"
                          value={formInput.birthTime || ''}
                          onChange={(e) =>
                            setFormInput((prev) => ({ ...prev, birthTime: e.target.value }))
                          }
                          className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-lg bg-[#07070F] border border-white/12 text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      <div>
                        <label htmlFor="birthPlace" className="block text-xs text-[#B8B4C4] mb-1.5">
                          {t.birthPlaceLabel}{' '}
                          <span className="text-[#787488]">({t.optionalTag})</span>
                        </label>
                        <input
                          id="birthPlace"
                          type="text"
                          maxLength={140}
                          value={formInput.birthPlace || ''}
                          onChange={(e) =>
                            setFormInput((prev) => ({ ...prev, birthPlace: e.target.value }))
                          }
                          placeholder="e.g., Bengaluru, India"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#07070F] border border-white/12 text-[#F4F1EA] placeholder:text-[#666278] focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="concern" className="block text-xs text-[#B8B4C4] mb-1.5">
                        {t.concernLabel}{' '}
                        <span className="text-[#787488]">({t.optionalTag})</span>
                      </label>
                      <select
                        id="concern"
                        value={formInput.concern || CONCERN_OPTIONS[0]}
                        onChange={(e) =>
                          setFormInput((prev) => ({ ...prev, concern: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#07070F] border border-white/12 text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
                      >
                        {CONCERN_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#0B0B15]">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={loadingTier === 'free' || loadingFullDossier}
                        className="px-5 py-3 rounded-lg bg-[#D4AF37] text-[#06060C] text-sm font-semibold hover:bg-[#E5C158] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-60"
                      >
                        <span>
                          {loadingTier === 'free' ? t.generatingLabel : t.generateFreeCta}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={handleLaunchFullAnalysis}
                        disabled={loadingFullDossier || loadingTier === 'free'}
                        className="px-5 py-3 rounded-lg border border-[#D4AF37]/50 text-[#F4F1EA] text-sm font-medium hover:bg-[#D4AF37]/12 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-60"
                      >
                        <span>
                          {loadingFullDossier ? 'Generating 8-Chapter Dossier...' : 'Full Details Analysis'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right Hero Sacred Geometry Visual */}
                <div className="lg:col-span-5">
                  <div className="relative h-full min-h-[380px] rounded-xl overflow-hidden border border-white/10 bg-[#0A0A14]">
                    <img
                      src="/src/assets/images/hero_cosmic_geometry_1795155470627.jpg"
                      alt="Sacred golden astronomical astrolabe geometry suspended in deep midnight purple cosmos"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06060C] via-[#06060C]/35 to-transparent" />
                    <div className="absolute bottom-0 inset-x-0 p-6 space-y-3">
                      <div className="text-xs text-[#D4AF37]">Two Rare Ancient Frameworks</div>
                      <div className="text-lg font-display text-[#F4F1EA] leading-snug">
                        Not fortune-telling. Structured behavioral awareness from Lal Kitab houses and Bhrigu Nandi planetary chains.
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[#B8B4C4] pt-1">
                        <span>Zero Fear Language</span>
                        <span aria-hidden="true">·</span>
                        <span>Practical Remedies</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-Column Quiet Value Strip below the Hero Split */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pt-8 border-t border-white/10">
                <div className="space-y-1">
                  <div className="text-xs font-mono-tabular text-[#D4AF37]">01. Lal Kitab</div>
                  <div className="text-sm font-medium text-[#F4F1EA]">12-House Karmic Balance</div>
                  <p className="text-xs text-[#9E9AA8] leading-relaxed">
                    Decodes emotional pressure areas and grounded symbolic Upayas.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-mono-tabular text-[#D4AF37]">02. Bhrigu Nandi</div>
                  <div className="text-sm font-medium text-[#F4F1EA]">Directional Planetary Chains</div>
                  <p className="text-xs text-[#9E9AA8] leading-relaxed">
                    Maps Jeeva (Jupiter) and Karma (Saturn) progressions across life arcs.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-mono-tabular text-[#D4AF37]">03. Numerology</div>
                  <div className="text-sm font-medium text-[#F4F1EA]">Lo Shu · Chaldean · Pythagorean</div>
                  <p className="text-xs text-[#9E9AA8] leading-relaxed">
                    Reveals missing energies, repeated strengths, and 9-year Personal Cycles.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-mono-tabular text-[#D4AF37]">04. Ethical AI</div>
                  <div className="text-sm font-medium text-[#F4F1EA]">Clarity Over Superstition</div>
                  <p className="text-xs text-[#9E9AA8] leading-relaxed">
                    Zero fatalistic predictions—only psychologically relatable insight.
                  </p>
                </div>
              </div>
            </section>

            {/* Generated Report Section (Immediate Emotional Connection) */}
            <div ref={reportSectionRef}>
              {hasSubmitted && (
                <div className="border-t border-white/10">
                  <ReportView
                    chart={chart}
                    reports={reports}
                    activeTier={activeReportTier}
                    activeSubTab={activeReportSubTab}
                    unlockedTiers={unlockedTiers}
                    loadingTier={loadingTier}
                    errorMsg={reportError}
                    isSaving={isSavingReport}
                    isSaved={Boolean(savedReportKeys[activeSaveKey])}
                    comparisonPillars={comparisonPillars}
                    loadingCompare={loadingCompare}
                    compareError={compareError}
                    fullDossier={fullDossier}
                    loadingFullDossier={loadingFullDossier}
                    fullDossierError={fullDossierError}
                    isFullDossierSaved={Boolean(
                      savedReportKeys[`${activeInput.fullName}_${activeInput.birthDate}_full_dossier`]
                    )}
                    t={t}
                    onSelectSubTab={setActiveReportSubTab}
                    onSelectTier={(tier) => {
                      setActiveReportSubTab('insights');
                      handleSelectTier(tier);
                    }}
                    onOpenUnlock={(tier) => {
                      if (tier !== 'free') setCheckoutModalTier(tier);
                    }}
                    onSaveReport={handleSaveReport}
                    onSaveFullDossier={handleSaveFullDossier}
                    onOpenMentorWithContext={handleOpenMentorWithContext}
                    onRunComparison={(forceRefresh) => handleRunComparison(forceRefresh)}
                    onRunFullAnalysis={(forceRefresh) =>
                      generateFullAnalysis(chart, language, forceRefresh)
                    }
                    onRegenerateTier={(tier, forceRefresh) =>
                      generateTierReport(chart, tier, language, forceRefresh)
                    }
                  />
                </div>
              )}
            </div>

            {/* Premium Funnel Section (₹599 -> ₹5,999+) */}
            <div className="border-t border-white/10">
              <PremiumFunnel
                unlockedTiers={unlockedTiers}
                hasExactTime={Boolean(activeInput.birthTime)}
                onUnlockTier={handleUnlockTier}
                onOpenReport={(tier) => {
                  handleSelectTier(tier);
                  reportSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                checkoutModalTier={checkoutModalTier}
                onCloseCheckout={() => setCheckoutModalTier(null)}
                onRequestCheckout={(tier) => setCheckoutModalTier(tier)}
              />
            </div>
          </>
        )}

        {/* TAB 2: SYSTEMS (Dedicated Showcase of Lal Kitab + Bhrigu Nandi Nadi + Interactive Blueprints) */}
        {activeTab === 'systems' && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
            <div className="max-w-2xl space-y-3">
              <div className="text-xs text-[#D4AF37]">Why Only Two Ancient Systems</div>
              <h2 className="text-3xl sm:text-5xl font-display text-[#F4F1EA] text-balance">
                Lal Kitab & Bhrigu Nandi Nadi, Unified by AI
              </h2>
              <p className="text-sm sm:text-base text-[#B8B4C4] leading-relaxed">
                Most platforms dilute clarity across vague horoscopes. SutraAI focuses exclusively on two complementary classical lineages: Lal Kitab for psychological house balance and practical remedies, and Bhrigu Nandi Nadi for directional planetary chains and long-arc life cycles.
              </p>
            </div>

            {/* Asymmetric 2-System Editorial Showcase */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              <div className="rounded-xl overflow-hidden bg-[#0C0C16] border border-white/10 flex flex-col">
                <div className="aspect-[4/3] overflow-hidden bg-[#0A0A14]">
                  <img
                    src="/src/assets/images/card_lal_kitab_1795155479764.jpg"
                    alt="Lal Kitab geometric diamond mandala engraved in fine champagne gold on obsidian slate"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="text-xs text-[#D4AF37]">System 01 · Karmic House Balance</div>
                    <h3 className="text-2xl sm:text-3xl font-display text-[#F4F1EA]">
                      Lal Kitab Intelligence
                    </h3>
                    <p className="text-sm text-[#C8C4D4] leading-relaxed">
                      Reads the 12 fixed houses as living psychological rooms—highlighting where emotional strain, relationship tension, or financial leakage collects, then prescribing practical, symbolic daily balance actions (Upayas) rather than fear-based rituals.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (unlockedTiers.includes('level2')) {
                        setActiveTab('decode');
                        handleSelectTier('level2');
                      } else {
                        setActiveTab('decode');
                        setCheckoutModalTier('level2');
                      }
                    }}
                    className="self-start px-4 py-2.5 text-xs font-medium rounded-lg border border-[#D4AF37]/50 text-[#F4F1EA] hover:bg-[#D4AF37]/12 transition-colors inline-flex items-center gap-2"
                  >
                    <span>
                      {unlockedTiers.includes('level2')
                        ? 'Open Your Lal Kitab Reading'
                        : 'Unlock Level 2 · Lal Kitab'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden bg-[#0C0C16] border border-white/10 flex flex-col">
                <div className="aspect-[4/3] overflow-hidden bg-[#0A0A14]">
                  <img
                    src="/src/assets/images/card_bhrigu_nadi_1795155467693.jpg"
                    alt="Bhrigu Nandi Nadi concentric golden planetary orbital chains in deep midnight cosmic blue"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="text-xs text-[#A690FF]">
                      System 02 · Directional Planetary Chains
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-display text-[#F4F1EA]">
                      Bhrigu Nandi Nadi Intelligence
                    </h3>
                    <p className="text-sm text-[#C8C4D4] leading-relaxed">
                      Traces how planets speak in sequential chains across the East (Dharma), South (Artha), West (Kama), and North (Moksha) directional trines—mapping Jupiter’s 12-year progression and Saturn’s vocational arc with crisp human relatability.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (unlockedTiers.includes('level3')) {
                        setActiveTab('decode');
                        handleSelectTier('level3');
                      } else {
                        setActiveTab('decode');
                        setCheckoutModalTier('level3');
                      }
                    }}
                    className="self-start px-4 py-2.5 text-xs font-medium rounded-lg border border-[#D4AF37]/50 text-[#F4F1EA] hover:bg-[#D4AF37]/12 transition-colors inline-flex items-center gap-2"
                  >
                    <span>
                      {unlockedTiers.includes('level3')
                        ? 'Open Your Bhrigu Nandi Reading'
                        : 'Unlock Level 3 · Bhrigu Nandi Nadi'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Live Comparison Matrix Preview */}
            <div className="p-6 sm:p-8 rounded-xl bg-[#0C0C16] border border-white/10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <div className="text-xs text-[#D4AF37]">Active Blueprint Snapshot</div>
                  <h3 className="text-2xl font-display text-[#F4F1EA] mt-1">
                    {chart.input.fullName} · Live Planetary & House Signature
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('decode');
                    setHasSubmitted(true);
                    if (!reports.free) generateTierReport(chart, 'free', language);
                  }}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors whitespace-nowrap shrink-0 self-start"
                >
                  Open Full Report Workspace
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[#9E9AA8]">
                      <th className="py-3 pr-4 font-medium">Planet</th>
                      <th className="py-3 px-4 font-medium">Sidereal Sign</th>
                      <th className="py-3 px-4 font-medium">Degree</th>
                      <th className="py-3 px-4 font-medium">Lal Kitab House</th>
                      <th className="py-3 px-4 font-medium">BNN Directional Axis</th>
                      <th className="py-3 pl-4 font-medium">Psychological Archetype</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {chart.planets.map((p) => (
                      <tr key={p.planet} className="hover:bg-white/[0.02]">
                        <td className="py-3 pr-4 font-medium text-[#F4F1EA] whitespace-nowrap">
                          <span className="text-[#D4AF37] mr-2">{p.symbol}</span>
                          {p.planet}
                        </td>
                        <td className="py-3 px-4 text-[#D4D0DE]">{p.signName}</td>
                        <td className="py-3 px-4 font-mono-tabular text-[#C8C4D4]">
                          {p.degree.toFixed(1)}°
                        </td>
                        <td className="py-3 px-4 font-mono-tabular text-[#F4F1EA]">
                          House {p.house}
                        </td>
                        <td className="py-3 px-4 text-[#A690FF]">
                          {p.direction} · {p.trineGroup.split(' ')[0]}
                        </td>
                        <td className="py-3 pl-4 text-[#9E9AA8]">{p.archetype}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: TIMELINE & CYCLE ENGINE */}
        {activeTab === 'timeline' && <TimelineEngine chart={chart} t={t} />}

        {/* TAB 4: AI SPIRITUAL MENTOR CHAT */}
        {activeTab === 'mentor' && (
          <MentorChat
            chart={chart}
            language={language}
            t={t}
            messages={chatMessages}
            prefillPrompt={mentorPrefill}
            onClearPrefill={() => setMentorPrefill(null)}
            onPersistMessage={handlePersistMentorMessage}
            onClearLocalChat={() => setChatMessages([])}
          />
        )}

        {/* TAB 5: LEARNING ACADEMY */}
        {activeTab === 'academy' && (
          <LearningAcademy t={t} onDiscussInMentor={handleOpenMentorWithContext} />
        )}

        {/* TAB 6: USER DASHBOARD & SAVED HISTORY */}
        {activeTab === 'dashboard' && (
          <DashboardView
            user={user}
            authReady={authReady}
            chart={chart}
            unlockedTiers={unlockedTiers}
            savedReports={savedReports}
            t={t}
            onSignIn={async () => {
              try {
                await signInWithGoogle();
              } catch (err) {
                console.error('Sign in interrupted:', err);
              }
            }}
            onSignOut={() => signOutUser()}
            onDeleteReport={handleDeleteSavedReport}
            onOpenSavedReport={handleOpenSavedReport}
            onNavigateUnlock={() => {
              setActiveTab('decode');
              setTimeout(() => {
                document.getElementById('premium-tiers')?.scrollIntoView({ behavior: 'smooth' });
              }, 80);
            }}
          />
        )}
      </main>

      {/* Quiet Editorial Footer (No telemetry tickers or fake system bars) */}
      <footer className="border-t border-white/10 mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-xs text-[#8F8B9C]">
          <div className="space-y-1">
            <div className="font-display text-lg text-[#F4F1EA]">SutraAI</div>
            <p>{t.brandPositioning}</p>
          </div>
          <div className="max-w-md sm:text-right leading-relaxed">
            Designed for self-awareness, emotional clarity, and practical personal reflection using Lal Kitab, Bhrigu Nandi Nadi, and classical Numerology. Never fatalistic or fear-based.
          </div>
        </div>
      </footer>
    </div>
  );
}
