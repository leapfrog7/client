import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import ClosedMockPractice from "./ClosedMockPractice";
import ClosedMockQuestion from "./ClosedMockQuestion";
import { getPracticePaper } from "./closedMockPracticeRules";
import { mockRequest } from "./mockPublicApi";
import useMockMemberToken from "./useMockMemberToken";
export default function ClosedMockReviewPage() {
  const { mockTestId } = useParams(),
    token = useMockMemberToken();
  const [searchParams] = useSearchParams();
  const practice = searchParams.get("mode") === "practice";
  const [state, setState] = useState(null),
    [retry, setRetry] = useState(0);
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
        if (active) {
          setState({ ...scope, paper: getPracticePaper(data, settings, mockTestId) });
        }
      } catch (error) {
        if (active) {
          setState({
            ...scope,
            error: practice && error.code === "PAID_REVIEW_REQUIRED"
              ? "A paid subscription is required to practise closed mock papers."
              : error.message,
            signIn: error.status === 401,
            paidRequired: error.code === "PAID_REVIEW_REQUIRED",
          });
        }
      }
    }

    loadPaper();
    return () => {
      active = false;
      controller.abort();
    };
  }, [mockTestId, token, retry, practice]);
  const current =
    state?.token === token && state?.id === mockTestId && state?.practice === practice ? state : null;
  const login = "/login?returnUrl=" + encodeURIComponent(
    "/mock-tests/" + mockTestId + "/review" + (practice ? "?mode=practice" : ""),
  );
  return (
    <main className="mx-auto w-full max-w-4xl space-y-4 px-3 py-5 sm:px-6 sm:py-8">
      <Link
        to="/mock-tests"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-teal-800 hover:underline"
      >
        Back to Mock Tests
      </Link>
      <h1 className="break-words text-2xl font-bold text-slate-950">
        {current?.paper?.title || current?.data?.mockTest?.title || (practice ? "Closed mock practice" : "Closed mock review")}
      </h1>
      {practice ? (
        <p className="text-sm leading-6 text-slate-600">
          Private practice for subscribers. Your attempt stays on this page and never counts toward the leaderboard.
        </p>
      ) : (
        <>
          <p className="text-sm leading-6 text-slate-600">
            Paid subscribers can review all closed mock papers. If you took this
            mock, you can review your own questions and answers free from your
            results.
          </p>
          <Link
            to="/mock-tests/results"
            className="inline-flex min-h-11 items-center rounded-lg border border-teal-300 px-4 text-sm font-semibold text-teal-800 hover:bg-teal-50"
          >
            Review a mock I took — free
          </Link>
        </>
      )}
      {!token || current?.signIn ? (
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
          <p className="text-sm leading-6 text-teal-950">
            {practice
              ? "Sign in to your paid UnderSigned account to practise this closed paper."
              : "Sign in to your paid UnderSigned account to view a paper you did not take. To review a mock you took, use the free results link above with your mock-test mobile/password login."}
          </p>
          <Link
            to={login}
            className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white"
          >
            {practice ? "Sign in to practise" : "Sign in to view questions"}
          </Link>
        </div>
      ) : (
        <>
          {!current || current.loading ? (
            <p
              role="status"
              className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700"
            >
              {practice ? "Loading practice paper…" : "Loading questions and answers…"}
            </p>
          ) : null}
          {current?.error ? (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
            >
              <p>{current.error}</p>
              {current.paidRequired ? (
                <Link
                  to="/subscribe"
                  className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-amber-400 px-4 font-semibold"
                >
                  Subscription details
                </Link>
              ) : null}
              {!current.paidRequired ? (
                <button
                  type="button"
                  onClick={() => setRetry((value) => value + 1)}
                  className="mt-2 min-h-11 rounded-lg border border-amber-400 px-4 font-semibold"
                >
                  {practice ? "Retry loading paper" : "Retry review"}
                </button>
              ) : null}
            </div>
          ) : null}
          {current?.paper ? <ClosedMockPractice paper={current.paper} /> : null}
          {current?.data ? (
            <section aria-label="Question review" className="space-y-4">
              <p className="text-sm text-slate-600">
                {current.data.questions.length} questions
              </p>
              {current.data.questions.map((question, index) => (
                <ClosedMockQuestion
                  key={question._id}
                  question={question}
                  index={index}
                />
              ))}
              {!current.data.questions.length ? (
                <p className="text-sm text-slate-600">
                  No questions are available for this paper. Please contact
                  support.
                </p>
              ) : null}
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}
