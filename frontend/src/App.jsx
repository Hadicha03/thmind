import React, { useState, useEffect, useRef } from "react";
import Header from "./components/Header.jsx";
import TrackHeader from "./components/TrackHeader.jsx";
import ModuleSidebar from "./components/ModuleSidebar.jsx";
import Workspace from "./components/Workspace.jsx";
import CertificateModal from "./components/CertificateModal.jsx";
import CertificateVerifyModal from "./components/CertificateVerifyModal.jsx";
import UserProfileModal from "./components/UserProfileModal.jsx";
import AdminModal from "./components/AdminModal.jsx";
import AuthModal from "./components/AuthModal.jsx";
import HomePage from "./components/HomePage.jsx";
import { SUPPORTED_LANGUAGES } from "./languages.js";
import { translateAiResult, translateCheckResult, translateTrackData } from "./translate.js";

export default function App() {
  // Theme (Dark / Light)
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("thmind-theme") || "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("thmind-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("thmind_language") || "uz";
    return SUPPORTED_LANGUAGES.some(({ code }) => code === savedLanguage) ? savedLanguage : "uz";
  });

  useEffect(() => {
    localStorage.setItem("thmind_language", language);
  }, [language]);

  const handleLanguageChange = (nextLanguage) => {
    if (nextLanguage !== language) {
      setLanguage(nextLanguage);
      setLastResult(null);
    }
  };

  // Student Auth & Profile (remembers student permanently via JWT token + localStorage)
  const [authToken, setAuthToken] = useState(() => localStorage.getItem("thmind_auth_token") || "");
  const [authUser, setAuthUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [userId, setUserId] = useState(() => {
    let id = localStorage.getItem("thmind_user_id");
    if (!id) {
      id = "student-" + Math.floor(1000 + Math.random() * 9000);
      localStorage.setItem("thmind_user_id", id);
    }
    return id;
  });

  const [userName, setUserName] = useState(() => {
    return localStorage.getItem("thmind_user_name") || "Dasturchi Talaba";
  });

  // Tracks & Active Track (remembers last active track)
  const [currentTrackSlug, setCurrentTrackSlug] = useState(() => {
    return localStorage.getItem("thmind_last_track") || "frontend";
  });
  const [trackData, setTrackData] = useState(null);
  const [currentTask, setCurrentTask] = useState(null);
  const [isLoadingTrack, setIsLoadingTrack] = useState(true);
  const [fetchError, setFetchError] = useState("");

  // User Progress
  const [passedTaskIds, setPassedTaskIds] = useState([]);
  const [progressByTrack, setProgressByTrack] = useState({});

  // Submissions & Workspace
  const [isChecking, setIsChecking] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [autoAdvanceInfo, setAutoAdvanceInfo] = useState(null);
  const [lockedNotice, setLockedNotice] = useState("");
  const autoAdvanceTimerRef = useRef(null);
  const lockedNoticeTimerRef = useRef(null);

  const clearAutoAdvance = () => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setAutoAdvanceInfo(null);
  };

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
      if (lockedNoticeTimerRef.current) clearTimeout(lockedNoticeTimerRef.current);
    };
  }, []);

  const showLockedNotice = (task) => {
    setLockedNotice(
      `🔒 "${task?.title || "Keyingi mavzu"}" hali yopiq. Uni ko'rish uchun avval joriy mavzu va testni muvaffaqiyatli yakunlang!`
    );
    if (lockedNoticeTimerRef.current) clearTimeout(lockedNoticeTimerRef.current);
    lockedNoticeTimerRef.current = setTimeout(() => {
      setLockedNotice("");
    }, 3500);
  };

  // Certificates
  const [certificates, setCertificates] = useState([]);
  const [selectedCertForModal, setSelectedCertForModal] = useState(null);

  // Modals & View ("home" | "workspace")
  const [activeView, setActiveView] = useState(() => {
    const hasToken = Boolean(localStorage.getItem("thmind_auth_token"));
    const savedView = localStorage.getItem("thmind_active_view");
    return hasToken && savedView === "workspace" ? "workspace" : "home";
  });
  const [pendingTrackSlug, setPendingTrackSlug] = useState(null);
  const [authInitialMode, setAuthInitialMode] = useState("login");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showTopicsDrawer, setShowTopicsDrawer] = useState(false);

  const openAuth = (mode = "login") => {
    setAuthInitialMode(mode);
    setShowAuthModal(true);
  };

  const enterWorkspace = (slug) => {
    const target = slug || currentTrackSlug || "frontend";
    if (target !== currentTrackSlug) {
      clearAutoAdvance();
      setLockedNotice("");
      setCurrentTrackSlug(target);
      localStorage.setItem("thmind_last_track", target);
      if (authToken) {
        fetch("/api/auth/profile", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ last_track_slug: target }),
        }).catch(() => {});
      }
    }
    setActiveView("workspace");
    localStorage.setItem("thmind_active_view", "workspace");
  };

  const handleStartLearning = (slug) => {
    const target = slug || currentTrackSlug || "frontend";
    if (authUser) {
      enterWorkspace(target);
      return;
    }
    setPendingTrackSlug(target);
    openAuth("login");
  };

  const handleSaveUserName = async (name) => {
    setUserName(name);
    localStorage.setItem("thmind_user_name", name);
    if (authToken) {
      try {
        const res = await fetch("/api/auth/profile", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ name }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.user) setAuthUser(data.user);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Restore logged-in session on mount (never forces login popup on initial load)
  useEffect(() => {
    let cancelled = false;
    async function restoreSession() {
      const token = localStorage.getItem("thmind_auth_token");
      if (!token) {
        if (!cancelled) {
          setAuthReady(true);
        }
        return;
      }
      try {
        const res = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Session invalid");
        const data = await res.json();
        if (!cancelled && data.user) {
          setAuthToken(token);
          setAuthUser(data.user);
          setUserId(data.user.id);
          setUserName(data.user.name);
          localStorage.setItem("thmind_user_id", data.user.id);
          localStorage.setItem("thmind_user_name", data.user.name);
          if (data.user.last_track_slug) {
            setCurrentTrackSlug(data.user.last_track_slug);
            localStorage.setItem("thmind_last_track", data.user.last_track_slug);
          }
        }
      } catch {
        localStorage.removeItem("thmind_auth_token");
        localStorage.removeItem("thmind_active_view");
        if (!cancelled) {
          setAuthToken("");
          setAuthUser(null);
          setActiveView("home");
        }
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    }
    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAuthSuccess = ({ user, token }) => {
    localStorage.setItem("thmind_auth_token", token);
    localStorage.setItem("thmind_user_id", user.id);
    localStorage.setItem("thmind_user_name", user.name);
    setAuthToken(token);
    setAuthUser(user);
    setUserId(user.id);
    setUserName(user.name);
    setCurrentTask(null);
    setLastResult(null);
    setShowAuthModal(false);

    const chosenTrack = pendingTrackSlug || user.last_track_slug || currentTrackSlug || "frontend";
    setPendingTrackSlug(null);
    setCurrentTrackSlug(chosenTrack);
    localStorage.setItem("thmind_last_track", chosenTrack);
    setActiveView("workspace");
    localStorage.setItem("thmind_active_view", "workspace");
  };

  const handleLogout = () => {
    clearAutoAdvance();
    localStorage.removeItem("thmind_auth_token");
    localStorage.removeItem("thmind_active_view");
    const newGuestId = "student-" + Math.floor(1000 + Math.random() * 9000);
    localStorage.setItem("thmind_user_id", newGuestId);
    localStorage.setItem("thmind_user_name", "Dasturchi Talaba");
    setAuthToken("");
    setAuthUser(null);
    setUserId(newGuestId);
    setUserName("Dasturchi Talaba");
    setPassedTaskIds([]);
    setProgressByTrack({});
    setCertificates([]);
    setCurrentTask(null);
    setLastResult(null);
    setShowProfileModal(false);
    setActiveView("home");
  };

  // Fetch track details
  const fetchTrack = async (slug, options = {}) => {
    const { keepCurrentTask = false } = options;
    if (!keepCurrentTask) {
      setIsLoadingTrack(true);
    }
    setFetchError("");
    try {
      const res = await fetch(`/api/tracks/${slug}?userId=${encodeURIComponent(userId)}&lang=uz`);
      if (!res.ok) throw new Error(`Yo'nalishni yuklab bo'lmadi (Status: ${res.status})`);
      const data = await translateTrackData(await res.json(), language);
      setTrackData(data);

      const allTasks = [];
      data.modules?.forEach((m) => {
        (m.tasks || []).forEach((t) => allTasks.push(t));
      });

      if (allTasks.length > 0) {
        if (keepCurrentTask && currentTask) {
          const updatedCurrent = allTasks.find((t) => t.id === currentTask.id);
          if (updatedCurrent && !updatedCurrent.locked) {
            setCurrentTask(updatedCurrent);
          }
        } else if (!currentTask || currentTask.track_slug !== slug || currentTask.locked) {
          const firstIncomplete = allTasks.find((t) => !t.is_passed && !t.locked);
          const unlockedTasks = allTasks.filter((t) => !t.locked);
          setCurrentTask(firstIncomplete || unlockedTasks[unlockedTasks.length - 1] || allTasks[0]);
        } else {
          const refreshed = allTasks.find((t) => t.id === currentTask.id);
          if (refreshed && !refreshed.locked) {
            setCurrentTask(refreshed);
          } else {
            const firstIncomplete = allTasks.find((t) => !t.is_passed && !t.locked);
            setCurrentTask(firstIncomplete || allTasks[0]);
          }
        }
      }
      if (!keepCurrentTask) {
        setLastResult(null);
      }
      return data;
    } catch (err) {
      console.error("fetchTrack error:", err);
      setFetchError(err.message);
      return null;
    } finally {
      if (!keepCurrentTask) {
        setIsLoadingTrack(false);
      }
    }
  };

  // Fetch progress
  const fetchProgress = async () => {
    try {
      const res = await fetch(`/api/progress/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setPassedTaskIds(data.passed_tasks || []);
        setProgressByTrack(data.progress_by_track || {});
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch user certificates
  const fetchCertificates = async () => {
    try {
      const res = await fetch(`/api/certificates?userId=${encodeURIComponent(userId)}&lang=${encodeURIComponent(language)}`);
      if (res.ok) {
        const list = await res.json();
        setCertificates(list);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!authReady) return;
    fetchProgress();
    fetchCertificates();
  }, [userId, authReady, language]);

  useEffect(() => {
    if (!authReady) return;
    fetchTrack(currentTrackSlug);
  }, [currentTrackSlug, userId, authReady, language]);

  // Code Check handler
  const handleCheckCode = async (code) => {
    if (!currentTask) return;
    clearAutoAdvance();
    setIsChecking(true);
    try {
      const checkedTaskId = currentTask.id;
      const res = await fetch(`/api/tasks/${checkedTaskId}/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          userId,
          userName,
          lang: "uz",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Tekshirishda xatolik");

      setLastResult(await translateCheckResult(data, language));

      if (data.passed) {
        setPassedTaskIds((prev) => [...new Set([...prev, checkedTaskId])]);
        await fetchProgress();
        const updatedTrack = await fetchTrack(currentTrackSlug, { keepCurrentTask: true });

        const allTasks = [];
        updatedTrack?.modules?.forEach((m) => {
          (m.tasks || []).forEach((t) => allTasks.push(t));
        });
        const currentIdx = allTasks.findIndex((t) => t.id === checkedTaskId);
        const nextTask = currentIdx >= 0 && currentIdx + 1 < allTasks.length ? allTasks[currentIdx + 1] : null;

        if (nextTask && !nextTask.locked) {
          const goNext = () => {
            clearAutoAdvance();
            setCurrentTask(nextTask);
            setLastResult(null);
          };
          setAutoAdvanceInfo({ nextTaskTitle: nextTask.title, goNext });
        } else if (data.course_completed) {
          setTimeout(() => {
            setShowCertModal(true);
          }, 800);
        }
      }
    } catch (err) {
      alert("Tekshirishda xatolik yuz berdi: " + err.message);
    } finally {
      setIsChecking(false);
    }
  };

  // AI Help handler
  const handleAskAiHelp = async (code, question) => {
    if (!currentTask) return;
    const res = await fetch(`/api/tasks/${currentTask.id}/ai-help`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        userId,
        question,
        lang: "uz",
      }),
    });
    if (!res.ok) {
      const errJson = await res.json();
      throw new Error(errJson.error || "AI javob bera olmadi");
    }
    return translateAiResult(await res.json(), language);
  };

  // Claim certificate handler
  const handleClaimCertificate = async (customName, trackSlug) => {
    const res = await fetch("/api/certificates/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        userName: customName,
        trackSlug,
        lang: language,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Sertifikat berishda xatolik");

    handleSaveUserName(customName);
    fetchCertificates();
    return data;
  };

  // Reset student progress
  const handleResetProgress = async () => {
    if (window.confirm("Barcha erishilgan natijalaringizni tozalashga ishonchingiz komilmi?")) {
      try {
        await fetch("/api/progress/reset", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
          body: JSON.stringify({ userId }),
        });
      } catch (err) {
        console.error(err);
      }
      clearAutoAdvance();
      setPassedTaskIds([]);
      setProgressByTrack({});
      setCertificates([]);
      setCurrentTask(null);
      setLastResult(null);
      if (!authToken) {
        localStorage.removeItem("thmind_user_id");
        window.location.reload();
      } else {
        await fetchProgress();
        await fetchCertificates();
        await fetchTrack(currentTrackSlug);
      }
    }
  };

  // Current track progress
  const currentTrackProgress = progressByTrack[currentTrackSlug] || {
    total_tasks: trackData?.total_tasks || 0,
    completed_tasks: 0,
    percentage: 0,
    total_points: trackData?.total_points || 0,
    earned_points: 0,
    is_completed: false,
  };

  const existingCertForCurrentTrack = certificates.find(
    (c) => c.track_slug === currentTrackSlug
  );

  const totalUserPoints = Object.values(progressByTrack).reduce(
    (acc, cur) => acc + (cur.earned_points || 0),
    0
  );

  const flatTrackTasks = [];
  trackData?.modules?.forEach((m) => {
    (m.tasks || []).forEach((t) => flatTrackTasks.push(t));
  });
  const currentTaskIdx = currentTask ? flatTrackTasks.findIndex((t) => t.id === currentTask.id) : -1;
  const nextUnlockedTask =
    currentTaskIdx >= 0 && currentTaskIdx + 1 < flatTrackTasks.length
      ? flatTrackTasks[currentTaskIdx + 1]
      : null;
  const canGoNext =
    Boolean(currentTask) &&
    passedTaskIds.includes(currentTask.id) &&
    Boolean(nextUnlockedTask && !nextUnlockedTask.locked);

  const handleGoToNextTask = canGoNext
    ? () => {
        clearAutoAdvance();
        setCurrentTask(nextUnlockedTask);
        setLastResult(null);
      }
    : autoAdvanceInfo?.goNext || null;

  return (
    <>
      {activeView === "home" ? (
        <HomePage
          theme={theme}
          onToggleTheme={toggleTheme}
          authUser={authUser}
          userName={userName}
          userPoints={totalUserPoints}
          progressByTrack={progressByTrack}
          currentTrackSlug={currentTrackSlug}
          language={language}
          onLanguageChange={handleLanguageChange}
          onStartLearning={handleStartLearning}
          onOpenAuth={(mode) => {
            setPendingTrackSlug(null);
            openAuth(mode);
          }}
          onOpenVerify={() => setShowVerifyModal(true)}
          onOpenProfile={() => setShowProfileModal(true)}
          onOpenAdmin={() => setShowAdminModal(true)}
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
          {/* 1. Header (Red & Blue Theme, Track switcher, Actions) */}
          <Header
            currentTrack={currentTrackSlug}
            language={language}
            onLanguageChange={handleLanguageChange}
            onGoHome={() => {
              clearAutoAdvance();
              setActiveView("home");
              localStorage.setItem("thmind_active_view", "home");
            }}
            onSelectTrack={(slug) => {
              if (slug !== currentTrackSlug) {
                clearAutoAdvance();
                setLockedNotice("");
                setCurrentTrackSlug(slug);
                localStorage.setItem("thmind_last_track", slug);
                if (authToken) {
                  fetch("/api/auth/profile", {
                    method: "PUT",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${authToken}`,
                    },
                    body: JSON.stringify({ last_track_slug: slug }),
                  }).catch(() => {});
                }
              }
            }}
            theme={theme}
            onToggleTheme={toggleTheme}
            userName={userName}
            userPoints={totalUserPoints}
            earnedCertificatesCount={certificates.length}
            isAuthenticated={Boolean(authUser)}
            onOpenAuth={() => openAuth("login")}
            onOpenCertificates={() => {
              if (certificates.length > 0) {
                setSelectedCertForModal(existingCertForCurrentTrack || certificates[0]);
                setShowCertModal(true);
              } else {
                setShowProfileModal(true);
              }
            }}
            onOpenVerify={() => setShowVerifyModal(true)}
            onOpenProfile={() => setShowProfileModal(true)}
            onOpenAdmin={() => setShowAdminModal(true)}
          />

          {/* Network error banner if any */}
          {fetchError && (
            <div style={{ background: "var(--badge-red-bg)", color: "var(--badge-red)", padding: "8px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "13px" }}>
              <span>⚠️ Serverga ulanishda uzilish: {fetchError}</span>
              <button className="btn btn-secondary" onClick={() => fetchTrack(currentTrackSlug)} style={{ padding: "4px 10px", fontSize: "12px" }}>
                🔄 Qayta urinish
              </button>
            </div>
          )}

          {/* Locked topic warning banner */}
          {lockedNotice && (
            <div style={{ background: "rgba(245, 158, 11, 0.16)", color: "#f59e0b", borderBottom: "1px solid rgba(245, 158, 11, 0.35)", padding: "8px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "13px", fontWeight: "600" }}>
              <span>{lockedNotice}</span>
              <button className="btn btn-ghost" onClick={() => setLockedNotice("")} style={{ padding: "2px 8px", fontSize: "12px" }}>
                ✕
              </button>
            </div>
          )}

          {/* 2. Track Banner (Progress, Stats, Certificate button) */}
          <TrackHeader
            track={trackData?.track}
            progress={currentTrackProgress}
            hasCertificate={Boolean(existingCertForCurrentTrack)}
            onClaimCertificate={() => {
              if (existingCertForCurrentTrack) {
                setSelectedCertForModal(existingCertForCurrentTrack);
              } else {
                setSelectedCertForModal(null);
              }
              setShowCertModal(true);
            }}
          />

          {/* 3. Main Full-Width Workspace (Topics drawer opens only on demand) */}
          <div className="workspace-layout single-col">
            {showTopicsDrawer && (
              <div className="topics-drawer-backdrop" onClick={() => setShowTopicsDrawer(false)}>
                <div className="topics-drawer-panel" onClick={(e) => e.stopPropagation()}>
                  <ModuleSidebar
                    trackSlug={currentTrackSlug}
                    modules={trackData?.modules}
                    currentTaskId={currentTask?.id}
                    passedTaskIds={passedTaskIds}
                    onSelectTask={(task) => {
                      if (task.locked) {
                        showLockedNotice(task);
                        return;
                      }
                      clearAutoAdvance();
                      setLockedNotice("");
                      setCurrentTask(task);
                      setLastResult(null);
                      setShowTopicsDrawer(false);
                    }}
                    onLockedTaskClick={showLockedNotice}
                    onClose={() => setShowTopicsDrawer(false)}
                    onRetry={() => fetchTrack(currentTrackSlug)}
                  />
                </div>
              </div>
            )}

            {/* Code Editor & AI Evaluation Workspace */}
            {currentTask ? (
              <Workspace
                task={currentTask}
                isPassed={passedTaskIds.includes(currentTask.id)}
                onCheckCode={handleCheckCode}
                isChecking={isChecking}
                lastResult={lastResult}
                onAskAiHelp={handleAskAiHelp}
                autoAdvanceInfo={
                  handleGoToNextTask && nextUnlockedTask
                    ? { nextTaskTitle: nextUnlockedTask.title, goNext: handleGoToNextTask }
                    : autoAdvanceInfo
                }
                onGoToNextTask={handleGoToNextTask}
                onOpenTopics={() => setShowTopicsDrawer(true)}
                totalTasksCount={trackData?.total_tasks || 0}
              />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", gap: "12px" }}>
                <div style={{ fontSize: "36px" }}>📝</div>
                <div>{isLoadingTrack ? "Darslar yuklanmoqda..." : "Mavzular tugmasini bosib topshiriq tanlang"}</div>
                {!isLoadingTrack && (
                  <button className="btn btn-secondary" onClick={() => setShowTopicsDrawer(true)}>
                    📚 Mavzularni ochish
                  </button>
                )}
                {fetchError && (
                  <button className="btn btn-primary" onClick={() => fetchTrack(currentTrackSlug)}>
                    🔄 Qayta yuklash
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODALS */}

      {/* Student Login / Register Modal */}
      {showAuthModal && (
        <AuthModal
          guestUserId={authUser ? null : userId}
          initialMode={authInitialMode}
          canDismiss={true}
          onSuccess={handleAuthSuccess}
          onClose={() => {
            setPendingTrackSlug(null);
            setShowAuthModal(false);
          }}
        />
      )}

      {/* Certificate Modal */}
      {showCertModal && (
        <CertificateModal
          certificate={selectedCertForModal || existingCertForCurrentTrack}
          allCertificates={certificates}
          trackSlug={currentTrackSlug}
          trackTitle={trackData?.track?.title}
          userName={userName}
          onClose={() => setShowCertModal(false)}
          onClaim={handleClaimCertificate}
        />
      )}

      {/* Certificate Verification Modal */}
      {showVerifyModal && (
        <CertificateVerifyModal
          language={language}
          onClose={() => setShowVerifyModal(false)}
        />
      )}

      {/* Student Profile Modal */}
      {showProfileModal && (
        <UserProfileModal
          authUser={authUser}
          userName={userName}
          userPoints={totalUserPoints}
          passedTaskIds={passedTaskIds}
          certificates={certificates}
          onSaveName={handleSaveUserName}
          onOpenAuth={() => {
            setShowProfileModal(false);
            setShowAuthModal(true);
          }}
          onLogout={handleLogout}
          onViewCertificate={(cert) => {
            setSelectedCertForModal(cert);
            setShowProfileModal(false);
            setShowCertModal(true);
          }}
          onResetProgress={handleResetProgress}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* Admin Panel Modal */}
      {showAdminModal && (
        <AdminModal
          onClose={() => setShowAdminModal(false)}
          onRefreshTracks={() => fetchTrack(currentTrackSlug)}
        />
      )}
    </>
  );
}
