import ClosedMockReviewPage from "./ClosedMockReviewPage";
import { Route, Routes } from "react-router-dom";
import PropTypes from "prop-types";

import MockTestsPage from "./MockTestsPage";
import MockTestStartPage from "./MockTestStartPage";
import MockAttemptPage from "./MockAttemptPage";
import MockResultLookupPage from "./MockResultLookupPage";
import MockResultsPage from "./MockResultsPage";
import MockLeaderboardPage from "./MockLeaderboardPage";

function MockPublicRoutes({ canReview }) {
  return (
    <Routes>
      <Route index element={<MockTestsPage canReview={canReview} />} />
      <Route path=":mockTestId/review" element={<ClosedMockReviewPage />} />
      <Route path="results" element={<MockResultLookupPage />} />
      <Route path=":mockTestId/start" element={<MockTestStartPage />} />
      <Route path="attempt/:attemptId" element={<MockAttemptPage />} />
      <Route path="result/:attemptId" element={<MockResultsPage canReview={canReview} />} />
      <Route path=":mockTestId/leaderboard" element={<MockLeaderboardPage />} />
    </Routes>
  );
}

MockPublicRoutes.propTypes = { canReview: PropTypes.bool.isRequired };
export default MockPublicRoutes;
