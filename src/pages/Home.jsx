import HomeQuestions from "../components/homepage/HomeQuestions";
import { pageFrame } from "../components/layout/pageFrame";
import PropTypes from "prop-types";
import { Helmet } from "react-helmet-async";
import { ArrowRight } from "lucide-react";
import { Navigate, useLocation } from "react-router-dom";
import { readSession } from "../auth/session";
import { pyqScoresHash, pyqScoresSignIn } from "../components/homepage/homeLinks";

import Dashboard from "../components/Dashboard";
import HomeHero from "../components/homepage/HomeHero";
import { HomeLink } from "../components/homepage/HomeControls";
import SubscriptionPlans from "../components/subscription/SubscriptionPlans";
import ProductShowcase from "../components/homepage/ProductShowcase";
import SubjectCoverage from "../components/homepage/SubjectCoverage";
import { HOME_MOCKS_VISIBLE } from "../components/homepage/homePresentation";
import { EmployeeTools } from "../components/homepage/HomeSections";
import MockTestPublicCTA from "../components/mocks/MockTestPublicCTA";

const Home = ({
  access, refreshAccess, isLoggedIn, username, userId, fetchUserStats, userStats, userStatsStatus, studySummary,
}) => {
  const { hash } = useLocation();
  if (hash === pyqScoresHash && !isLoggedIn && !readSession()) return <Navigate to={pyqScoresSignIn} replace />;

  return (
    <div className="w-full bg-white">
      <Helmet>
        <title>
          UnderSigned — Section Officers LDCE MCQs, Govt Rules Directory, CGHS Tools &
          PDF Utilities
        </title>
        <meta
          name="description"
          content="UnderSigned helps Central Government employees prepare for Section Officers LDCE with MCQ test series and provides free productivity tools—CGHS rates & units, a searchable Govt Rules/Acts directory, and privacy-first PDF utilities."
        />
        <link rel="canonical" href="https://undersigned.in/" />
        <meta
          name="robots"
          content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1"
        />
        <meta name="theme-color" content="#1e40af" />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="UnderSigned" />
        <meta
          property="og:title"
          content="UnderSigned — Prepare Smartly for Section Officers LDCE + Govt Tools"
        />
        <meta
          property="og:description"
          content="Section Officers LDCE MCQ test series for Central Govt employees + free tools: CGHS rates & units, searchable Govt Rules/Acts directory, and client-side PDF utilities."
        />
        <meta property="og:url" content="https://undersigned.in/" />

        <meta name="twitter:card" content="summary" />
        <meta
          name="twitter:title"
          content="UnderSigned — Section Officers LDCE MCQs + Govt Tools"
        />
        <meta
          name="twitter:description"
          content="Prepare for Section Officers LDCE with MCQs and use free govt productivity tools: CGHS, Rules/Acts directory, and PDF utilities."
        />

        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": "https://undersigned.in/#website",
                "name": "UnderSigned",
                "url": "https://undersigned.in",
                "inLanguage": "en-IN"
              },
              {
                "@type": "WebPage",
                "@id": "https://undersigned.in/#webpage",
                "url": "https://undersigned.in/",
                "name": "UnderSigned — Section Officers LDCE MCQs, Govt Rules Directory, CGHS Tools & PDF Utilities",
                "description": "UnderSigned helps Central Government employees prepare for Section Officers LDCE with MCQ test series and offers free tools like CGHS rates & units, a searchable Govt Rules/Acts directory, and privacy-first PDF utilities.",
                "isPartOf": { "@id": "https://undersigned.in/#website" }
              }
            ]
          }
        `}</script>
      </Helmet>

      <main className={pageFrame + " flex flex-col pb-8 pt-4 font-us27 sm:pb-10 sm:pt-7 lg:pt-9"}>
        {isLoggedIn ? (
          <Dashboard
            key={userId}
            access={access}
            username={username}
            userId={userId}
            refreshAccess={refreshAccess}
            fetchUserStats={fetchUserStats}
            userStats={userStats}
            userStatsStatus={userStatsStatus}
            studySummary={studySummary}
          />
        ) : (
          <>
            <HomeHero />
            <SubjectCoverage>{HOME_MOCKS_VISIBLE && <MockTestPublicCTA inline />}</SubjectCoverage>
            <ProductShowcase />
            <SubscriptionPlans className="mt-8 sm:mt-14">
              <HomeLink to="/subscribe" variant="primary" className="mt-4">
                View subscription details <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </HomeLink>
            </SubscriptionPlans>
            <EmployeeTools />
            <HomeQuestions />
          </>
        )}
      </main>
    </div>
  );
};

Home.propTypes = {
  access: PropTypes.object.isRequired,
  refreshAccess: PropTypes.func.isRequired,
  isLoggedIn: PropTypes.bool,
  userId: PropTypes.string,
  fetchUserStats: PropTypes.func,
  userStats: PropTypes.object,
  username: PropTypes.string,
  userStatsStatus: PropTypes.string,
  studySummary: PropTypes.object,
};

export default Home;
