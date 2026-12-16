import { studyPaperForPath } from "../data/studyPapers";
import { pageFrame } from "./layout/pageFrame";
import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import PropTypes from "prop-types";
import { FiBarChart2, FiBookmark, FiClock, FiPlayCircle } from "react-icons/fi";
import { API_BASE_URL } from "../util/serverConfig";
import { focus } from "./homepage/ui";
import StudyTabList from "./navigation/StudyTabList";
import TopicHeading from "./TopicHeading";
import QuizComponent from "./QuizComponent";
import BookmarksComponent from "./BookmarksComponent";
import TopicQuizHistory from "./dashboard/TopicQuizHistory";
import TopicQuizAnalytics from "./quiz/TopicQuizAnalytics";
import useQuizHistoryPage, { quizAnalyticsPath, quizHistoryPath } from "./quiz/useQuizHistoryPage";
import { loadTopicProgress } from "./quiz/topicProgress";
import { quizAnalyticsRanges } from "./quiz/quizAnalyticsRanges";
import { QuizErrorView, QuizSkeleton } from "./quiz/QuizStateViews";

const idPrefix = "topic-quiz";
const views = [
  { id: "quiz", label: "Practice", Icon: FiPlayCircle },
  { id: "bookmarked", label: "Bookmarks", Icon: FiBookmark },
  { id: "history", label: "History", Icon: FiClock },
  { id: "analytics", label: "Analytics", Icon: FiBarChart2 },
];

export default function Tabs({ userId, topicName, title }) {
  const [activeTab, setActiveTab] = useState("quiz");
  const [rangeId, setRangeId] = useState("10");
  const [historyRange, setHistoryRange] = useState(null);
  const [topic, setTopic] = useState(null);
  const [request, setRequest] = useState(0);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem("jwtToken");
  const paperPath = pathname.match(/^\/pages\/quiz\/paper-(ii?)(?:\/|$)/i)?.[1]?.toLowerCase();
  const paper = studyPaperForPath(pathname) ?? (paperPath === "ii" ? "paperII" : "paperI");
  const resolved = topic?.name === topicName && topic.userId === userId && topic.request === request ? topic : null;
  const topicId = resolved?.id;
  const readProgress = useCallback((url, config, scope) =>
    loadTopicProgress(url, config, { ...scope, topicName }), [topicName]);
  const progressPage = useQuizHistoryPage(topicId && userId
    ? API_BASE_URL + "/quiz/progress/" + userId + "/" + topicId : null, {
    userId, topicId, loadPage: readProgress,
  });
  const coverage = progressPage.data;
  const range = quizAnalyticsRanges.find(option => option.id === rangeId);
  const historyFilter = historyRange && historyRange.topicId === topicId && historyRange.userId === userId ? historyRange : null;
  const historyUsesLatest = !historyFilter?.from;
  const activityPage = useQuizHistoryPage(topicId && userId ? quizHistoryPath(topicId) : null, {
    enabled: (activeTab === "history" && historyUsesLatest) || (activeTab === "analytics" && !!range.recent),
    userId, topicId,
  });
  const periodPage = useQuizHistoryPage(topicId && userId && !range.recent ? quizAnalyticsPath(topicId, range.id) : null, {
    enabled: activeTab === "analytics", userId, topicId, cacheSize: 3,
  });
  const analyticsPage = range.recent ? activityPage : periodPage;
  const historyFirstPage = !historyUsesLatest ? undefined : historyFilter?.recent && activityPage.data ? {
    ...activityPage, data: { items: activityPage.data.items.slice(0, historyFilter.recent), next: null },
  } : activityPage;

  useEffect(() => {
    if (!userId || !token) return;
    const controller = new AbortController();
    const failed = () => {
      if (!controller.signal.aborted) setTopic({ name: topicName, userId, request, error: "Couldn’t find this topic. Try again to load its quiz." });
    };
    axios.get(API_BASE_URL + "/quiz/getTopicId", {
      params: { topicName },
      headers: { Authorization: "Bearer " + token },
      signal: controller.signal,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;
      if (data?.topicId) setTopic({ name: topicName, userId, request, id: data.topicId });
      else failed();
    }).catch(failed);
    return () => controller.abort();
  }, [topicName, token, userId, request]);

  function returnToStudy() {
    navigate("/", { state: { studyReturn: { paper, topicId, openHistory: false } } });
  }

  function openTab(id) {
    setActiveTab(id);
    document.getElementById(idPrefix + "-tab-" + id)?.focus({ preventScroll: true });
  }

  function openHistory(filter = null) {
    setHistoryRange(filter ? { ...filter, topicId, userId } : null);
    openTab("history");
  }

  function viewAnalyticsQuizzes() {
    if (range.recent) {
      openHistory({ recent: range.recent, label: range.label });
    } else {
      const bounds = periodPage.data?.bounds;
      openHistory(bounds ? { ...bounds, label: range.label } : null);
    }
  }

  function openScorePoint(point) {
    if (range.recent) {
      openHistory({ recent: range.recent, label: range.label, attemptId: point._id, attempt: point });
    } else {
      openHistory({ from: point.from, until: point.until, label: "Selected period" });
    }
  }

  const historyKey = [topicId, historyFilter?.recent, historyFilter?.from, historyFilter?.until, historyFilter?.attemptId].join(":");
  const panels = topicId && userId ? {
    quiz: (
      <QuizComponent key={userId + ":" + topicId} userId={userId} topicName={topicName} topicId={topicId}
        active={activeTab === "quiz"} onBackToStudy={paperPath ? returnToStudy : undefined} onOpenHistory={() => openHistory()} />
    ),
    bookmarked: <BookmarksComponent key={userId + ":" + topicId} userId={userId} topicId={topicId} />,
    history: <TopicQuizHistory key={historyKey}
      userId={userId} topicId={topicId} headingAs="h2" firstPage={historyFirstPage} filter={historyFilter}
      onClearFilter={() => setHistoryRange(null)} />,
    analytics: <TopicQuizAnalytics range={range} onRangeChange={setRangeId} page={analyticsPage} coverage={coverage}
      onOpenHistory={viewAnalyticsQuizzes} onOpenPoint={openScorePoint} onOpenPractice={() => openTab("quiz")} />,
  } : null;

  return (
    <div className={pageFrame + " pb-8 font-us27 mt-2"}>
      {title && <TopicHeading topicName={title} coverage={coverage}
        loading={!!userId && (!resolved || (!!topicId && progressPage.loading))}
        error={progressPage.error ? "Unable to load topic progress." : resolved?.error}
        onRetry={topicId ? progressPage.retry : undefined} />}
      <StudyTabList items={views} active={activeTab} onChange={setActiveTab} idPrefix={idPrefix}
        label="Topic quiz views" overflowLabel="quiz tabs" compactOnMobile />
      {views.map(({ id }) => {
        const active = activeTab === id;
        return (
          <div key={id} id={idPrefix + "-panel-" + id} role="tabpanel" aria-labelledby={idPrefix + "-tab-" + id}
            hidden={!active} tabIndex={active ? 0 : -1} className={"min-w-0 rounded-lg pt-3 " + focus}>
            {panels && (active || id === "quiz") ? panels[id] : active && (
              resolved?.error ? <QuizErrorView error={resolved.error} onRetry={() => setRequest(value => value + 1)} /> : <QuizSkeleton />
            )}
          </div>
        );
      })}
    </div>
  );
}

Tabs.propTypes = { userId: PropTypes.string, topicName: PropTypes.string.isRequired, title: PropTypes.string };
