import { pageFrame } from "../../components/layout/pageFrame";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { FiArrowLeft, FiFileText } from "react-icons/fi";
import { HomeButton, HomeLink } from "../../components/homepage/HomeControls";
import ClosedMockPractice from "./ClosedMockPractice";
import MockAnswerReview from "./MockAnswerReview";
import { getPracticePaper } from "./closedMockPracticeRules";
import { mockRequest } from "./mockPublicApi";
import useMockMemberToken from "./useMockMemberToken";

export default function ClosedMockReviewPage() {
  const { mockTestId } = useParams();
  const token = useMockMemberToken();
  const [searchParams] = useSearchParams();
  const practice = searchParams.get("mode") === "practice";
  const [state, setState] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!token) return;
    let active = true;
    const controller = new AbortController();
    const scope = { token, id: mockTestId, practice };
    const endpoint = "/mocks/tests/" + encodeURIComponent(mockTestId);
    setState({ ...scope, loading: true });

    async function loadPaper() {
      try {
        const { data } = await mockRequest("get", endpoint + "/review", undefined, {
          headers: { Authorization: "Bearer " + token },
          signal: controller.signal,
        });
        if (!active) return;

        if (!practice) {
          setState({ ...scope, data });
          return;
        }

        const { data: settings } = await mockRequest("get", endpoint, undefined, {
          signal: controller.signal,
        });
        if (active) setState({ ...scope, data, paper: getPracticePaper(data, settings, mockTestId) });
      } catch (error) {
        if (active) setState({
          ...scope,
          error: error.message,
          signIn: error.status === 401,
          paidRequired: error.code === "PAID_REVIEW_REQUIRED",
        });
      }
    }

    void loadPaper();
    return () => {
      active = false;
      controller.abort();
    };
  }, [mockTestId, token, retry, practice]);

  const current = state?.token === token && state?.id === mockTestId && state?.practice === practice ? state : null;
  const test = current?.data?.mockTest;
  const questions = Array.isArray(current?.data?.questions) ? current.data.questions : [];
  const returnPath = "/mock-tests/" + mockTestId + "/review" + (practice ? "?mode=practice" : "");
  const login = "/login?returnUrl=" + encodeURIComponent(returnPath);

  return (
    <main className={pageFrame + " space-y-4 py-5 text-sm text-us27-ink sm:space-y-5 sm:py-8 sm:text-base"}>
      <header className="flex min-w-0 flex-wrap items-end justify-between gap-x-4 gap-y-2.5">
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <h1 className="text-2xl font-semibold tracking-tight text-us27-brand sm:text-3xl">{test?.title || (practice ? "Closed mock practice" : "Closed mock review")}</h1>
          {test?.examName && <p className="mt-1 text-sm text-us27-muted">{test.examName}</p>}
        </div>
        <div className="flex min-w-0 flex-wrap gap-2">
          {!practice && (
            <HomeLink to="/mock-tests/results" className="no-underline">
              <FiFileText aria-hidden="true" className="h-4 w-4 shrink-0" /> My mock results
            </HomeLink>
          )}
          <HomeLink to="/mock-tests" className="no-underline">
            <FiArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" /> Back to mocks
          </HomeLink>
        </div>
      </header>

      {!token || current?.signIn ? (
        <section aria-label={practice ? "Practice access" : "Paper review access"} className="space-y-3 rounded-lg border border-us27-line bg-slate-50 p-3.5 sm:p-5">
          <p className="max-w-prose text-us27-muted">
            {practice
              ? "Sign in to your UnderSigned account to use your paid mock practice access."
              : "Sign in to your UnderSigned account to check your subscription access for this paper. Use My mock results for scores from attempts you took."}
          </p>
          <HomeLink to={login} variant="primary" className="no-underline">{practice ? "Sign in to practise" : "Sign in to view questions"}</HomeLink>
        </section>
      ) : (
        <>
          {(!current || current.loading) && <p role="status" className="rounded-lg bg-slate-50 p-3 text-us27-muted">{practice ? "Loading practice paper…" : "Loading questions and answers…"}</p>}
          {current?.error && (
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2.5 rounded-lg bg-amber-50 p-3 text-amber-950">
              <p role="alert" className="min-w-0 max-w-prose [overflow-wrap:anywhere]">{current.error}</p>
              {current.paidRequired ? (
                <HomeLink to="/subscribe" className="no-underline">Subscription details</HomeLink>
              ) : (
                <HomeButton onClick={() => setRetry(value => value + 1)}>{practice ? "Retry loading paper" : "Retry review"}</HomeButton>
              )}
            </div>
          )}
          {current?.paper && <ClosedMockPractice paper={current.paper} />}
          {!practice && current?.data && <MockAnswerReview key={mockTestId} entries={questions.map(question => ({ question }))} />}
        </>
      )}
    </main>
  );
}
