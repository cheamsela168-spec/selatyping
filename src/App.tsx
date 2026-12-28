import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, Printer, X } from 'lucide-react';
import { AdminUsersView } from './components/AdminUsersView';
import { AiLessonModal } from './components/AiLessonModal';
import { AnalyticsView } from './components/AnalyticsView';
import { ArcadeGameView } from './components/ArcadeGameView';
import { CertificateModal } from './components/CertificateModal';
import { CurriculumView } from './components/CurriculumView';
import { CustomLessonModal } from './components/CustomLessonModal';
import { Header } from './components/Header';
import { KeyboardMapView } from './components/KeyboardMapView';
import { LeaderboardView } from './components/LeaderboardView';
import { OfficeBooksView } from './components/OfficeBooksView';
import { PreExamView } from './components/PreExamView';
import { ProgressReportModal } from './components/ProgressReportModal';
import { TypingStage } from './components/TypingStage';
import { UserRegistrationModal } from './components/UserRegistrationModal';
import { LESSONS, buildSprintLesson, buildWeakKeysDrill } from './data/lessons';
import {
  checkIsUserAdmin,
  createLearnerId,
  signInWithGoogle,
  signOutUser,
  subscribeToAuth,
  syncDirectLearnerProfile,
  syncSignedInUserProfile,
} from './firebase';
import {
  BadgeDefinition,
  DailyGoalConfig,
  KeyboardLanguage,
  LearnerGender,
  Lesson,
  NavTab,
  SessionResult,
  StudentStorage,
} from './types/typing';
import { getNewlyUnlockedBadgeIds } from './utils/badges';
import {
  StudentBackupPayload,
  clearStudentHistory,
  deleteCustomLessonInStorage,
  importBackupInStorage,
  loadStudentStorage,
  recordSessionInStorage,
  saveArcadeHighScoreInStorage,
  saveCustomLessonInStorage,
  saveStudentStorage,
} from './utils/storage';
import { fireDailyGoalConfetti } from './utils/confetti';
import { playKeySound } from './utils/sound';
import { computeStreakSummary } from './utils/streak';
import {
  PRINT_BLOCKED_EVENT,
  PrintBlockedEventDetail,
  downloadStandalonePrintFile,
} from './utils/printHelper';

const LEARNER_ID_STORAGE_KEY = 'sastratype_learner_id';

export default function App() {
  const [storage, setStorage] = useState<StudentStorage>(() => loadStudentStorage());
  const [learnerId, setLearnerId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(LEARNER_ID_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [activeTab, setActiveTab] = useState<NavTab>('practice');
  const [keyboardMapMode, setKeyboardMapMode] = useState<'tutorial' | 'explorer' | 'heatmap'>('tutorial');
  const [activeLesson, setActiveLesson] = useState<Lesson>(() => LESSONS[0]);
  const [customModalOpen, setCustomModalOpen] = useState<boolean>(false);
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);
  const [editingCustomLesson, setEditingCustomLesson] = useState<Lesson | null>(null);
  const [certificateSession, setCertificateSession] = useState<SessionResult | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState<boolean>(false);
  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<BadgeDefinition[]>([]);
  const [dailyGoalToast, setDailyGoalToast] = useState<{
    minutesJustMet: boolean;
    sessionsJustMet: boolean;
    bothMet: boolean;
  } | null>(null);
  const [printFallback, setPrintFallback] = useState<PrintBlockedEventDetail | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [signingIn, setSigningIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [registerModalOpen, setRegisterModalOpen] = useState<boolean>(false);
  const syncedAuthKeyRef = useRef<string | null>(null);
  const latestStorageRef = useRef<StudentStorage>(storage);
  latestStorageRef.current = storage;
  const learnerIdRef = useRef<string | null>(learnerId);
  learnerIdRef.current = learnerId;

  useEffect(() => {
    const onPrintBlocked = (evt: Event) => {
      const custom = evt as CustomEvent<PrintBlockedEventDetail>;
      if (custom.detail) setPrintFallback(custom.detail);
    };
    window.addEventListener(PRINT_BLOCKED_EVENT, onPrintBlocked);
    return () => window.removeEventListener(PRINT_BLOCKED_EVENT, onPrintBlocked);
  }, []);

  const computeSyncMetrics = useCallback((snapshot: StudentStorage) => {
    const bestWpm = snapshot.sessions.reduce((max, s) => Math.max(max, s.wpm || 0), 0);
    const validAccSessions = snapshot.sessions.filter(
      (s) => Number.isFinite(s.accuracy) && s.accuracy > 0
    );
    const avgAccuracy =
      validAccSessions.length > 0
        ? Math.round(
            validAccSessions.reduce((sum, s) => sum + s.accuracy, 0) / validAccSessions.length
          )
        : 0;
    const completedLessons = Object.values(snapshot.lessonProgress).filter(
      (p) => (p?.completions || 0) > 0
    ).length;

    return {
      bestWpm,
      avgAccuracy,
      completedLessons,
      totalSessions: snapshot.sessions.length,
      arcadeHighScore: snapshot.arcadeHighScore,
    };
  }, []);

  const syncUserProgress = useCallback(
    async (user: User, snapshot: StudentStorage) => {
      const metrics = computeSyncMetrics(snapshot);
      await syncSignedInUserProfile(user, {
        displayName: snapshot.preferences.studentName,
        schoolName: snapshot.preferences.schoolName,
        gender: snapshot.preferences.gender,
        phoneNumber: snapshot.preferences.phoneNumber,
        ...metrics,
        uiLanguage: snapshot.preferences.uiLanguage,
      });
    },
    [computeSyncMetrics]
  );

  const syncDirectLearnerProgress = useCallback(
    async (targetLearnerId: string, snapshot: StudentStorage) => {
      const metrics = computeSyncMetrics(snapshot);
      await syncDirectLearnerProfile(
        targetLearnerId,
        {
          displayName: snapshot.preferences.studentName,
          schoolName: snapshot.preferences.schoolName,
          gender: snapshot.preferences.gender,
          phoneNumber: snapshot.preferences.phoneNumber,
          ...metrics,
          uiLanguage: snapshot.preferences.uiLanguage,
        },
        false
      );
    },
    [computeSyncMetrics]
  );

  useEffect(() => {
    let cancelled = false;
    const unsubscribe = subscribeToAuth((user) => {
      setAuthUser(user);
      setAuthError(null);
      if (!user) {
        setIsAdmin(false);
        setAuthLoading(false);
        syncedAuthKeyRef.current = null;
        return;
      }

      setAuthLoading(true);
      const authKey = `${user.uid}:${user.email || ''}`;

      void (async () => {
        try {
          const adminStatus = await checkIsUserAdmin(user);
          if (!cancelled) {
            setIsAdmin(adminStatus);
          }
        } catch (err) {
          console.error('Admin check failed:', err);
          if (!cancelled) {
            setIsAdmin(false);
          }
        } finally {
          if (!cancelled) {
            setAuthLoading(false);
          }
        }

        if (syncedAuthKeyRef.current !== authKey) {
          syncedAuthKeyRef.current = authKey;
          try {
            await syncUserProgress(user, latestStorageRef.current);
          } catch (err) {
            console.error('User profile sync failed:', err);
          }
        }
      })();
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [syncUserProgress]);

  const handleGoogleSignIn = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user') && !msg.includes('cancelled-popup-request')) {
        setAuthError(
          latestStorageRef.current.preferences.uiLanguage === 'km'
            ? `មិនអាចភ្ជាប់គណនី Google បានទេ (${msg.slice(0, 100)})`
            : `Google sign-in failed (${msg.slice(0, 100)})`
        );
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const handleGoogleSignOut = useCallback(async () => {
    setAuthError(null);
    try {
      await signOutUser();
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  }, []);

  const handleRegisterDirect = useCallback(
    async (
      studentName: string,
      gender: LearnerGender,
      phoneNumber: string,
      schoolName: string,
      lang: 'km' | 'en',
      asNewUser: boolean
    ) => {
      const existingId = learnerIdRef.current;
      const isSwitchingFromExisting = Boolean(existingId && asNewUser);
      const isBrandNew = !existingId || isSwitchingFromExisting;
      const targetId = isBrandNew ? createLearnerId() : existingId;

      const baseStorage = isSwitchingFromExisting
        ? clearStudentHistory(latestStorageRef.current)
        : latestStorageRef.current;

      const next: StudentStorage = {
        ...baseStorage,
        preferences: {
          ...baseStorage.preferences,
          studentName,
          gender,
          phoneNumber,
          schoolName,
          uiLanguage: lang,
        },
      };

      const metrics = computeSyncMetrics(next);
      // Persist to Firestore before committing local registration state so failed
      // cloud writes never leave the user falsely marked as registered locally.
      await syncDirectLearnerProfile(
        targetId,
        {
          displayName: studentName,
          schoolName,
          gender,
          phoneNumber,
          ...metrics,
          uiLanguage: lang,
        },
        isBrandNew
      );

      if (authUser) {
        await syncUserProgress(authUser, next);
      }

      latestStorageRef.current = next;
      saveStudentStorage(next);
      try {
        localStorage.setItem(LEARNER_ID_STORAGE_KEY, targetId);
      } catch {
        // ignore storage write failure
      }
      learnerIdRef.current = targetId;
      setLearnerId(targetId);
      setStorage(next);
    },
    [authUser, computeSyncMetrics, syncUserProgress]
  );

  const handleUpdatePreferences = useCallback(
    (patch: Partial<StudentStorage['preferences']>) => {
      setStorage((prev) => {
        const next: StudentStorage = {
          ...prev,
          preferences: {
            ...prev.preferences,
            ...patch,
          },
        };
        saveStudentStorage(next);
        return next;
      });
    },
    []
  );

  const handleDismissBadges = useCallback(() => {
    setNewlyUnlockedBadges((curr) => (curr.length === 0 ? curr : []));
  }, []);

  const checkDailyGoalCompletion = useCallback(
    (prev: StudentStorage, next: StudentStorage) => {
      const before = computeStreakSummary(prev.sessions, prev.preferences.dailyGoal);
      const after = computeStreakSummary(next.sessions, next.preferences.dailyGoal);
      const minutesJustMet =
        before.minutesProgressPct < 100 && after.minutesProgressPct >= 100;
      const sessionsJustMet =
        before.sessionsProgressPct < 100 && after.sessionsProgressPct >= 100;
      const bothJustMet = !before.goalMetToday && after.goalMetToday;
      if (minutesJustMet || sessionsJustMet) {
        queueMicrotask(() => {
          playKeySound('goal', next.preferences.soundEnabled, {
            profile: next.preferences.soundProfile,
            volume: next.preferences.soundVolume,
          });
          if (bothJustMet) {
            fireDailyGoalConfetti();
          }
          setDailyGoalToast({
            minutesJustMet,
            sessionsJustMet,
            bothMet: after.goalMetToday,
          });
        });
      }
    },
    []
  );

  const handleSessionComplete = useCallback(
    (result: SessionResult, charUpdates: Record<string, { hits: number; misses: number }>) => {
      setStorage((prev) => {
        const next = recordSessionInStorage(prev, result, charUpdates);
        const unlocked = getNewlyUnlockedBadgeIds(prev.unlockedBadges, next.unlockedBadges);
        if (unlocked.length > 0) {
          queueMicrotask(() => setNewlyUnlockedBadges(unlocked));
        }
        checkDailyGoalCompletion(prev, next);
        const activeLearnerId = learnerIdRef.current;
        if (authUser || activeLearnerId) {
          queueMicrotask(() => {
            if (authUser) {
              void syncUserProgress(authUser, next).catch((err) =>
                console.error('Session cloud sync failed:', err)
              );
            }
            if (activeLearnerId) {
              void syncDirectLearnerProgress(activeLearnerId, next).catch((err) =>
                console.error('Direct learner cloud sync failed:', err)
              );
            }
          });
        }
        return next;
      });
    },
    [authUser, checkDailyGoalCompletion, syncDirectLearnerProgress, syncUserProgress]
  );

  const handleArcadeComplete = useCallback(
    (
      result: SessionResult,
      charUpdates: Record<string, { hits: number; misses: number }>,
      score: number
    ) => {
      setStorage((prev) => {
        const withSession = recordSessionInStorage(prev, result, charUpdates);
        const next = saveArcadeHighScoreInStorage(withSession, score);
        const unlocked = getNewlyUnlockedBadgeIds(prev.unlockedBadges, next.unlockedBadges);
        if (unlocked.length > 0) {
          queueMicrotask(() => setNewlyUnlockedBadges(unlocked));
        }
        checkDailyGoalCompletion(prev, next);
        const activeLearnerId = learnerIdRef.current;
        if (authUser || activeLearnerId) {
          queueMicrotask(() => {
            if (authUser) {
              void syncUserProgress(authUser, next).catch((err) =>
                console.error('Arcade cloud sync failed:', err)
              );
            }
            if (activeLearnerId) {
              void syncDirectLearnerProgress(activeLearnerId, next).catch((err) =>
                console.error('Direct learner arcade sync failed:', err)
              );
            }
          });
        }
        return next;
      });
    },
    [authUser, checkDailyGoalCompletion, syncDirectLearnerProgress, syncUserProgress]
  );

  const handleUpdateDailyGoal = useCallback(
    (goal: DailyGoalConfig) => {
      handleUpdatePreferences({ dailyGoal: goal });
    },
    [handleUpdatePreferences]
  );

  const handleSaveCustomLesson = useCallback((lesson: Lesson, startNow: boolean) => {
    setStorage((prev) => saveCustomLessonInStorage(prev, lesson));
    setCustomModalOpen(false);
    setAiModalOpen(false);
    setEditingCustomLesson(null);
    if (startNow) {
      setActiveLesson(lesson);
      setActiveTab('practice');
    }
  }, []);

  const handleDeleteCustomLesson = useCallback(
    (lessonId: string) => {
      setStorage((prev) => deleteCustomLessonInStorage(prev, lessonId));
      if (activeLesson.id === lessonId) {
        setActiveLesson(LESSONS[0]);
      }
    },
    [activeLesson.id]
  );

  const weakestCharsList = useMemo(() => {
    return Object.values(storage.charStats)
      .filter((st) => st.hits + st.misses >= 1 && st.char !== ' ')
      .sort((a, b) => {
        const accA = a.hits / (a.hits + a.misses);
        const accB = b.hits / (b.hits + b.misses);
        return accA - accB || b.misses - a.misses;
      })
      .slice(0, 5)
      .map((s) => s.char);
  }, [storage.charStats]);

  const handleLaunchWeakKeysDrill = useCallback(
    (explicitChars?: string[]) => {
      const targetChars =
        explicitChars && explicitChars.length > 0 ? explicitChars : weakestCharsList;
      const drill = buildWeakKeysDrill(targetChars);
      setActiveLesson(drill);
      setActiveTab('practice');
    },
    [weakestCharsList]
  );

  const handleQuickDrill = useCallback(() => {
    if (weakestCharsList.length > 0) {
      handleLaunchWeakKeysDrill(weakestCharsList);
      return;
    }
    const nextUncompleted =
      LESSONS.find((l) => !(storage.lessonProgress[l.id]?.completions > 0)) ||
      LESSONS[(LESSONS.findIndex((l) => l.id === activeLesson.id) + 1) % LESSONS.length];
    setActiveLesson(nextUncompleted);
    setActiveTab('practice');
  }, [weakestCharsList, handleLaunchWeakKeysDrill, storage.lessonProgress, activeLesson.id]);

  const handleClearHistory = useCallback(() => {
    setStorage((prev) => clearStudentHistory(prev));
  }, []);

  const handleImportBackup = useCallback(
    (backup: StudentBackupPayload, mode: 'merge' | 'replace') => {
      const { next, summary } = importBackupInStorage(storage, backup, mode);
      setStorage(next);
      return summary;
    },
    [storage]
  );

  const uiLang = storage.preferences.uiLanguage;
  const theme = storage.preferences.theme;
  const km = uiLang === 'km';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const handleToggleLanguage = useCallback(() => {
    handleUpdatePreferences({
      uiLanguage: uiLang === 'km' ? 'en' : 'km',
    });
  }, [uiLang, handleUpdatePreferences]);

  const handleToggleTheme = useCallback(() => {
    handleUpdatePreferences({
      theme: theme === 'dark' ? 'light' : 'dark',
    });
  }, [theme, handleUpdatePreferences]);

  return (
    <>
      {activeTab === 'practice' ? (
        <TypingStage
          lesson={activeLesson}
          customLessons={storage.customLessons}
          uiLang={uiLang}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onSelectLesson={(lesson) => setActiveLesson(lesson)}
          onGoHome={() => setActiveTab('curriculum')}
          onOpenCustomModal={() => {
            setEditingCustomLesson(null);
            setCustomModalOpen(true);
          }}
          onOpenAiModal={() => setAiModalOpen(true)}
          onOpenArcade={() => setActiveTab('arcade')}
          onOpenExam={() => setActiveTab('exam')}
          onOpenBooks={() => setActiveTab('books')}
          onOpenLeaderboard={() => setActiveTab('leaderboard')}
          onOpenRegister={() => setRegisterModalOpen(true)}
          onOpenAdmin={() => setActiveTab('admin')}
          onOpenCertificate={(session) => setCertificateSession(session)}
          authUser={authUser}
          registeredName={learnerId ? storage.preferences.studentName : undefined}
          isAdmin={isAdmin}
          inputMode={storage.preferences.inputMode}
          showKeyboard={storage.preferences.showKeyboard}
          keyboardSize={storage.preferences.keyboardSize}
          showHands={storage.preferences.showHands}
          soundEnabled={storage.preferences.soundEnabled}
          soundProfile={storage.preferences.soundProfile}
          soundVolume={storage.preferences.soundVolume}
          errorSoundEnabled={storage.preferences.errorSoundEnabled}
          khmerFont={storage.preferences.khmerFont}
          onUpdatePreferences={handleUpdatePreferences}
          onSessionComplete={handleSessionComplete}
          onPracticeWeakKeys={() => handleLaunchWeakKeysDrill()}
          newlyUnlockedBadges={newlyUnlockedBadges}
          onDismissBadges={handleDismissBadges}
        />
      ) : (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
          <Header
            activeTab={activeTab}
            uiLang={uiLang}
            theme={theme}
            authUser={authUser}
            registeredName={learnerId ? storage.preferences.studentName : undefined}
            isAdmin={isAdmin}
            signingIn={signingIn}
            onToggleLanguage={handleToggleLanguage}
            onToggleTheme={handleToggleTheme}
            onSelectTab={(tab) => {
              setNewlyUnlockedBadges([]);
              setActiveTab(tab);
            }}
            onQuickDrill={handleQuickDrill}
            onOpenRegister={() => setRegisterModalOpen(true)}
          />

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
            {activeTab === 'arcade' && (
              <ArcadeGameView
                uiLang={uiLang}
                khmerFont={storage.preferences.khmerFont}
                inputMode={storage.preferences.inputMode}
                soundEnabled={storage.preferences.soundEnabled}
                soundProfile={storage.preferences.soundProfile}
                highScore={storage.arcadeHighScore}
                studentName={storage.preferences.studentName}
                onUpdatePreferences={handleUpdatePreferences}
                onCompleteArcadeRun={handleArcadeComplete}
                onPracticeWeakKeys={() => handleLaunchWeakKeysDrill()}
                newlyUnlockedBadges={newlyUnlockedBadges}
              />
            )}

            {activeTab === 'exam' && (
              <PreExamView
                uiLang={uiLang}
                khmerFont={storage.preferences.khmerFont}
                inputMode={storage.preferences.inputMode}
                soundEnabled={storage.preferences.soundEnabled}
                soundProfile={storage.preferences.soundProfile}
                soundVolume={storage.preferences.soundVolume}
                errorSoundEnabled={storage.preferences.errorSoundEnabled}
                studentName={storage.preferences.studentName}
                sessions={storage.sessions}
                onUpdateInputMode={(mode) => handleUpdatePreferences({ inputMode: mode })}
                onSessionComplete={handleSessionComplete}
                onOpenCertificate={(session) => setCertificateSession(session)}
              />
            )}

            {activeTab === 'books' && <OfficeBooksView uiLang={uiLang} />}

            {activeTab === 'leaderboard' && (
              <LeaderboardView
                uiLang={uiLang}
                studentName={storage.preferences.studentName}
                schoolName={storage.preferences.schoolName}
                isAdmin={isAdmin}
                currentEntryId={authUser?.uid || learnerId}
                sessions={storage.sessions}
                lessonProgress={storage.lessonProgress}
                customLessons={storage.customLessons}
                arcadeHighScore={storage.arcadeHighScore}
                dailyGoalMinutes={storage.preferences.dailyGoal.targetMinutes}
                dailyGoalSessions={storage.preferences.dailyGoal.targetSessions}
                onUpdateProfileNames={(studentName, schoolName) =>
                  handleUpdatePreferences({ studentName, schoolName })
                }
                onOpenCertificate={(session) => setCertificateSession(session)}
                onStartPractice={() => setActiveTab('practice')}
              />
            )}

            {activeTab === 'curriculum' && (
              <CurriculumView
                uiLang={uiLang}
                sessions={storage.sessions}
                dailyGoal={storage.preferences.dailyGoal}
                lessonProgress={storage.lessonProgress}
                customLessons={storage.customLessons}
                arcadeHighScore={storage.arcadeHighScore}
                unlockedBadges={storage.unlockedBadges}
                activeLessonId={activeLesson.id}
                onUpdateDailyGoal={handleUpdateDailyGoal}
                onStartLesson={(lesson) => {
                  setNewlyUnlockedBadges([]);
                  setActiveLesson(lesson);
                  setActiveTab('practice');
                }}
                onStartSprint={(durationSec, lang) => {
                  setNewlyUnlockedBadges([]);
                  const sprint = buildSprintLesson(durationSec, lang);
                  setActiveLesson(sprint);
                  setActiveTab('practice');
                }}
                onOpenArcade={() => setActiveTab('arcade')}
                onCreateCustomLesson={() => {
                  setEditingCustomLesson(null);
                  setCustomModalOpen(true);
                }}
                onOpenAiLesson={() => setAiModalOpen(true)}
                onEditCustomLesson={(lesson) => {
                  setEditingCustomLesson(lesson);
                  setCustomModalOpen(true);
                }}
                onDeleteCustomLesson={handleDeleteCustomLesson}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsView
                uiLang={uiLang}
                studentStorage={storage}
                sessions={storage.sessions}
                charStats={storage.charStats}
                lessonProgress={storage.lessonProgress}
                customLessons={storage.customLessons}
                arcadeHighScore={storage.arcadeHighScore}
                unlockedBadges={storage.unlockedBadges}
                dailyGoal={storage.preferences.dailyGoal}
                onUpdateDailyGoal={handleUpdateDailyGoal}
                onPracticeWeakKeys={(chars) => handleLaunchWeakKeysDrill(chars)}
                onOpenHeatmap={() => {
                  setKeyboardMapMode('heatmap');
                  setActiveTab('keyboard');
                }}
                onOpenCertificate={(session) => setCertificateSession(session)}
                onExportPdfReport={() => setReportModalOpen(true)}
                onImportBackup={handleImportBackup}
                onClearHistory={handleClearHistory}
                onStartPracticing={() => setActiveTab('practice')}
              />
            )}

            {activeTab === 'keyboard' && (
              <KeyboardMapView
                uiLang={uiLang}
                charStats={storage.charStats}
                initialMode={keyboardMapMode}
                onPracticeWeakKeys={(chars) => handleLaunchWeakKeysDrill(chars)}
                soundEnabled={storage.preferences.soundEnabled}
                soundProfile={storage.preferences.soundProfile}
                keyboardSize={storage.preferences.keyboardSize}
                onUpdateKeyboardSize={(keyboardSize) =>
                  handleUpdatePreferences({ keyboardSize })
                }
              />
            )}

            {activeTab === 'admin' && (
              <AdminUsersView
                uiLang={uiLang}
                authUser={authUser}
                authLoading={authLoading}
                isAdmin={isAdmin}
                signingIn={signingIn}
                authError={authError}
                onSignIn={() => void handleGoogleSignIn()}
                onSignOut={() => void handleGoogleSignOut()}
                onBackToPractice={() => setActiveTab('practice')}
              />
            )}
          </main>

          <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8 dark:text-slate-400">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-slate-700 dark:text-slate-200">Sela Typing</span>
                <span aria-hidden="true">·</span>
                <span className="font-khmer-ui font-medium text-slate-700 dark:text-slate-200">
                  រៀបរៀងដោយ មជ្ឈមណ្ឌលបណ្តុះបណ្តាល អ អិល ស៊ី
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-khmer-ui">
                  {km
                    ? 'កម្មវិធីហ្វឹកហាត់វាយអក្សរខ្មែរយូនីកូដ និងអង់គ្លេស'
                    : 'Bilingual Khmer Unicode & English Typing Studio'}
                </span>
              </div>
              <div className="font-khmer-ui flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('practice')}
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {km ? 'បន្តការហ្វឹកហាត់' : 'Resume Practice'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('arcade')}
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {km ? 'ហ្គេមអក្សរ' : 'Arcade Game'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('exam')}
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {km ? 'តេសមុនប្រឡងការីកុំព្យូទ័រ' : 'Pre-Exam Test'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('books')}
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {km ? 'សៀវភៅ Office' : 'Office Books'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('curriculum')}
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {km ? 'កម្មវិធីសិក្សា' : 'Curriculum'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('leaderboard')}
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {km ? 'ចំណាត់ថ្នាក់' : 'Leaderboard'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('keyboard')}
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {km ? 'ប្លង់ក្តាចុច NiDA & EN' : 'NiDA & QWERTY Guide'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {km ? 'វឌ្ឍនភាព' : 'Progress Analytics'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('admin')}
                  data-testid="footer-admin-link"
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {km ? 'អ្នកគ្រប់គ្រងប្រព័ន្ធ' : 'System Admin'}
                </button>
              </div>
            </div>
          </footer>
        </div>
      )}

      {customModalOpen && (
        <CustomLessonModal
          uiLang={uiLang}
          initialLesson={editingCustomLesson}
          onClose={() => {
            setCustomModalOpen(false);
            setEditingCustomLesson(null);
          }}
          onSaveAndPractice={(lesson) => handleSaveCustomLesson(lesson, true)}
          onSaveOnly={(lesson) => handleSaveCustomLesson(lesson, false)}
        />
      )}

      {aiModalOpen && (
        <AiLessonModal
          uiLang={uiLang}
          onClose={() => setAiModalOpen(false)}
          onSaveAndPractice={(lesson) => handleSaveCustomLesson(lesson, true)}
          onSaveOnly={(lesson) => handleSaveCustomLesson(lesson, false)}
        />
      )}

      {registerModalOpen && (
        <UserRegistrationModal
          uiLang={uiLang}
          learnerId={learnerId}
          initialStudentName={storage.preferences.studentName}
          initialGender={storage.preferences.gender || ''}
          initialPhoneNumber={storage.preferences.phoneNumber || ''}
          initialSchoolName={storage.preferences.schoolName}
          bestWpm={storage.sessions.reduce((max, s) => Math.max(max, s.wpm || 0), 0)}
          totalSessions={storage.sessions.length}
          arcadeHighScore={storage.arcadeHighScore}
          onRegisterDirect={handleRegisterDirect}
          onClose={() => setRegisterModalOpen(false)}
        />
      )}

      {certificateSession && (
        <CertificateModal
          uiLang={uiLang}
          session={certificateSession}
          initialStudentName={storage.preferences.studentName}
          initialSchoolName={storage.preferences.schoolName}
          onUpdateProfileNames={(studentName, schoolName) =>
            handleUpdatePreferences({ studentName, schoolName })
          }
          onClose={() => setCertificateSession(null)}
        />
      )}

      {reportModalOpen && (
        <ProgressReportModal
          uiLang={uiLang}
          sessions={storage.sessions}
          charStats={storage.charStats}
          lessonProgress={storage.lessonProgress}
          customLessons={storage.customLessons}
          dailyGoal={storage.preferences.dailyGoal}
          arcadeHighScore={storage.arcadeHighScore}
          unlockedBadges={storage.unlockedBadges}
          initialStudentName={storage.preferences.studentName}
          initialSchoolName={storage.preferences.schoolName}
          onUpdateProfileNames={(studentName, schoolName) =>
            handleUpdatePreferences({ studentName, schoolName })
          }
          onClose={() => setReportModalOpen(false)}
        />
      )}
      {dailyGoalToast && (
        <div
          role="status"
          aria-live="polite"
          className="font-khmer-ui fixed bottom-5 left-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-emerald-200 bg-white p-4 shadow-xl dark:border-emerald-800 dark:bg-slate-900"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {dailyGoalToast.bothMet
                ? km
                  ? 'អបអរសាទរ! គ្រប់គោលដៅថ្ងៃនេះហើយ'
                  : 'Daily Goal Completed!'
                : dailyGoalToast.minutesJustMet
                ? km
                  ? 'គ្រប់នាទីហ្វឹកហាត់ថ្ងៃនេះហើយ!'
                  : 'Practice Time Goal Reached!'
                : km
                ? 'គ្រប់ចំនួនមេរៀនថ្ងៃនេះហើយ!'
                : 'Lesson Goal Reached!'}
            </div>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {dailyGoalToast.bothMet
                ? km
                  ? 'អ្នកបានសម្រេចទាំងពេលវេលា និងចំនួនមេរៀនគោលដៅប្រចាំថ្ងៃ។'
                  : 'You hit both your daily practice time and lesson targets.'
                : dailyGoalToast.minutesJustMet
                ? km
                  ? 'បន្តហ្វឹកហាត់ដើម្បីបញ្ចប់ចំនួនមេរៀនគោលដៅផងដែរ។'
                  : 'Keep going to complete your daily lesson count target too.'
                : km
                ? 'បន្តហ្វឹកហាត់បន្ថែមដើម្បីគ្រប់នាទីគោលដៅប្រចាំថ្ងៃ។'
                : 'Keep going to complete your daily practice time target too.'}
            </p>
            {activeTab !== 'curriculum' && (
              <button
                type="button"
                onClick={() => {
                  setDailyGoalToast(null);
                  setActiveTab('curriculum');
                }}
                className="mt-2 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                {km ? 'មើលវឌ្ឍនភាពប្រចាំថ្ងៃ →' : 'View daily progress →'}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setDailyGoalToast(null)}
            aria-label={km ? 'បិទការជូនដំណឹង' : 'Dismiss notification'}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {printFallback && (
        <div
          role="alert"
          aria-live="assertive"
          className="font-khmer-ui fixed bottom-5 right-5 z-[60] flex max-w-sm items-start gap-3 rounded-xl border border-amber-300 bg-white p-4 shadow-xl print:hidden dark:border-amber-700 dark:bg-slate-900"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <Printer className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {km
                ? 'ផ្ទាំងមើលសាកល្បងបានបិទការបោះពុម្ពផ្ទាល់'
                : 'Preview frame blocked direct printing'}
            </div>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {km
                ? 'សូមទាញយកឯកសារ HTML សម្រាប់បោះពុម្ព រួចបើកក្នុង Browser ដើម្បីព្រីន ឬ Save PDF បាន ១០០%។'
                : 'Download the print-ready HTML file and open it in your browser to print or save as PDF.'}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  downloadStandalonePrintFile(printFallback.elementId, {
                    title: printFallback.title,
                    landscape: printFallback.landscape,
                    fileName: printFallback.fileName,
                    uiLang: printFallback.uiLang,
                  });
                  setPrintFallback(null);
                }}
                className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
              >
                {km ? 'ទាញយកឯកសារព្រីន (HTML)' : 'Download Printable HTML'}
              </button>
              <button
                type="button"
                onClick={() => setPrintFallback(null)}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {km ? 'បិទ' : 'Dismiss'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
