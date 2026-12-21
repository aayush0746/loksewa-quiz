"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";
import {
  CheckCircle2,
  Clock,
  LogOut,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Layers,
} from "lucide-react";
import {
  JURISDICTIONS,
  MODULE_CONFIGS,
  getModuleConfig,
  type ModuleConfig,
  type QuizModuleId,
} from "@/lib/syllabus";
import type { ExamWindowState } from "@/lib/time-window";
import type { OptionKey } from "@/lib/scoring";
import type {
  ActiveQuizPayload,
  ClientQuizQuestion,
  SubmittedQuizPayload,
} from "@/lib/quiz-service";
import { withBasePath } from "@/lib/site-url";

type AttemptStatusSummary =
  | { kind: "NOT_STARTED" }
  | ActiveQuizPayload
  | SubmittedQuizPayload;

interface StatusResponse {
  module: QuizModuleId;
  window: ExamWindowState;
  authenticated: boolean;
  attemptState: AttemptStatusSummary | null;
}


function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

function formatNptTimeFromMs(utcMs: number): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date(utcMs));
}

function formatNptFullFromIso(iso: string): string {
  return (
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kathmandu",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(new Date(iso)) + " NPT"
  );
}

export function QuizPortal({
  initialWindow,
  initialModule = "AHW_4TH",
}: {
  initialWindow: ExamWindowState;
  initialModule?: QuizModuleId;
}) {
  const { data: session, status: authStatus } = useSession();

  const [selectedModule, setSelectedModule] =
    useState<QuizModuleId>(initialModule);
  const moduleConfig = useMemo(
    () => getModuleConfig(selectedModule),
    [selectedModule]
  );

  const [windowState, setWindowState] = useState<ExamWindowState>(initialWindow);
  const [serverOffsetMs, setServerOffsetMs] = useState<number>(() => {
    return new Date(initialWindow.nowIso).getTime() - Date.now();
  });
  const [nowMs, setNowMs] = useState<number>(() =>
    new Date(initialWindow.nowIso).getTime()
  );

  const [attemptState, setAttemptState] = useState<AttemptStatusSummary | null>(
    null
  );
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizPayload | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [loadingStatus, setLoadingStatus] = useState(true);
  const [startingQuiz, setStartingQuiz] = useState(false);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [retryingEmail, setRetryingEmail] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showSyllabus, setShowSyllabus] = useState(false);

  const autoSubmittedRef = useRef(false);
  const windowTransitionRef = useRef<string | null>(null);

  const applyStatusResponse = useCallback((data: StatusResponse) => {
    const serverMs = new Date(data.window.nowIso).getTime();
    setWindowState(data.window);
    setServerOffsetMs(serverMs - Date.now());
    setNowMs(serverMs);
    setAttemptState(data.attemptState);
    if (data.attemptState?.kind === "IN_PROGRESS") {
      setActiveQuiz(data.attemptState);
      setCurrentIndex(0);
    } else {
      setActiveQuiz(null);
    }
    setErrorMessage(null);
  }, []);

  const fetchStatus = useCallback(
    async (mod: QuizModuleId = selectedModule) => {
      try {
        const res = await fetch(withBasePath(`/api/quiz/status?module=${mod}`), {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Unable to fetch exam portal status");
        const data = (await res.json()) as StatusResponse;
        applyStatusResponse(data);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to connect to server"
        );
      } finally {
        setLoadingStatus(false);
      }
    },
    [selectedModule, applyStatusResponse]
  );

  // Fetch status on auth settle or module switch
  useEffect(() => {
    if (authStatus === "loading") return;
    let cancelled = false;
    fetch(withBasePath(`/api/quiz/status?module=${selectedModule}`), {
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Unable to fetch exam portal status");
        return (await res.json()) as StatusResponse;
      })
      .then((data) => {
        if (!cancelled) applyStatusResponse(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to connect to server"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingStatus(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authStatus, selectedModule, applyStatusResponse]);

  const handleSubmitQuiz = useCallback(
    async (
      reason: "USER_SUBMIT" | "TIME_EXPIRED_45M" | "PORTAL_CLOSED_9PM"
    ) => {
      if (!activeQuiz || submittingQuiz) return;
      setSubmittingQuiz(true);
      setShowSubmitModal(false);
      setErrorMessage(null);

      try {
        const res = await fetch(withBasePath("/api/quiz/submit"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            attemptId: activeQuiz.attemptId,
            reason,
          }),
          signal: AbortSignal.timeout(20_000),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Submission failed");
        }
        setActiveQuiz(null);
        setAttemptState(data.submitted as SubmittedQuizPayload);
        await fetchStatus(activeQuiz.module);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to submit quiz"
        );
        await fetchStatus(activeQuiz.module);
      } finally {
        setSubmittingQuiz(false);
      }
    },
    [activeQuiz, submittingQuiz, fetchStatus]
  );

  useEffect(() => {
    const timer = setInterval(() => {
      const currentNowMs = Date.now() + serverOffsetMs;
      setNowMs(currentNowMs);

      if (activeQuiz && !autoSubmittedRef.current) {
        const deadlineMs = new Date(activeQuiz.deadlineAtIso).getTime();
        if (currentNowMs >= deadlineMs) {
          autoSubmittedRef.current = true;
          void handleSubmitQuiz("TIME_EXPIRED_45M");
        }
      }

      if (!windowState.isOpen) {
        const openMs = new Date(windowState.nextOpenAtIso).getTime();
        if (currentNowMs >= openMs) {
          const marker = `open-${windowState.nextOpenAtIso}`;
          if (windowTransitionRef.current !== marker) {
            windowTransitionRef.current = marker;
            void fetchStatus(selectedModule);
          }
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [
    serverOffsetMs,
    activeQuiz,
    windowState.isOpen,
    windowState.nextOpenAtIso,
    handleSubmitQuiz,
    fetchStatus,
    selectedModule,
  ]);

  useEffect(() => {
    const syncTimer = setInterval(() => {
      if (!activeQuiz) {
        void fetchStatus(selectedModule);
      }
    }, 30_000);
    return () => clearInterval(syncTimer);
  }, [activeQuiz, fetchStatus, selectedModule]);

  const handleModuleChange = (nextModule: QuizModuleId) => {
    if (nextModule === selectedModule || activeQuiz) return;
    setLoadingStatus(true);
    setSelectedModule(nextModule);
  };

  const handleStartOrResume = useCallback(async () => {
    setStartingQuiz(true);
    setErrorMessage(null);
    autoSubmittedRef.current = false;

    try {
      const res = await fetch(withBasePath("/api/quiz/start"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ module: selectedModule }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.window) {
          const serverMs = new Date(data.window.nowIso).getTime();
          setWindowState(data.window);
          setServerOffsetMs(serverMs - Date.now());
          setNowMs(serverMs);
        }
        throw new Error(data.error || "Could not start quiz");
      }

      if (data.window) {
        const serverMs = new Date(data.window.nowIso).getTime();
        setWindowState(data.window);
        setServerOffsetMs(serverMs - Date.now());
        setNowMs(serverMs);
      }

      const payload = data.payload as ActiveQuizPayload | SubmittedQuizPayload;
      if (payload.kind === "ALREADY_SUBMITTED") {
        setActiveQuiz(null);
        setAttemptState(payload);
      } else {
        setActiveQuiz(payload);
        setCurrentIndex(0);
        setAttemptState(payload);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to start exam"
      );
    } finally {
      setStartingQuiz(false);
    }
  }, [selectedModule]);

  const remainingQuizSeconds = useMemo(() => {
    if (!activeQuiz) return 0;
    const deadlineMs = new Date(activeQuiz.deadlineAtIso).getTime();
    return Math.max(0, Math.ceil((deadlineMs - nowMs) / 1000));
  }, [activeQuiz, nowMs]);

  const handleSelectOption = async (
    question: ClientQuizQuestion,
    choice: OptionKey | null
  ) => {
    if (!activeQuiz || submittingQuiz) return;

    const previous = question.selectedOption;
    setActiveQuiz((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        questions: prev.questions.map((q) =>
          q.attemptQuestionId === question.attemptQuestionId
            ? { ...q, selectedOption: choice }
            : q
        ),
      };
    });

    setSaveMessage("Saving...");

    try {
      const res = await fetch(withBasePath("/api/quiz/answer"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId: activeQuiz.attemptId,
          attemptQuestionId: question.attemptQuestionId,
          selectedOption: choice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409 && data.submitted) {
          setActiveQuiz(null);
          setAttemptState(data.submitted as SubmittedQuizPayload);
          return;
        }
        throw new Error(data.error || "Could not save selection");
      }
      setSaveMessage("Saved");
    } catch (err) {
      setActiveQuiz((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          questions: prev.questions.map((q) =>
            q.attemptQuestionId === question.attemptQuestionId
              ? { ...q, selectedOption: previous }
              : q
          ),
        };
      });
      setSaveMessage(null);
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to save answer"
      );
    }
  };

  const handleRetryEmail = async (attemptId: string) => {
    setRetryingEmail(true);
    setErrorMessage(null);
    try {
      const res = await fetch(withBasePath("/api/quiz/retry-email"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Email retry failed");
      await fetchStatus(selectedModule);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to resend result email"
      );
    } finally {
      setRetryingEmail(false);
    }
  };

  const answeredCount = useMemo(() => {
    if (!activeQuiz) return 0;
    return activeQuiz.questions.filter((q) => q.selectedOption !== null).length;
  }, [activeQuiz]);

  const currentQuestion = activeQuiz?.questions[currentIndex] ?? null;

  return (
    <div className="flex-1 flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500">
              {moduleConfig.commission}
            </div>
            <h1 className="text-base sm:text-lg font-semibold text-slate-900">
              {moduleConfig.jurisdiction} Loksewa Quiz ·{" "}
              {moduleConfig.level === "4TH_AHW" ? "4th Level AHW" : "5th Level HA"}
            </h1>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs sm:text-sm bg-slate-100 px-3 py-1.5 rounded-full text-slate-700 font-mono">
              <Clock className="w-4 h-4 text-slate-500" />
              <span>{formatNptTimeFromMs(nowMs)} NPT</span>
            </div>

            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
              OPEN 24/7
            </span>

            {session?.user && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <span className="text-xs text-slate-600 hidden sm:inline">
                  {session.user.email}
                </span>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8">

        {/* Module Selector (hidden during an active quiz attempt) */}
        {!activeQuiz && (
          <div className="mb-6 bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs space-y-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider px-1 mb-2">
                <Layers className="w-3.5 h-3.5" />
                1. Select Province / Federal Commission
              </div>
              <div className="flex flex-wrap gap-1.5">
                {JURISDICTIONS.map((jur) => {
                  const isActiveJur =
                    moduleConfig.jurisdiction === jur.id;
                  return (
                    <button
                      key={jur.id}
                      type="button"
                      onClick={() => {
                        if (isActiveJur) return;
                        const nextId =
                          moduleConfig.level === "4TH_AHW" && jur.ahwModuleId
                            ? jur.ahwModuleId
                            : jur.haModuleId;
                        handleModuleChange(nextId);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        isActiveJur
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {jur.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1 mb-2">
                2. Select Exam Level ({moduleConfig.jurisdiction})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(() => {
                  const jur =
                    JURISDICTIONS.find(
                      (j) => j.id === moduleConfig.jurisdiction
                    ) ?? JURISDICTIONS[0];
                  const ahwMod = jur.ahwModuleId
                    ? MODULE_CONFIGS[jur.ahwModuleId]
                    : null;
                  const haMod = MODULE_CONFIGS[jur.haModuleId];
                  const cards: {
                    key: string;
                    mod: ModuleConfig | null;
                    fallbackTitle: string;
                  }[] = [
                    {
                      key: "AHW_4TH",
                      mod: ahwMod,
                      fallbackTitle: `${jur.label} · 4th Level AHW`,
                    },
                    {
                      key: "HA_5TH",
                      mod: haMod,
                      fallbackTitle: `${jur.label} · 5th Level HA`,
                    },
                  ];

                  return cards.map((card) => {
                    if (!card.mod) {
                      return (
                        <div
                          key={card.key}
                          className="text-left p-3.5 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 opacity-70"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-600">
                              {card.fallbackTitle}
                            </span>
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
                              Not in PDF
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            Bagmati Province AHW syllabus is not published in the uploaded PDF.
                          </div>
                        </div>
                      );
                    }

                    const mod = card.mod;
                    const isSelected = mod.id === selectedModule;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => handleModuleChange(mod.id)}
                        className={`text-left p-3.5 rounded-lg border transition cursor-pointer ${
                          isSelected
                            ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {mod.shortLabel}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                              mod.pyqFocus
                                ? "bg-purple-100 text-purple-800"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {mod.sharedQuestionsCount} Shared +{" "}
                            {mod.uniqueQuestionsCount} Unique
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 mt-1">
                          {mod.description}
                        </div>
                      </button>
                    );
                  });
                })()}
              </div>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Loading State */}
        {(authStatus === "loading" || loadingStatus) && !activeQuiz ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            Loading {moduleConfig.shortLabel} exam portal status...
          </div>
        ) : !session?.user ? (
          /* Unauthenticated View */
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
              <div className="max-w-2xl">
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md mb-3">
                  {moduleConfig.serviceNp}
                </span>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  {moduleConfig.badgeLabel} — Daily First Paper Quiz
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  Sign in with your Google account to take the exam anytime.
                  The portal is <strong>open 24/7</strong> with a{" "}
                  <strong>45-minute</strong> timer per attempt.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-sm">
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="font-semibold text-slate-900">
                      {moduleConfig.totalQuestions} Questions ×{" "}
                      {moduleConfig.marksPerQuestion} Marks
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {moduleConfig.fullMarks} Full Marks ·{" "}
                      {moduleConfig.passMarks} Pass Marks ·{" "}
                      {moduleConfig.negativeMarkPerWrong > 0
                        ? `20% Negative Marking (-${moduleConfig.negativeMarkPerWrong.toFixed(1)}; 0 if skipped)`
                        : "No Negative Marking"}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="font-semibold text-slate-900">
                      {moduleConfig.sharedQuestionsCount} Shared +{" "}
                      {moduleConfig.uniqueQuestionsCount} Unique
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {moduleConfig.pyqFocus
                        ? "Mostly PYQs & high-yield important HA questions"
                        : "Daily common + AI-generated syllabus questions"}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="font-semibold text-slate-900">
                      {moduleConfig.durationMinutes}-Minute Auto-Submit
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Open 24/7 — auto-submits after {moduleConfig.durationMinutes} min
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="font-semibold text-slate-900">
                      Email-Only Result
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Scores are hidden on screen and sent straight to your Gmail
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => signIn("google")}
                  className="inline-flex items-center justify-center gap-2.5 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm px-5 py-3 rounded-lg shadow-xs transition cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Continue with Google
                </button>
              </div>
            </div>

            <SyllabusAccordion
              config={moduleConfig}
              open={showSyllabus}
              onToggle={() => setShowSyllabus((s) => !s)}
            />
          </div>
        ) : activeQuiz && currentQuestion ? (
          /* Active Quiz Runner */
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-4">
                <div>
                  <div className="text-xs text-slate-500">Time Remaining</div>
                  <div
                    className={`text-xl font-mono font-bold ${
                      remainingQuizSeconds <= 60
                        ? "text-red-600"
                        : remainingQuizSeconds <= 300
                          ? "text-amber-600"
                          : "text-slate-900"
                    }`}
                  >
                    {formatDuration(remainingQuizSeconds)}
                  </div>
                </div>
                <div className="h-8 w-px bg-slate-200" />
                <div>
                  <div className="text-xs text-slate-500">Progress</div>
                  <div className="text-sm font-semibold text-slate-900">
                    {answeredCount} / {activeQuiz.questions.length} Answered
                  </div>
                </div>
                {saveMessage && (
                  <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {saveMessage}
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={submittingQuiz}
                onClick={() => setShowSubmitModal(true)}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submittingQuiz ? "Submitting..." : "Submit Quiz"}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="mb-4">
                    <span className="text-sm sm:text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 sm:px-2.5 rounded">
                      Question {currentQuestion.orderNumber} of{" "}
                      {activeQuiz.questions.length}
                    </span>
                  </div>

                  <h3 className="text-[19px] sm:text-xl font-medium text-slate-900 leading-relaxed mb-5">
                    {currentQuestion.questionText}
                  </h3>

                  <div className="space-y-3 sm:space-y-2.5">
                    {(["A", "B", "C", "D"] as OptionKey[]).map((key) => {
                      const optionText =
                        key === "A"
                          ? currentQuestion.optionA
                          : key === "B"
                            ? currentQuestion.optionB
                            : key === "C"
                              ? currentQuestion.optionC
                              : currentQuestion.optionD;
                      const isSelected = currentQuestion.selectedOption === key;

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            handleSelectOption(
                              currentQuestion,
                              isSelected ? null : key
                            )
                          }
                          className={`w-full text-left p-4 sm:p-3.5 rounded-lg border text-[17px] sm:text-base leading-relaxed transition flex items-start gap-3.5 sm:gap-3 cursor-pointer ${
                            isSelected
                              ? "border-blue-600 bg-blue-50 text-slate-900 font-medium"
                              : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <span
                            className={`w-7 h-7 sm:w-6 sm:h-6 rounded-full shrink-0 flex items-center justify-center text-sm sm:text-xs font-semibold border mt-0.5 ${
                              isSelected
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-white text-slate-600 border-slate-300"
                            }`}
                          >
                            {key}
                          </span>
                          <span className="pt-0.5 leading-relaxed">{optionText}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1 text-base sm:text-sm font-medium text-slate-700 px-3.5 py-2.5 sm:px-3 sm:py-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>

                  {currentQuestion.selectedOption && (
                    <button
                      type="button"
                      onClick={() => handleSelectOption(currentQuestion, null)}
                      className="text-sm sm:text-xs font-medium text-slate-500 hover:text-slate-800 underline cursor-pointer"
                    >
                      Clear selection
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={currentIndex === activeQuiz.questions.length - 1}
                    onClick={() =>
                      setCurrentIndex((i) =>
                        Math.min(activeQuiz.questions.length - 1, i + 1)
                      )
                    }
                    className="inline-flex items-center gap-1 text-base sm:text-sm font-medium text-slate-700 px-3.5 py-2.5 sm:px-3 sm:py-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 shadow-xs h-fit">
                <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">
                  Question Palette (1–{activeQuiz.questions.length})
                </div>
                <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5">
                  {activeQuiz.questions.map((q, idx) => {
                    const isCurrent = idx === currentIndex;
                    const isAnswered = q.selectedOption !== null;
                    return (
                      <button
                        key={q.attemptQuestionId}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-10 sm:h-8 rounded text-sm sm:text-xs font-semibold transition cursor-pointer ${
                          isCurrent
                            ? "ring-2 ring-blue-600 ring-offset-1 bg-slate-900 text-white"
                            : isAnswered
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {q.orderNumber}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                  <div>
                    • Marking: +2.0 right /{" "}
                    {moduleConfig.negativeMarkPerWrong > 0
                      ? `-${moduleConfig.negativeMarkPerWrong.toFixed(1)} wrong / 0 skipped`
                      : "0 wrong (no negative marking)"}
                  </div>
                  <div>• Auto-submits after 45 minutes</div>
                </div>
              </div>
            </div>
          </div>
        ) : attemptState?.kind === "ALREADY_SUBMITTED" ? (
          /* Submitted Confirmation (NO SCORE SHOWN ON SCREEN) */
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {moduleConfig.shortLabel} Exam Submitted
                </h2>
                <p className="text-xs text-slate-500">
                  Exam Date: {attemptState.examDate} (NPT)
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 space-y-2 mb-5">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Questions Answered:</span>
                <span className="font-semibold">
                  {attemptState.answeredCount} / {attemptState.totalQuestions}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Submitted At:</span>
                <span className="font-medium">
                  {formatNptFullFromIso(attemptState.submittedAtIso)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Result Delivery:</span>
                <span
                  className={`font-semibold ${
                    attemptState.emailSent
                      ? "text-emerald-700"
                      : "text-amber-700"
                  }`}
                >
                  {attemptState.emailSent
                    ? "Sent to your email"
                    : "Pending / Delivery error"}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900 flex items-start gap-3 mb-5">
              <Mail className="w-5 h-5 shrink-0 mt-0.5 text-blue-700" />
              <div>
                <p className="font-semibold mb-1">
                  Score is delivered exclusively via email
                </p>
                <p className="text-xs text-blue-800 leading-relaxed">
                  Per exam policy, scores are not displayed on the portal. Your
                  full scorecard (out of {moduleConfig.fullMarks},{" "}
                  {moduleConfig.negativeMarkPerWrong > 0
                    ? "with 20% negative marking; 0 for skipped"
                    : "no negative marking"}
                  ) and all {attemptState.totalQuestions} question explanations
                  have been sent to{" "}
                  <strong>{attemptState.emailAddress}</strong>.
                </p>
              </div>
            </div>

            {!attemptState.emailSent && (
              <div className="space-y-3 mb-5">
                {attemptState.emailError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2.5">
                    SMTP note: {attemptState.emailError}
                  </p>
                )}
                <button
                  type="button"
                  disabled={retryingEmail}
                  onClick={() => handleRetryEmail(attemptState.attemptId)}
                  className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-sm font-medium px-4 py-2.5 rounded-lg cursor-pointer"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${retryingEmail ? "animate-spin" : ""}`}
                  />
                  {retryingEmail ? "Sending Email..." : "Resend Result Email"}
                </button>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Ready for another practice set? Start a fresh{" "}
                {moduleConfig.shortLabel} quiz now.
              </p>
              <button
                type="button"
                disabled={startingQuiz}
                onClick={handleStartOrResume}
                className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition cursor-pointer"
              >
                {startingQuiz
                  ? `Preparing ${moduleConfig.totalQuestions} Questions...`
                  : `Take Another ${moduleConfig.shortLabel} Quiz`}
              </button>
            </div>
          </div>
        ) : (
          /* Signed In, Window Open, Ready to Start */
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full mb-3">
                Portal Open 24/7 · Take Anytime
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                Ready to Start {moduleConfig.badgeLabel} Quiz
              </h2>
              <p className="text-sm text-slate-600 mb-5">
                Signed in as <strong>{session.user.email}</strong>. Once you
                begin, you have{" "}
                <strong>{moduleConfig.durationMinutes} minutes</strong> to
                complete the exam.
              </p>

              <ul className="text-sm text-slate-700 space-y-2 bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
                <li>
                  • <strong>{moduleConfig.totalQuestions} MCQs</strong> across{" "}
                  {moduleConfig.units.length} syllabus units (
                  {moduleConfig.sharedQuestionsCount} shared daily +{" "}
                  {moduleConfig.uniqueQuestionsCount} unique{" "}
                  {moduleConfig.pyqFocus
                    ? "PYQ & important AI-generated"
                    : "AI-generated"}
                  ).
                </li>
                <li>
                  • <strong>{moduleConfig.marksPerQuestion} marks</strong> per
                  correct answer ({moduleConfig.fullMarks} full marks,{" "}
                  {moduleConfig.passMarks} pass mark);{" "}
                  {moduleConfig.negativeMarkPerWrong > 0 ? (
                    <>
                      <strong>
                        -{moduleConfig.negativeMarkPerWrong.toFixed(1)} (20%)
                      </strong>{" "}
                      deducted per wrong answer (0 for skipped).
                    </>
                  ) : (
                    <>
                      <strong>no negative marking</strong> for wrong answers.
                    </>
                  )}
                </li>
                <li>
                  • <strong>Auto-submit</strong> after{" "}
                  {moduleConfig.durationMinutes} minutes.
                </li>
              </ul>

              <button
                type="button"
                disabled={startingQuiz}
                onClick={handleStartOrResume}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm px-6 py-3 rounded-lg transition cursor-pointer"
              >
                {startingQuiz
                  ? `Preparing ${moduleConfig.totalQuestions} Questions...`
                  : `Start ${moduleConfig.shortLabel} Quiz`}
              </button>
            </div>

            <SyllabusAccordion
              config={moduleConfig}
              open={showSyllabus}
              onToggle={() => setShowSyllabus((s) => !s)}
            />
          </div>
        )}

        {!activeQuiz && (
          <section
            aria-label="Exam Overview and Frequently Asked Questions"
            className="mt-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs space-y-6"
          >
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-2">
                Gandaki Loksewa Quiz — Health Inspection First Paper Practice
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Practice 24/7 with syllabus-aligned multiple choice questions for
                both{" "}
                <strong>
                  Provincial Public Service Commission (PPSC), Gandaki Province
                </strong>{" "}
                (गण्डकी प्रदेश लोक सेवा आयोग — गण्डकी लोकसेवा क्विज) Health
                Inspection Group exams: <strong>4th Level AHW</strong> and{" "}
                <strong>5th Level Health Assistant (HA)</strong>. Each mock exam
                runs for 45 minutes with 50 MCQs (100 full marks, 40 pass marks)
                and emails your detailed scorecard and explanations directly to
                your signed-in Gmail address.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <article className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1.5">
                    4th Level AHW First Paper (50 MCQs)
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Covers all 10 core AHW syllabus units including Anatomy &amp;
                    Physiology, Health Education, Community Health, First Aid,
                    Vector Borne Diseases, Maternal &amp; Child Health, Nutrition,
                    Communicable Diseases, Essential Drugs, and Health Management.
                    Includes 20 daily shared + 30 unique questions with no negative
                    marking.
                  </p>
                </div>
                <Link
                  href="/ahw-4th-level"
                  className="text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline w-fit"
                >
                  View AHW 4th Level Syllabus &amp; Quiz Guide →
                </Link>
              </article>

              <article className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1.5">
                    5th Level HA First Paper (50 MCQs)
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Follows the official Gandaki Province 5th Level medium rules:
                    Part I (20 Nepali questions across General Awareness and Public
                    Management) and Part II (30 English Job-Based Knowledge
                    questions across 15 medical &amp; public health units),
                    including PYQ-focused MCQs with 20% negative marking (-0.4 per
                    wrong answer; 0 for skipped).
                  </p>
                </div>
                <Link
                  href="/ha-5th-level"
                  className="text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline w-fit"
                >
                  View HA 5th Level Syllabus &amp; Quiz Guide →
                </Link>
              </article>
            </div>
          </section>
        )}
      </main>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && activeQuiz && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-lg">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Submit Your Quiz?
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              You have answered{" "}
              <strong>
                {answeredCount} of {activeQuiz.questions.length}
              </strong>{" "}
              questions.{" "}
              {moduleConfig.negativeMarkPerWrong > 0
                ? `Unanswered questions receive 0 marks; wrong answers deduct ${moduleConfig.negativeMarkPerWrong.toFixed(1)} marks (20%).`
                : "Unanswered and wrong answers receive 0 marks (no negative marking)."}
            </p>
            <p className="text-xs text-slate-500 mb-5">
              Once submitted, your result will be sent directly to{" "}
              <strong>{session?.user?.email}</strong> and will not be shown on
              this page.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Keep Reviewing
              </button>
              <button
                type="button"
                disabled={submittingQuiz}
                onClick={() => handleSubmitQuiz("USER_SUBMIT")}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
              >
                Confirm &amp; Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SyllabusAccordion({
  config,
  open,
  onToggle,
}: {
  config: ModuleConfig;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden max-w-5xl mx-auto">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
          <BookOpen className="w-4 h-4 text-slate-500" />
          {config.shortLabel} Syllabus ({config.units.length} Units ·{" "}
          {config.totalQuestions} Questions)
        </span>
        <span className="text-xs text-blue-600 font-medium">
          {open ? "Hide" : "View Units"}
        </span>
      </button>

      {open && (
        <div className="px-5 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3">
          {config.units.map((unit) => (
            <div
              key={unit.unitNumber}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200"
            >
              <div className="text-xs font-semibold text-slate-900 mb-1">
                Unit {unit.unitNumber}: {unit.title}
              </div>
              <div className="text-[11px] text-slate-500 mb-1.5">
                {unit.sharedQuota} shared + {unit.uniqueQuota} unique ={" "}
                {unit.sharedQuota + unit.uniqueQuota} Qs
              </div>
              <ul className="text-xs text-slate-600 space-y-0.5 list-disc pl-4">
                {unit.topics.slice(0, 4).map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
