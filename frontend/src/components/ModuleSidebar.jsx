import React from "react";
import { getTrackTheme } from "../trackTheme.js";

export default function ModuleSidebar({
  trackSlug,
  modules,
  currentTaskId,
  passedTaskIds,
  onSelectTask,
  onLockedTaskClick,
  onClose,
  onRetry,
}) {
  const theme = getTrackTheme(trackSlug);
  const allTasksCount = modules?.reduce((sum, m) => sum + (m.tasks?.length || 0), 0) || 0;

  // Compute sequential lock state across all modules and tasks in order
  const lockedById = new Map();
  let canUnlockNext = true;
  (modules || []).forEach((mod) => {
    (mod.tasks || []).forEach((task) => {
      const isPassed = passedTaskIds.includes(task.id);
      const isLocked = Boolean(task.locked) || !canUnlockNext;
      lockedById.set(task.id, isLocked);
      canUnlockNext = !isLocked && isPassed;
    });
  });

  return (
    <aside className="modules-sidebar">
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span>{theme.icon}</span>
          <span>{theme.label}</span>
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            style={{
              fontSize: "11px",
              background: theme.light,
              color: theme.color,
              padding: "2px 8px",
              borderRadius: "10px",
              fontWeight: "700",
            }}
          >
            {allTasksCount} topshiriq
          </span>
          {onClose && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              title="Mavzular menyusini yopish"
              style={{ padding: "2px 7px", fontSize: "14px" }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Modules List */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {(!modules || modules.length === 0) ? (
          <div style={{ padding: "24px 16px", textAlign: "center", color: "var(--text-muted)" }}>
            <div style={{ fontSize: "28px", marginBottom: "8px" }}>⏳</div>
            <p style={{ fontSize: "13px", marginBottom: "12px" }}>
              Darslar yuklanmoqda yoki serverga ulanish kutilmoqda...
            </p>
            {onRetry && (
              <button className="btn btn-secondary" onClick={onRetry} style={{ fontSize: "12px" }}>
                🔄 Qayta yuklash
              </button>
            )}
          </div>
        ) : (
          modules.map((mod, modIdx) => {
            const firstModTask = mod.tasks?.[0];
            const isModuleLocked = firstModTask ? lockedById.get(firstModTask.id) : false;

            return (
            <div key={mod.id || modIdx} className="module-group">
              {/* Module Title Bar */}
              <div
                className="module-title-bar"
                onClick={() => {
                  if (!firstModTask) return;
                  if (isModuleLocked) {
                    onLockedTaskClick?.(firstModTask);
                    return;
                  }
                  onSelectTask(firstModTask);
                }}
                style={{ cursor: isModuleLocked ? "not-allowed" : "pointer", opacity: isModuleLocked ? 0.65 : 1 }}
                title={isModuleLocked ? "Avval oldingi mavzularni yakunlang" : "Modulning birinchi topshirig'ini ochish"}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span>{isModuleLocked ? "🔒" : "📂"}</span>
                  <span style={{ fontWeight: "700" }}>{modIdx + 1}. {mod.title}</span>
                </span>
                <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: "600" }}>
                  {mod.tasks?.filter((t) => passedTaskIds.includes(t.id)).length}/{mod.tasks?.length || 0}
                </span>
              </div>

              {/* Tasks List */}
              <div className="module-tasks-list">
                {mod.tasks?.map((task, taskIdx) => {
                  const isPassed = passedTaskIds.includes(task.id);
                  const isLocked = Boolean(lockedById.get(task.id));
                  const isActive = task.id === currentTaskId;

                  return (
                    <div
                      key={task.id}
                      className={`task-item ${isActive ? `active track-${trackSlug}` : ""} ${isLocked ? "locked" : ""}`}
                      onClick={() => {
                        if (isLocked) {
                          onLockedTaskClick?.(task);
                          return;
                        }
                        onSelectTask(task);
                      }}
                      role="button"
                      tabIndex={isLocked ? -1 : 0}
                      aria-disabled={isLocked}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          if (isLocked) {
                            onLockedTaskClick?.(task);
                            return;
                          }
                          onSelectTask(task);
                        }
                      }}
                      title={
                        isLocked
                          ? "Avval oldingi mavzu va testni muvaffaqiyatli yakunlang"
                          : `${task.title} topshirig'ini ochish`
                      }
                      style={{
                        cursor: isLocked ? "not-allowed" : "pointer",
                        userSelect: "none",
                        backgroundColor: isActive ? theme.light : undefined,
                      }}
                    >
                      <div className="task-item-left">
                        <span className="task-status-icon" style={{ fontSize: "14px" }}>
                          {isPassed ? "✅" : isLocked ? "🔒" : isActive ? "🎯" : "⭕"}
                        </span>
                        <span
                          style={{
                            fontWeight: isActive ? "800" : isPassed ? "500" : "600",
                            color: isActive
                              ? theme.color
                              : isPassed
                              ? "var(--text-secondary)"
                              : "var(--text-primary)",
                          }}
                        >
                          {modIdx + 1}.{taskIdx + 1} {task.title}
                        </span>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span
                          style={{
                            fontSize: "10px",
                            fontWeight: "700",
                            textTransform: "uppercase",
                            padding: "2px 6px",
                            borderRadius: "4px",
                            background:
                              task.language === "html"
                                ? "rgba(239, 68, 68, 0.15)"
                                : task.language === "quiz"
                                ? "var(--green-light)"
                                : task.language === "css"
                                ? "rgba(59, 130, 246, 0.15)"
                                : "rgba(245, 158, 11, 0.15)",
                            color:
                              task.language === "html"
                                ? "var(--red-500)"
                                : task.language === "quiz"
                                ? "var(--green-500)"
                                : task.language === "css"
                                ? "var(--blue-500)"
                                : "#eab308",
                          }}
                        >
                          {task.language === "quiz" ? "test" : task.language}
                        </span>
                        <span style={{ fontSize: "11px", fontWeight: "600", color: "var(--text-muted)" }}>
                          +{task.points}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
