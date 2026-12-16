import { pageFrame } from "./components/layout/pageFrame";
import { SESSION_CHANGED, currentToken, readSession } from "./auth/session";
import TrialEnded from "./pages/TrialEnded";
import { SERVER_ORIGIN } from "./util/serverConfig.js";
// To add a new dashboard tile -
/*Files to be changed- 

on FrontEnd - App.jsx (add the Route and edit userStats), 
Make a file with the topic to show on the Route created above. 
In the Tabs file, the topic Name should match the dbTitle. 
The quiz page passes the display title and database topic name to Tabs.jsx
Update the userStat in the App.jsx as well

On server-
edit the file userStats.js
edit the file config -> topicConfig.js*/

import "./App.css";

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect, lazy, Suspense, useCallback, useRef } from "react";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import InstallAppButton from "./components/InstallAppButton";
import AuthExpiryHandler from "./components/AuthExpiryHandler";

// Components and Pages
import Login from "./components/Login";
import Register from "./pages/Register";
import Pension from "./pages/quiz/Pension";


import Home from "./pages/Home";
import ScrollToTop from "./components/ScrollToTop";


import SiteShell from "./components/navigation/SiteShell";
import SettingsPage from "./pages/settings/SettingsPage";
import Subscribe from "./pages/Subscribe";
import SampleQuiz from "./pages/quiz/SampleQuiz";

import Constitution from "./pages/quiz/Constitution";
import Conduct from "./pages/quiz/Conduct";
import RTI from "./pages/quiz/RTI";
import OfficeProcedure from "./pages/quiz/OfficeProcedure";
import DFPR_2024 from "./pages/quiz/DFPR_2024";
import CA_Economy from "./pages/quiz/CA_Economy";
import CA_Schemes from "./pages/quiz/CA_Schemes";
import LeaveRules from "./pages/quiz/LeaveRules";
import CCA from "./pages/quiz/CCA";
import GFR from "./pages/quiz/GFR";
import TARules from "./pages/quiz/TARules";
import NPSRules from "./pages/quiz/NPS";
import Allowances from "./pages/quiz/Allowances";
import LTC from "./pages/quiz/LTC";
import ParliamentaryProcedure from "./pages/quiz/ParliamentaryProcedure";
import AoBR from "./pages/quiz/AoBR";
import AddQuestionsForm from "./pages/quiz/AddQuestionsForm";
import About from "./pages/About";
import AddMDO from "./pages/quiz/AddMDO";
import AoBR_Full from "./pages/AoBR_Full";
import AoBR_Lookup from "./pages/AoBR_Lookup";
import PreviousYearQuiz from "./pages/quiz/previousYear/Exam";
import TopicwisePYQExplorer from "./pages/quiz/previousYear/TopicwisePYQExplorer";
import TopicwisePYQQuiz from "./pages/quiz/previousYear/TopicwisePYQQuiz";
import EmailOtpReset from "./pages/EmailOtpReset";
import CurrentAffairs from "./pages/currentAffairs/CurrentAffairs";

import AdminDashboard from "./pages/Admin/AdminDashboard";
import { canUseMockReview } from "./pages/mockTests/mockReviewAccess";
const PibImport = lazy(() => import("./pages/Admin/pib/PibImport"));
const UserManagement = lazy(() => import("./pages/Admin/UserManagement"));
const MCQManagement = lazy(() => import("./pages/Admin/MCQ_Management"));
const RevenueManagement = lazy(() => import("./pages/Admin/RevenueManagement"));
const LdceCalendar = lazy(() => import("./pages/Admin/LdceCalendar"));
const AobrManagement = lazy(() => import("./pages/Admin/AobrManagement"));
const FeedbackManagement = lazy(
  () => import("./pages/Admin/QuestionFeedbackManagement"),
);
const CghsUnitManagement = lazy(
  () => import("./pages/Admin/CghsUnitManagement"),
);
const CghsRateManagement = lazy(
  () => import("./pages/Admin/CghsRateManagement"),
);
const ResourceManagement = lazy(
  () => import("./pages/Admin/ResourceManagement"),
);
const GeneralFeedbackManagement = lazy(
  () => import("./pages/Admin/GeneralFeedbackManagement"),
);
const IdeaManagement = lazy(() => import("./pages/Admin/IdeaManagement"));

const AdminMockRoutes = lazy(
  () => import("./pages/Admin/mocks/AdminMockRoutes"),
);

const MockPublicRoutes = lazy(
  () => import("./pages/mockTests/MockPublicRoutes"),
);

const SectionEditor = lazy(() => import("./pages/Admin/SectionEditor"));
const PrevYear = lazy(() => import("./pages/Admin/PrevYear"));
const DraftingRoutes = lazy(
  () => import("./pages/Tools/drafting/DraftingRoutes"),
);
const ExcelUtilityRoutes = lazy(
  () => import("./pages/Tools/excelUtility/ExcelUtilityRoutes"),
);



import AdminPage from "./pages/Admin";
import Unauthorized from "./pages/Unauthorized";
import NotLoggedIn from "./pages/NotLoggedIn";
import TokenExpired from "./pages/TokenExpired";
import FAQPage from "./pages/FAQPage";
import TermsPage from "./pages/TermsPage";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import FRPage from "./pages/quiz/FR";

// Public Pages
import CghsUnitPublic from "./pages/Tools/CghsUnitPublic";
import CghsRatesPublic from "./pages/Tools/CghsRatesPublic";
import PayMatrix from "./pages/Tools/PayMatrix";
import EighthCPCRealityCheck from "./pages/EighthCPCRealityCheck";
import NpsEstimator from "./pages/Tools/NpsEstimator";
import PublicResources from "./pages/PublicResources";
import ResourceDetail from "./pages/ResourceDetail";
import PrintEstimate from "./pages/Tools/PrintEstimate";
import PdfLoadBoundary from "./components/common/PdfLoadBoundary";
const PDFUtility = lazy(() => import("./pages/Tools/PDFUtility"));
import TaskTrackerHome from "./pages/Tools/taskTracker/TaskTrackerHome";
import ShareTaskView from "./pages/Tools/taskTracker/TaskShareView";

const BASE_URL = (SERVER_ORIGIN + "/api/v1");
// const BASE_URL = "http://localhost:5000/api/v1";

const DEFAULT_USER_STATS = {
  paperI: [
    {
      title: "Constitution",
      progress: "0",
      path: "/pages/quiz/paper-i/Constitution",
    },
    { title: "RTI Act", progress: "0", path: "/pages/quiz/paper-i/rti-act" },
    {
      title: "Parliamentary Procedure",
      progress: "0",
      path: "/pages/quiz/paper-i/parliamentary-procedure",
    },
    {
      title: "AoBR",
      progress: "0",
      path: "/pages/quiz/paper-i/AoBR",
    },
    {
      title: "DFPR_2024",
      progress: "0",
      path: "/pages/quiz/paper-i/dfpr-2024",
    },
    {
      title: "Economy",
      progress: "0",
      path: "/pages/quiz/paper-i/CA_Economy",
    },
    {
      title: "Govt. Schemes",
      progress: "0",
      path: "/pages/quiz/paper-i/CA_Schemes",
    },
  ],
  paperII: [
    {
      title: "Leave Rules",
      progress: "0",
      path: "/pages/quiz/paper-ii/leave-rules",
    },
    {
      title: "CCS CCA Rules",
      progress: "0",
      path: "/pages/quiz/paper-ii/ccs-cca-rules",
    },
    {
      title: "Pension Rules",
      progress: "0",
      path: "/pages/quiz/paper-ii/pension-rules",
    },
    {
      title: "Conduct Rules",
      progress: "0",
      path: "/pages/quiz/paper-ii/conduct-rules",
    },
    { title: "GFR", progress: "0", path: "/pages/quiz/paper-ii/gfr" },
    {
      title: "Office Procedure",
      progress: "0",
      path: "/pages/quiz/paper-ii/csmop",
    },
    {
      title: "FR",
      progress: "0",
      path: "/pages/quiz/paper-ii/fr_sr",
    },
    {
      title: "TA Rules",
      progress: "0",
      path: "/pages/quiz/paper-ii/ta_rules",
    },
    {
      title: "NPS Rules",
      progress: "0",
      path: "/pages/quiz/paper-ii/nps-rules",
    },
    {
      title: "Allowances",
      progress: "0",
      path: "/pages/quiz/paper-ii/allowances",
    },
    {
      title: "LTC",
      progress: "0",
      path: "/pages/quiz/paper-ii/ltc",
    },
  ],
};

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [isPaymentMade, setIsPaymentMade] = useState(false);
  const [userType, setUserType] = useState("ordinary");
  const [quizStats, setQuizStats] = useState({ owner: "", status: "idle", data: DEFAULT_USER_STATS });
  const [authReady, setAuthReady] = useState(false);
  const [userId, setUserId] = useState("");
  const currentStats = quizStats.owner === userId ? quizStats : { status: "idle", data: DEFAULT_USER_STATS };
  const userStats = currentStats.data;
  const statsRequest = useRef(null);
  const [access, setAccess] = useState({tier:"resolving"});
  const accessRequest = useRef(null);
  const lastAccess = useRef({token:null, time:0});

  const resetSessionState = useCallback(() => {
    setIsLoggedIn(false);
    setUsername("");
    setIsPaymentMade(false);
    setUserId("");
    setUserType("ordinary");
    setQuizStats({ owner: "", status: "idle", data: DEFAULT_USER_STATS });
    setAccess({tier:"guest"});
    lastAccess.current = {token:null,time:0};
  }, []);

  const verifyClientToken = useCallback(() => {
    const token = localStorage.getItem("jwtToken");

    if (!token) {
      resetSessionState();
      setAuthReady(true);
      return false;
    }

    try {
      const decodedToken = jwtDecode(token);
      const currentTime = Date.now() / 1000;

      if (!decodedToken?.exp || decodedToken.exp < currentTime) {
        resetSessionState();
        setAuthReady(true);
        return false;
      }

      if (lastAccess.current.token !== token) setAccess({tier:"resolving"});
      setIsLoggedIn(true);
      setUserId(decodedToken?.userId || "");
      setUsername(decodedToken?.name || "");
      setUserType(decodedToken?.userType || "ordinary");
      setIsPaymentMade(Boolean(decodedToken?.paymentMade));
      setAuthReady(true);
      return true;
    } catch (error) {
      console.error("Invalid token", error);
      localStorage.removeItem("jwtToken");
      resetSessionState();
      setAuthReady(true);
      return false;
    }
  }, [resetSessionState]);

  useEffect(() => {
    verifyClientToken();
    window.addEventListener(SESSION_CHANGED, verifyClientToken);
    return () => window.removeEventListener(SESSION_CHANGED, verifyClientToken);
  }, [verifyClientToken]);

  const refreshAccess = useCallback(async (force = false) => {
    const token = currentToken();
    if (!readSession(token)) return null;
    if (accessRequest.current?.token === token) return accessRequest.current.promise;
    if (!force && lastAccess.current.token === token && Date.now() - lastAccess.current.time < 30000) return null;
    const promise = axios.get(BASE_URL + "/auth/access", {headers:{Authorization:"Bearer " + token}})
      .then(({data}) => {
        if (currentToken() !== token) return null;
        lastAccess.current = {token,time:Date.now()};
        setAccess(data);
        if (typeof data.paymentMade === "boolean") setIsPaymentMade(data.paymentMade);
        if (data.userType) setUserType(data.userType);
        return data;
      }).catch(error => {
        if (currentToken() === token && error.response?.status !== 401) {
          setAccess(previous => previous.tier === "resolving" || previous.tier === "guest" ? {tier:"unknown"} : previous);
        }
        return null;
      }).finally(() => {if(accessRequest.current?.token === token) accessRequest.current=null;});
    accessRequest.current = {token,promise};
    return promise;
  }, []);
  const onTrialEnded = useCallback(() => {
    setIsPaymentMade(false);
    setAccess(previous => ({...previous,tier:"trial_expired"}));
  }, []);

  const fetchUserStats = useCallback(() => {
    const token = currentToken();
    if (!userId || readSession(token)?.userId !== userId) return null;
    if (statsRequest.current?.token === token) return statsRequest.current.promise;
    setQuizStats(previous => ({
      owner: userId, status: "loading",
      data: previous.owner === userId ? previous.data : DEFAULT_USER_STATS,
      summary: previous.owner === userId ? previous.summary : null,
    }));
    const promise = axios.get(BASE_URL + "/auth/study-dashboard", { headers: { Authorization: "Bearer " + token } })
      .then(({ data: summary }) => {
        if (currentToken() !== token) return null;
        if (!Array.isArray(summary?.unavailable)) throw new Error("Unexpected dashboard response");
        const { topicStats } = summary;
        const validTopicStats = ["paperI", "paperII"].every(paper =>
          Array.isArray(topicStats?.[paper]) && topicStats[paper].length >= DEFAULT_USER_STATS[paper].length);
        setQuizStats({
          owner: userId, status: "ready", data: validTopicStats ? topicStats : DEFAULT_USER_STATS,
          summary: { ...summary, topicStats: validTopicStats },
        });
        return validTopicStats ? topicStats : null;
      })
      .catch(() => {
        if (currentToken() === token) setQuizStats(previous => ({ ...previous, status: "error" }));
        return null;
      })
      .finally(() => {
        if (statsRequest.current?.token === token) statsRequest.current = null;
      });
    statsRequest.current = { token, promise };
    return promise;
  }, [userId]);

  const accessStatus =
    String(userType).toLowerCase() === "admin"
      ? "admin"
      : isPaymentMade
        ? "paid"
        : access.tier === "trial_active" ? "trial" : "free";

  if (!authReady) {
    return null;
  }

  return (
    <BrowserRouter>
      <ScrollToTop />
      <SiteShell
        isLoggedIn={isLoggedIn}
        username={username}
        accessStatus={accessStatus}
        verifyToken={verifyClientToken}
      >
        <ToastContainer position="bottom-center" />

        <AuthExpiryHandler access={access} refreshAccess={refreshAccess} onTrialEnded={onTrialEnded} verifySession={verifyClientToken} />

        <div className="min-w-0">
          <Routes>
            <Route path="/settings" element={
              <SettingsPage isLoggedIn={isLoggedIn} access={access} onRefreshAccess={refreshAccess}
                studyStats={currentStats} fetchUserStats={fetchUserStats} />
            } />
            <Route path="/admin/addMDO" element={<AddMDO />} />

            <Route
              path="/"
              element={
                <Home
                  access={access}
                  refreshAccess={refreshAccess}
                  isLoggedIn={isLoggedIn}
                  username={username}
                  userId={userId}
                  fetchUserStats={fetchUserStats}
                  userStats={userStats}
                  userStatsStatus={currentStats.status}
                  studySummary={currentStats.summary}
                />
              }
            />

            <Route path="/register" element={<Register />} />
            <Route path="/reset-password" element={<EmailOtpReset />} />
            <Route path="/subscribe" element={<Subscribe key={userId || "guest"} isLoggedIn={isLoggedIn} accessTier={access.tier} isAdmin={accessStatus === "admin"} refreshAccess={refreshAccess} />} />
            <Route path="/FAQs" element={<FAQPage />} />
            <Route path="/about" element={<About />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/PrivacyPolicy" element={<PrivacyPolicy />} />
            <Route
              path="/login"
              element={<Login verifyToken={verifyClientToken} />}
            />
            <Route
              path="/adminPage"
              element={<AdminPage verifyToken={verifyClientToken} />}
            />
            <Route path="/pages/Unauthorized" element={<Unauthorized />} />
            <Route path="/pages/NotLoggedIn" element={<NotLoggedIn />} />
            <Route path="/pages/token-expired" element={<TokenExpired />} />
            <Route path="/pages/trial-ended" element={<TrialEnded refreshAccess={refreshAccess} />} />
            <Route path="/pages/aobr/complete" element={<AoBR_Full />} />
            <Route path="/pages/aobr/lookup" element={<AoBR_Lookup />} />
            <Route path="/pages/quiz/SampleQuiz" element={<SampleQuiz />} />

            <Route
              path="/pages/quiz/paper-I/Constitution"
              element={
                <Constitution
                  progress={userStats.paperI[0].progress}
                  quizAttempted={String(userStats.paperI[0].attemptedQuestions)}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/conduct-rules"
              element={
                <Conduct
                  progress={userStats.paperII[3].progress}
                  quizAttempted={String(
                    userStats.paperII[3].attemptedQuestions,
                  )}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-i/rti-act"
              element={
                <RTI
                  progress={userStats.paperI[1].progress}
                  quizAttempted={String(userStats.paperI[1].attemptedQuestions)}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/pension-rules"
              element={
                <Pension
                  progress={userStats.paperII[2].progress}
                  quizAttempted={String(
                    userStats.paperII[2].attemptedQuestions,
                  )}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/csmop"
              element={
                <OfficeProcedure
                  progress={userStats.paperII[5].progress}
                  quizAttempted={String(
                    userStats.paperII[5].attemptedQuestions,
                  )}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/ta_rules"
              element={
                <TARules
                  progress={userStats.paperII[7].progress}
                  quizAttempted={String(
                    userStats.paperII[7].attemptedQuestions,
                  )}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/nps-rules"
              element={
                <NPSRules
                  progress={userStats.paperII[8].progress}
                  quizAttempted={String(
                    userStats.paperII[8].attemptedQuestions,
                  )}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/allowances"
              element={
                <Allowances
                  progress={userStats.paperII[9].progress}
                  quizAttempted={String(
                    userStats.paperII[9].attemptedQuestions,
                  )}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/ltc"
              element={
                <LTC
                  progress={userStats.paperII[10].progress}
                  quizAttempted={String(
                    userStats.paperII[10].attemptedQuestions,
                  )}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-i/dfpr-2024"
              element={
                <DFPR_2024
                  progress={userStats.paperI[4].progress}
                  quizAttempted={String(userStats.paperI[4].attemptedQuestions)}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-i/CA_Economy"
              element={
                <CA_Economy
                  progress={userStats.paperI[5].progress}
                  quizAttempted={String(userStats.paperI[5].attemptedQuestions)}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-i/CA_Schemes"
              element={
                <CA_Schemes
                  progress={userStats.paperI[6].progress}
                  quizAttempted={String(userStats.paperI[6].attemptedQuestions)}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/leave-rules"
              element={
                <LeaveRules
                  progress={userStats.paperII[0].progress}
                  quizAttempted={String(
                    userStats.paperII[0].attemptedQuestions,
                  )}
                />
              }
            />
            <Route path="/pages/quiz/paper-ii/frtest" element={<FRPage />} />
            <Route
              path="/pages/quiz/paper-i/parliamentary-procedure"
              element={
                <ParliamentaryProcedure
                  progress={userStats.paperI[2].progress}
                  quizAttempted={String(userStats.paperI[2].attemptedQuestions)}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-i/AoBR"
              element={
                <AoBR
                  progress={userStats.paperI[3].progress}
                  quizAttempted={String(userStats.paperI[3].attemptedQuestions)}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/ccs-cca-rules"
              element={
                <CCA
                  progress={userStats.paperII[1].progress}
                  quizAttempted={String(
                    userStats.paperII[1].attemptedQuestions,
                  )}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/gfr"
              element={
                <GFR
                  progress={userStats.paperII[4].progress}
                  quizAttempted={String(
                    userStats.paperII[4].attemptedQuestions,
                  )}
                />
              }
            />
            <Route
              path="/pages/quiz/paper-ii/fr_sr"
              element={
                <FRPage
                  progress={userStats.paperII[6].progress}
                  quizAttempted={String(
                    userStats.paperII[6].attemptedQuestions,
                  )}
                />
              }
            />

            <Route path="/pages/current_affairs" element={<CurrentAffairs />} />
            <Route
              path="/pages/quiz/addQuestions"
              element={<AddQuestionsForm />}
            />

            <Route
              path="/pages/quiz/previousYear/Exam"
              element={<PreviousYearQuiz />}
            />
            <Route
              path="/pages/quiz/pyq/topic"
              element={<TopicwisePYQExplorer />}
            />
            <Route
              path="/pages/quiz/pyq/topic/quiz"
              element={<TopicwisePYQQuiz />}
            />

            <Route
              path="/mock-tests/*"
              element={
                <Suspense fallback={<div className={pageFrame + " py-6"}>Loading…</div>}>
                  <MockPublicRoutes canReview={isLoggedIn && canUseMockReview(access)} />
                </Suspense>
              }
            />

            <Route path="/adminDashboard" element={<AdminDashboard />}>
              <Route path="pib" element={<Suspense fallback={<div className="p-6">Loading...</div>}><PibImport /></Suspense>} />
              <Route
                path="users"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <UserManagement />
                  </Suspense>
                }
              />
              <Route
                path="mcqs"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <MCQManagement />
                  </Suspense>
                }
              />
              <Route
                path="ldce-cycles"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <LdceCalendar />
                  </Suspense>
                }
              />
              <Route
                path="revenue"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <RevenueManagement />
                  </Suspense>
                }
              />
              <Route
                path="aobr"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <AobrManagement />
                  </Suspense>
                }
              />
              <Route
                path="prevYear"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <PrevYear />
                  </Suspense>
                }
              />

              <Route
                path="mocks/*"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <AdminMockRoutes />
                  </Suspense>
                }
              />

              <Route
                path="feedbackMgmt"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <FeedbackManagement />
                  </Suspense>
                }
              />
              <Route
                path="generalFeedback"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <GeneralFeedbackManagement />
                  </Suspense>
                }
              />
              <Route
                path="cghs"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <CghsUnitManagement />
                  </Suspense>
                }
              />
              <Route
                path="cghs-rates"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <CghsRateManagement />
                  </Suspense>
                }
              />
              <Route
                path="resourceMgmt"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <ResourceManagement />
                  </Suspense>
                }
              />
              <Route
                path="resourceMgmt/:slug/sections"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <SectionEditor />
                  </Suspense>
                }
              />
              <Route
                path="ideasMgmt"
                element={
                  <Suspense fallback={<div className="p-6">Loading…</div>}>
                    <IdeaManagement />
                  </Suspense>
                }
              />
            </Route>

            <Route
              path="/pages/public/cghs-units"
              element={<CghsUnitPublic />}
            />
            <Route
              path="/pages/public/cghs-rates"
              element={<CghsRatesPublic />}
            />
            <Route
              path="/pages/public/7thCPC-paymatrix"
              element={<PayMatrix />}
            />
            <Route
              path="/pages/public/8th-CPC-reality-check"
              element={<EighthCPCRealityCheck />}
            />

            <Route path="/pages/public/nps-or-ups" element={<NpsEstimator />} />
            <Route
              path="/pages/public/resources"
              element={<PublicResources />}
            />
            <Route
              path="/pages/public/resources/:slug"
              element={<ResourceDetail />}
            />
            <Route path="/print-estimate" element={<PrintEstimate />} />
            <Route path="/pages/public/pdf-utility" element={<PdfLoadBoundary><Suspense fallback={<p role="status" className={pageFrame + " py-4 text-sm text-slate-500"}>Loading PDF tools…</p>}><PDFUtility /></Suspense></PdfLoadBoundary>} />
            <Route
              path="/pages/tools/task-tracker"
              element={<TaskTrackerHome />}
            />
            <Route
              path="/pages/tools/task-tracker/share/:token"
              element={<ShareTaskView />}
            />

            <Route
              path="/pages/tools/drafting/*"
              element={
                <Suspense
                  fallback={
                    <div className="p-6 max-w-sm w-full mx-auto">
                      <div className="animate-pulse flex space-x-4">
                        <div className="flex-1 space-y-4 py-1">
                          <div className="h-2 bg-slate-200 rounded w-3/4"></div>
                          <div className="space-y-3">
                            <div className="grid grid-cols-3 gap-4">
                              <div className="h-2 bg-slate-200 rounded col-span-2"></div>
                              <div className="h-2 bg-slate-200 rounded col-span-1"></div>
                            </div>
                            <div className="h-2 bg-slate-200 rounded"></div>
                          </div>
                          <div className="text-blue-600 text-sm font-bold mt-4">
                            Initializing Drafting Engine...
                          </div>
                        </div>
                      </div>
                    </div>
                  }
                >
                  <DraftingRoutes />
                </Suspense>
              }
            />

            <Route
              path="/pages/tools/excel-utility/*"
              element={
                <Suspense
                  fallback={
                    <div className="p-6 text-sm font-semibold text-blue-700">
                      Initializing Excel Utility...
                    </div>
                  }
                >
                  <ExcelUtilityRoutes />
                </Suspense>
              }
            />
          </Routes>
        </div>

        <InstallAppButton />
      </SiteShell>
    </BrowserRouter>
  );
};

export default App;
