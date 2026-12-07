import React, { useCallback, useEffect, useMemo, useState } from "react";
import { getCurrentUser, getUserActivity, getUserStats } from "../services/api";
import "./Dashboard.css";

const DAILY_GOAL = 2;
const ACTIVITY_LIMIT = 40;
const PROBLEM_GOAL = 50;

const DEFAULT_STATS = {
  problemsSolved: 0,
  totalPoints: 0,
  accuracy: 0,
  currentLevel: "Bronze",
  currentXp: 0,
  xpToNextLevel: 1000,
  currentStreak: 0,
  longestStreak: 0,
  rank: 0,
};

const ACTIVITY_ICONS = {
  login: "user",
  registration: "sparkles",
  problem_solved: "check",
  problem_attempted: "code",
  code_analyzed: "sparkles",
  code_converted: "arrows",
  project_uploaded: "folder",
  badge_earned: "award",
  level_up: "award",
};

function Icon({ name, size = 18 }) {
  const paths = {
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    award: <><circle cx="12" cy="8" r="6" /><path d="m8.2 13-1.1 8 4.9-2.8 4.9 2.8-1.1-8" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    code: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></>,
    flame: <><path d="M12 22c4.4 0 7-2.8 7-6.7 0-3.1-1.7-5.3-4.1-7.7.1 2.1-.8 3.2-1.7 3.8C13.5 7.7 11 4.7 8.7 3 9 6.7 6 8.7 5.2 12.2 4.2 16.8 7.2 22 12 22Z" /><path d="M12 22c-2.1 0-3.4-1.5-3.4-3.5 0-1.5.8-2.6 2-3.9.2 1.1.7 1.7 1.4 2 .3-1.5 1-2.5 1.7-3.3.2 1.5 1.7 2.3 1.7 4.7 0 2.4-1.4 4-3.4 4Z" /></>,
    folder: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" /><path d="M3 10h18" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    sparkles: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
    target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    xp: <><path d="m13 2-3 8h7l-6 12 1-9H6l7-11Z" /></>,
    accuracy: <><path d="m5 12 4 4L19 6" /><circle cx="12" cy="12" r="10" /></>,
    arrows: <><path d="M17 3 21 7l-4 4M3 7h18M7 21l-4-4 4-4m14 4H3" /></>,
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name] || paths.activity}
    </svg>
  );
}

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isToday(value) {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && getDateKey(date) === getDateKey(new Date());
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function formatTimeAgo(value) {
  if (!value) return "Recently";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  const elapsedMinutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (elapsedMinutes < 1) return "Just now";
  if (elapsedMinutes < 60) return `${elapsedMinutes} min ago`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return elapsedHours === 1 ? "1 hour ago" : `${elapsedHours} hours ago`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays === 1) return "Yesterday";
  if (elapsedDays < 7) return `${elapsedDays} days ago`;

  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function getActivityDays(activities) {
  const countsByDate = new Map();
  const today = new Date();

  activities.forEach((activity) => {
    if (!activity.time) return;
    const date = new Date(activity.time);
    if (Number.isNaN(date.getTime())) return;
    const daysAgo = Math.floor((new Date(getDateKey(today)) - new Date(getDateKey(date))) / 86400000);
    if (daysAgo < 0 || daysAgo > 6) return;
    const key = getDateKey(date);
    countsByDate.set(key, (countsByDate.get(key) || 0) + 1);
  });

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return {
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      count: countsByDate.get(getDateKey(date)) || 0,
    };
  });
}

function Dashboard({ setPage }) {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [activities, setActivities] = useState([]);
  const [user, setUser] = useState({ fullName: "Developer" });
  const [dailyProblem, setDailyProblem] = useState(null);
  const [isDailySolved, setIsDailySolved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [dataError, setDataError] = useState("");

  const fetchData = useCallback(async () => {
    let currentUser;
    try {
      currentUser = getCurrentUser();
    } catch (error) {
      console.error("Failed to read the current user:", error);
      setDataError("Your account details could not be loaded. Please sign in again.");
      setLoading(false);
      setIsRefreshing(false);
      return;
    }

    if (!currentUser) {
      setLoading(false);
      setIsRefreshing(false);
      return;
    }

    setUser(currentUser);
    setIsRefreshing(true);

    const dailyProblemRequest = fetch("http://localhost:4000/api/problem-generate/daily").then(async (response) => {
      if (!response.ok) {
        throw new Error(`Daily challenge request failed (${response.status})`);
      }
      return response.json();
    });

    const [statsResult, activityResult, dailyResult] = await Promise.allSettled([
      getUserStats(currentUser.id),
      getUserActivity(currentUser.id, ACTIVITY_LIMIT),
      dailyProblemRequest,
    ]);

    const failures = [];

    if (statsResult.status === "fulfilled" && statsResult.value?.stats) {
      setStats({ ...DEFAULT_STATS, ...statsResult.value.stats });
      setUser(statsResult.value.user || currentUser);
    } else {
      const error = statsResult.status === "rejected" ? statsResult.reason : new Error("Stats response was incomplete");
      console.error("Failed to load dashboard stats:", error);
      failures.push("your progress");
    }

    let recentActivities = [];
    if (activityResult.status === "fulfilled" && Array.isArray(activityResult.value?.activities)) {
      recentActivities = activityResult.value.activities;
      setActivities(recentActivities);
    } else {
      const error = activityResult.status === "rejected" ? activityResult.reason : new Error("Activity response was incomplete");
      console.error("Failed to load dashboard activity:", error);
      failures.push("recent activity");
    }

    let nextDailyProblem = null;
    if (dailyResult.status === "fulfilled" && dailyResult.value?.title) {
      nextDailyProblem = dailyResult.value;
    } else {
      const error = dailyResult.status === "rejected" ? dailyResult.reason : new Error("Daily challenge response was incomplete");
      console.error("Failed to load the daily challenge:", error);
      failures.push("today's challenge");
    }

    setDailyProblem(nextDailyProblem);
    setIsDailySolved(
      Boolean(
        nextDailyProblem &&
          recentActivities.some(
            (activity) =>
              activity.type === "problem_solved" &&
              isToday(activity.time) &&
              activity.description?.includes(nextDailyProblem.title),
          ),
      ),
    );
    setDataError(
      failures.length
        ? `Some dashboard information could not be loaded: ${failures.join(", ")}. Please try again.`
        : "",
    );
    setLoading(false);
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshKey]);

  useEffect(() => {
    const requestRefresh = () => setRefreshKey((key) => key + 1);
    const handleVisibilityChange = () => {
      if (!document.hidden) requestRefresh();
    };
    let refreshTimeout;
    const handleStatsUpdated = () => {
      window.clearTimeout(refreshTimeout);
      refreshTimeout = window.setTimeout(requestRefresh, 500);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", requestRefresh);
    window.addEventListener("statsUpdated", handleStatsUpdated);

    return () => {
      window.clearTimeout(refreshTimeout);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", requestRefresh);
      window.removeEventListener("statsUpdated", handleStatsUpdated);
    };
  }, []);

  const activityDays = useMemo(() => getActivityDays(activities), [activities]);
  const chartMax = Math.max(4, ...activityDays.map((day) => day.count));
  const chartPoints = activityDays.map((day, index) => ({
    ...day,
    x: 40 + index * 100,
    y: 145 - (day.count / chartMax) * 112,
  }));
  const chartLine = chartPoints.map((point, index) => `${index ? "L" : "M"} ${point.x} ${point.y}`).join(" ");
  const chartArea = `${chartLine} L ${chartPoints[chartPoints.length - 1].x} 150 L ${chartPoints[0].x} 150 Z`;
  const solvedTodayCount = activities.filter(
    (activity) => activity.type === "problem_solved" && isToday(activity.time),
  ).length;
  const dailyProgress = Math.min(solvedTodayCount, DAILY_GOAL);
  const dailyProgressPercent = (dailyProgress / DAILY_GOAL) * 100;
  const xpToNextLevel = Math.max(1, Number(stats.xpToNextLevel) || DEFAULT_STATS.xpToNextLevel);
  const xpProgress = Math.min(100, Math.max(0, (Number(stats.currentXp || 0) / xpToNextLevel) * 100));
  const accuracy = Math.min(100, Math.max(0, Number(stats.accuracy) || 0));
  const solvedProgress = Math.min(100, Math.max(0, (Number(stats.problemsSolved) / PROBLEM_GOAL) * 100));
  const userName = user.fullName || user.name || "Developer";
  const recentActivities = activities.slice(0, 3);

  const startDailyChallenge = () => {
    setPage(dailyProblem ? { name: "problemSolving", problem: dailyProblem } : "problemSolving");
  };

  if (loading) {
    return (
      <div className="dev-dashboard dashboard-loading" role="status" aria-label="Loading dashboard">
        <div className="dashboard-loading-heading" />
        <div className="dashboard-loading-metrics">
          {[0, 1, 2, 3].map((item) => <div className="dashboard-skeleton" key={item} />)}
        </div>
        <div className="dashboard-skeleton dashboard-loading-main" />
        <span className="sr-only">Loading your coding progress…</span>
      </div>
    );
  }

  return (
    <div className="dev-dashboard">
      <header className="dashboard-heading dashboard-enter">
        <div>
          <div className="dashboard-eyebrow">YOUR CODING SPACE</div>
          <h1>{getGreeting()}, {userName}</h1>
          <p>Make today count. Your next breakthrough starts with one problem.</p>
        </div>
        <button className="dashboard-primary-button" type="button" onClick={startDailyChallenge}>
          <Icon name="code" size={16} />
          <span>Practice now</span>
          <Icon name="arrow" size={15} />
        </button>
      </header>

      {dataError && (
        <div className="dashboard-alert" role="status">
          <span>{dataError}</span>
          <button type="button" onClick={() => setRefreshKey((key) => key + 1)}>Retry</button>
        </div>
      )}

      <section className="dashboard-metrics" aria-label="Your progress">
        <article className="dashboard-metric-card dashboard-enter" style={{ "--enter-delay": "40ms" }}>
          <div className="dashboard-metric-top">
            <span className="dashboard-metric-icon violet"><Icon name="target" /></span>
            <span className="dashboard-metric-label">Problems solved</span>
            <span className="dashboard-metric-note">ALL TIME</span>
          </div>
          <div className="dashboard-metric-value">{Number(stats.problemsSolved) || 0}</div>
          <div className="dashboard-metric-footer">
            <div className="dashboard-progress-track" role="progressbar" aria-label="50 problem milestone" aria-valuenow={Math.min(Number(stats.problemsSolved) || 0, PROBLEM_GOAL)} aria-valuemin="0" aria-valuemax={PROBLEM_GOAL}>
              <span className="dashboard-progress-fill violet" style={{ width: `${solvedProgress}%` }} />
            </div>
            <span>{Math.min(Number(stats.problemsSolved) || 0, PROBLEM_GOAL)}/{PROBLEM_GOAL} goal</span>
          </div>
        </article>

        <article className="dashboard-metric-card dashboard-enter" style={{ "--enter-delay": "80ms" }}>
          <div className="dashboard-metric-top">
            <span className="dashboard-metric-icon amber"><Icon name="flame" /></span>
            <span className="dashboard-metric-label">Current streak</span>
            {Number(stats.currentStreak) > 0 && <span className="dashboard-live-dot" aria-hidden="true" />}
          </div>
          <div className="dashboard-metric-value">{Number(stats.currentStreak) || 0}<span className="dashboard-metric-unit"> days</span></div>
          <div className="dashboard-metric-caption">
            {Number(stats.longestStreak) > 0 ? `Your best is ${stats.longestStreak} days` : "Start a streak today"}
          </div>
        </article>

        <article className="dashboard-metric-card dashboard-enter" style={{ "--enter-delay": "120ms" }}>
          <div className="dashboard-metric-top">
            <span className="dashboard-metric-icon green"><Icon name="accuracy" /></span>
            <span className="dashboard-metric-label">Accuracy</span>
            <span className="dashboard-metric-note">ACCEPTED</span>
          </div>
          <div className="dashboard-metric-value">{accuracy}<span className="dashboard-metric-unit">%</span></div>
          <div className="dashboard-progress-track dashboard-metric-standalone" role="progressbar" aria-label="Submission accuracy" aria-valuenow={accuracy} aria-valuemin="0" aria-valuemax="100">
            <span className="dashboard-progress-fill green" style={{ width: `${accuracy}%` }} />
          </div>
        </article>

        <article className="dashboard-metric-card dashboard-enter" style={{ "--enter-delay": "160ms" }}>
          <div className="dashboard-metric-top">
            <span className="dashboard-metric-icon blue"><Icon name="xp" /></span>
            <span className="dashboard-metric-label">Experience points</span>
            <span className="dashboard-metric-note">{stats.currentLevel || "Bronze"}</span>
          </div>
          <div className="dashboard-metric-value">{Number(stats.currentXp) || 0}<span className="dashboard-metric-unit"> XP</span></div>
          <div className="dashboard-metric-footer">
            <div className="dashboard-progress-track" role="progressbar" aria-label="Progress to next level" aria-valuenow={Math.round(xpProgress)} aria-valuemin="0" aria-valuemax="100">
              <span className="dashboard-progress-fill blue" style={{ width: `${xpProgress}%` }} />
            </div>
            <span>{Math.max(0, xpToNextLevel - (Number(stats.currentXp) || 0))} to next level</span>
          </div>
        </article>
      </section>

      <section className="dashboard-main-grid">
        <article className="dashboard-card dashboard-activity-card dashboard-enter" style={{ "--enter-delay": "180ms" }}>
          <div className="dashboard-card-heading">
            <div>
              <h2><Icon name="activity" /> Your activity</h2>
              <p>Your coding activity over the last seven days</p>
            </div>
            <button
              className={`dashboard-icon-button${isRefreshing ? " is-refreshing" : ""}`}
              type="button"
              onClick={() => setRefreshKey((key) => key + 1)}
              aria-label="Refresh dashboard data"
              title="Refresh"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 7v5h-5M4 17v-5h5" />
                <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
              </svg>
            </button>
          </div>
          <div className="dashboard-chart" role="img" aria-label={`Activity over the last seven days: ${activityDays.map((day) => `${day.label} ${day.count}`).join(", ")}`}>
            <div className="dashboard-chart-y-labels" aria-hidden="true">
              <span>{chartMax}</span><span>{Math.ceil(chartMax * 0.66)}</span><span>{Math.ceil(chartMax * 0.33)}</span><span>0</span>
            </div>
            <svg className="dashboard-chart-svg" viewBox="0 0 680 190" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="dashboard-chart-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8D7BFF" stopOpacity=".25" />
                  <stop offset="100%" stopColor="#8D7BFF" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="dashboard-chart-line" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8D7BFF" />
                  <stop offset="100%" stopColor="#61D8B5" />
                </linearGradient>
              </defs>
              {[34, 72, 110, 150].map((y) => <line key={y} x1="40" x2="640" y1={y} y2={y} className="dashboard-chart-gridline" />)}
              <path d={chartArea} fill="url(#dashboard-chart-fill)" />
              <path d={chartLine} className="dashboard-chart-line" pathLength="1000" />
              {chartPoints.map((point) => (
                <circle key={point.label} className="dashboard-chart-point" cx={point.x} cy={point.y} r="4" />
              ))}
              {chartPoints.map((point) => (
                <text key={`${point.label}-label`} x={point.x} y="178" textAnchor="middle" className="dashboard-chart-label">{point.label}</text>
              ))}
            </svg>
          </div>
        </article>

        <article className="dashboard-card dashboard-goal-card dashboard-enter" style={{ "--enter-delay": "220ms" }}>
          <div className="dashboard-card-heading">
            <div>
              <h2>Daily focus</h2>
              <p>Small wins make lasting progress</p>
            </div>
            <span className="dashboard-goal-date">TODAY</span>
          </div>
          <div className="dashboard-goal-challenge">
            <div className="dashboard-goal-ring" aria-label={`${dailyProgress} of ${DAILY_GOAL} problems solved today`}>
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <circle className="dashboard-ring-track" cx="32" cy="32" r="26" />
                <circle
                  className="dashboard-ring-progress"
                  cx="32"
                  cy="32"
                  r="26"
                  strokeDasharray={2 * Math.PI * 26}
                  strokeDashoffset={2 * Math.PI * 26 * (1 - dailyProgressPercent / 100)}
                />
              </svg>
              <span>{dailyProgress}/{DAILY_GOAL}</span>
            </div>
            <div className="dashboard-goal-copy">
              <span className="dashboard-goal-kicker">TODAY'S CHALLENGE</span>
              <h3>{dailyProblem?.title || "Solve 2 problems"}</h3>
              <p>{dailyProblem ? `${dailyProblem.category || "Daily problem"} · ${dailyProblem.difficulty || "All levels"}` : "Complete two problems to reach your daily goal."}</p>
              <button className="dashboard-text-action" type="button" onClick={startDailyChallenge} disabled={isDailySolved}>
                {isDailySolved ? "Challenge complete" : "Start challenge"}
                {!isDailySolved && <Icon name="arrow" size={14} />}
              </button>
            </div>
          </div>
          <div className="dashboard-weekly">
            <div className="dashboard-weekly-heading">
              <span>WEEKLY CONSISTENCY</span>
              <span>{activityDays.filter((day) => day.count > 0).length}/7 days</span>
            </div>
            <div className="dashboard-weekly-days">
              {activityDays.map((day) => (
                <div className="dashboard-weekday" key={day.label}>
                  <span>{day.label.slice(0, 1)}</span>
                  <i className={day.count > 0 ? "is-active" : ""} title={`${day.count} activities`} />
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      <section className="dashboard-bottom-grid">
        <article className="dashboard-card dashboard-recent-card dashboard-enter" style={{ "--enter-delay": "260ms" }}>
          <div className="dashboard-card-heading">
            <div>
              <h2>Recent activity</h2>
              <p>Your latest steps forward</p>
            </div>
            <span className="dashboard-muted-label">{activities.length} {activities.length === 1 ? "event" : "events"}</span>
          </div>
          {recentActivities.length ? (
            <ul className="dashboard-activity-list">
              {recentActivities.map((activity, index) => (
                <li className="dashboard-activity-item" key={activity.id || `${activity.type}-${activity.time || index}`}>
                  <span className={`dashboard-activity-icon activity-${ACTIVITY_ICONS[activity.type] || "activity"}`}>
                    <Icon name={ACTIVITY_ICONS[activity.type] || "activity"} size={16} />
                  </span>
                  <div className="dashboard-activity-copy">
                    <p>{activity.description || "Activity recorded"}</p>
                    <span>{formatTimeAgo(activity.time)}</span>
                  </div>
                  {activity.type === "problem_solved" && <span className="dashboard-xp-tag">+20 XP</span>}
                  {activity.type === "code_analyzed" && <span className="dashboard-xp-tag">+15 XP</span>}
                </li>
              ))}
            </ul>
          ) : (
            <div className="dashboard-empty-state">
              <span className="dashboard-empty-icon"><Icon name="activity" size={20} /></span>
              <p>Your recent work will show up here.</p>
              <button type="button" onClick={startDailyChallenge}>Solve your first problem <Icon name="arrow" size={14} /></button>
            </div>
          )}
        </article>

        <article className="dashboard-card dashboard-skills-card dashboard-enter" style={{ "--enter-delay": "300ms" }}>
          <div className="dashboard-card-heading">
            <div>
              <h2>Level up your skills</h2>
              <p>Choose a path and keep learning</p>
            </div>
            <span className="dashboard-sparkle"><Icon name="sparkles" size={17} /></span>
          </div>
          <button className="dashboard-skill-link" type="button" onClick={() => setPage("problemSolving")}>
            <span className="dashboard-skill-icon"><Icon name="grid" size={17} /></span>
            <span className="dashboard-skill-copy">
              <strong>Data structures</strong>
              <small>Arrays · Linked lists · Trees</small>
            </span>
            <Icon name="arrow" size={16} />
          </button>
          <button className="dashboard-skill-cta" type="button" onClick={() => setPage("problemSolving")}>
            Explore problem sets <Icon name="arrow" size={14} />
          </button>
        </article>
      </section>
    </div>
  );
}

export default Dashboard;
