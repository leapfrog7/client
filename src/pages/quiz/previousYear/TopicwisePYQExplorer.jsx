import Loading from "../../../components/Loading";
import { pageFrame } from "../../../components/layout/pageFrame";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { action, focus } from "../../../components/navigation/ui";
import PageFeedback from "../../../components/PageFeedback";
import AttemptHistory from "./components/AttemptHistory";
import PYQDiscoveryHeader from "./components/PYQDiscoveryHeader";
import { pyq, messageFor, newRequestKey, attemptQuery } from "./pyqApi";

const control = action + " " + focus + " sm:text-sm";
const secondary = control + " bg-slate-100 text-us27-brand hover:bg-slate-200 disabled:opacity-60";
const select = "mt-1 block min-h-11 w-full rounded-md border border-us27-line bg-white px-2 py-1.5 text-sm font-medium text-us27-brand " + focus;
const details = "min-h-11 cursor-pointer rounded-md py-3 text-sm font-semibold text-us27-brand " + focus;
const setSizes = [["all", "All matching questions"], ["20", "Up to 20 questions"], ["40", "Up to 40 questions"]];

export default function TopicwisePYQExplorer() {
  const [search, setSearch] = useSearchParams();
  const navigate = useNavigate();
  const paperType = search.get("paper") || "Paper II";
  const topic = search.get("topic") || "";
  const yearsValue = search.get("years") || "";
  const years = useMemo(() => [...new Set(yearsValue.split(",").filter(Boolean))], [yearsValue]);
  const shuffle = search.get("shuffle") !== "false";
  const limit = search.get("limit") || "all";
  const [catalog, setCatalog] = useState(null);
  const [catalogError, setCatalogError] = useState("");
  const [selection, setSelection] = useState(null);
  const [startError, setStartError] = useState("");
  const [starting, setStarting] = useState(false);
  const [retryCatalog, setRetryCatalog] = useState(0);
  const [retrySelection, setRetrySelection] = useState(0);
  const startRequest = useRef(null);
  const selectionKey = JSON.stringify([paperType, topic, yearsValue]);
  const attemptKey = JSON.stringify([selectionKey, shuffle, limit]);

  const update = values => {
    const next = new URLSearchParams(search);
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (next.toString() !== search.toString()) setSearch(next);
  };

  useEffect(() => {
    const abort = new AbortController();
    setCatalogError("");
    pyq.get("/catalog", { signal: abort.signal })
      .then(data => { if (!abort.signal.aborted) setCatalog(data); })
      .catch(e => {
        if (!abort.signal.aborted) setCatalogError(e.response?.data?.message || "Papers and topics could not be loaded.");
      });
    return () => abort.abort();
  }, [retryCatalog]);

  useEffect(() => {
    setSelection(null);
    if (!topic || !catalog) return;
    const abort = new AbortController();
    pyq.get("/selection", { params: { paperType, topic, years: yearsValue }, signal: abort.signal })
      .then(data => {
        if (!abort.signal.aborted) setSelection({ key: selectionKey, data });
      })
      .catch(e => {
        if (!abort.signal.aborted) {
          setSelection({ key: selectionKey, error: e.response?.data?.message || "The matching questions could not be counted." });
        }
      });
    return () => abort.abort();
  }, [catalog, paperType, topic, yearsValue, selectionKey, retrySelection]);

  useEffect(() => {
    startRequest.current = null;
    setStartError("");
  }, [attemptKey]);

  const papers = (catalog?.papers || []).filter(p => p.paperType === paperType);
  const availableYears = [...new Set(papers.map(p => p.year))].sort().reverse();
  const topics = [...new Set(papers.flatMap(p => p.topics))].sort();
  const current = selection?.key === selectionKey ? selection : null;
  const preview = current?.data;
  const missingYears = preview?.missingYears || [];
  const matching = preview?.count || 0;
  const sizeLimit = Number(limit);
  const validSize = limit === "all" || (Number.isInteger(sizeLimit) && sizeLimit >= 1 && sizeLimit <= 1000);
  const size = limit === "all" ? matching : Math.min(matching, sizeLimit);
  const yearCaption = years.length ? [...years].sort().reverse().join(", ") : "All available years";
  const canStart = !!catalog && !catalogError && !starting && validSize && matching > 0 && !missingYears.length;

  async function start() {
    if (!canStart || starting) return;
    setStarting(true);
    setStartError("");
    const requestKey = startRequest.current || newRequestKey();
    startRequest.current = requestKey;
    try {
      const a = await pyq.post("/attempts", { kind: "topic", requestKey, paperType, topic, years, shuffle, limit });
      navigate("/pages/quiz/pyq/topic/quiz?" + attemptQuery(a));
    } catch (e) {
      setStartError(messageFor(e));
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className={pageFrame + " space-y-4 py-5 sm:space-y-5 sm:py-8"}>
      <PYQDiscoveryHeader title="Topic-wise PYQs">Practise one topic across previous exam years.</PYQDiscoveryHeader>

      {catalogError && (
        <div role="alert" className="flex flex-wrap items-center gap-2 rounded-md bg-red-50 p-2 text-sm text-red-800">
          <span>{catalogError}</span>
          <button type="button" className={secondary} onClick={() => setRetryCatalog(n => n + 1)}>Retry topics</button>
        </div>
      )}
      {!catalog && !catalogError && <Loading label="Loading papers and topics…" />}

      {catalog && (
        <fieldset disabled={starting} className="grid min-w-0 gap-3 sm:gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
          <legend className="sr-only">Build a topic quiz</legend>
          <div className="min-w-0">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
              <fieldset className="min-w-0">
                <legend className="text-sm font-semibold text-us27-muted">Paper</legend>
                <div className="mt-1 grid grid-cols-2 gap-1 rounded-md bg-slate-100 p-0.5">
                  {["Paper I", "Paper II"].map(p => (
                    <button key={p} type="button" aria-pressed={paperType === p}
                      className={control + (paperType === p ? " bg-white text-us27-brand ring-1 ring-us27-line" : " text-us27-muted hover:bg-white/70")}
                      onClick={() => { if (paperType !== p) update({ paper: p, topic: "", years: "" }); }}>
                      {p}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="min-w-0">
                <label htmlFor="pyq-topic" className="text-sm font-semibold text-us27-muted">Topic</label>
                <select id="pyq-topic" value={topic} className={select} onChange={e => update({ topic: e.target.value })}>
                  <option value="">{topics.length ? "Choose a topic" : "No topics available"}</option>
                  {topic && !topics.includes(topic) && <option value={topic}>{topic}</option>}
                  {topics.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="mt-2 divide-y divide-slate-200 border-b border-slate-200">
              <details>
                <summary className={details}>
                  Exam years <span className="ml-1 font-normal text-us27-muted">· {years.length ? years.length + " selected" : "All years"}</span>
                </summary>
                <div className="space-y-2 pb-3">
                  {availableYears.length ? (
                    <>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className={secondary} onClick={() => update({ years: "" })}>All years</button>
                        <button type="button" className={secondary}
                          onClick={() => update({ years: availableYears.slice(0, 5).join(",") })}>
                          Latest 5 years
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1" role="group" aria-label="Choose individual exam years">
                        {availableYears.map(y => (
                          <label key={y} className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 py-1.5 text-sm text-us27-brand hover:bg-slate-100">
                            <input type="checkbox" checked={years.includes(y)} className={"h-4 w-4 accent-us27-brand " + focus}
                              onChange={e => update({ years: (e.target.checked ? [...years, y] : years.filter(v => v !== y)).join(",") })} />
                            {y}
                          </label>
                        ))}
                      </div>
                      <p className="text-xs text-us27-muted">Leave all boxes clear to include every available year.</p>
                    </>
                  ) : <p className="text-sm text-us27-muted">There are no available exam years for this paper.</p>}
                </div>
              </details>

              <details>
                <summary className={details}>
                  Quiz options <span className="ml-1 font-normal text-us27-muted">· {limit === "all" ? "All matches" : "Up to " + limit}{shuffle ? "" : ", in paper order"}</span>
                </summary>
                <div className="grid gap-1 pb-3 sm:max-w-sm">
                  <div className="min-w-0">
                    <label htmlFor="pyq-set-size" className="text-sm font-semibold text-us27-muted">Set size</label>
                    <select id="pyq-set-size" value={limit} className={select} onChange={e => update({ limit: e.target.value })}>
                      {!setSizes.some(([value]) => value === limit) && <option value={limit}>{limit} questions</option>}
                      {setSizes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </div>
                  <label className="inline-flex min-h-11 w-fit max-w-full items-center gap-2 rounded-md py-1.5 text-sm text-us27-brand">
                    <input type="checkbox" checked={shuffle} className={"h-4 w-4 shrink-0 accent-us27-brand " + focus}
                      onChange={e => update({ shuffle: String(e.target.checked) })} />
                    Shuffle question order
                  </label>
                </div>
              </details>
            </div>
          </div>

          <div className="min-w-0 rounded-lg bg-slate-100 p-3 sm:p-4">
            <div aria-live="polite" aria-atomic="true" className="[overflow-wrap:anywhere]">
              <h2 className="text-base font-semibold text-us27-brand">{topic || "Your practice set"}</h2>
              {topic && <p className="mt-1 text-sm leading-snug text-us27-muted">{paperType} · {yearCaption}</p>}
              {topic && !current && <p className="mt-2 text-sm text-us27-muted">Counting questions…</p>}
              {preview && !matching && !missingYears.length && <p className="mt-2 text-sm text-us27-muted">No questions match. Try other years or another topic.</p>}
              {!!matching && !missingYears.length && validSize && (
                <p className="mt-2 text-sm font-semibold tabular-nums text-us27-ink">
                  {size} {size === 1 ? "question" : "questions"}
                  {size < matching && <span className="font-normal text-us27-muted"> · {matching} match your filters</span>}
                </p>
              )}
              {!topic && <p className="mt-1 text-sm text-us27-muted">{topics.length ? "Choose a topic to see the question count." : "Choose a paper with available topics."}</p>}
            </div>
            {!!missingYears.length && (
              <div role="alert" className="mt-2 space-y-1 text-sm text-red-800">
                <p>Unavailable years: {missingYears.join(", ")}.</p>
                <button type="button" className={secondary}
                  onClick={() => update({ years: years.filter(y => !missingYears.includes(y)).join(",") })}>
                  Use available years
                </button>
              </div>
            )}
            {current?.error && (
              <div role="alert" className="mt-2 space-y-1 text-sm text-red-800">
                <p>{current.error}</p>
                <button type="button" className={secondary} onClick={() => setRetrySelection(n => n + 1)}>Retry count</button>
              </div>
            )}
            {!validSize && <p className="mt-2 text-sm text-red-800">Choose a valid set size in Quiz options.</p>}
            {startError && <p role="alert" className="mt-2 text-sm text-red-800">{startError}</p>}
            <button type="button" disabled={!canStart} onClick={start}
              className={control + " mt-3 w-full bg-us27-brand text-white enabled:hover:bg-us27-brand/90 disabled:bg-slate-200 disabled:text-slate-500 sm:w-auto"}>
              {starting ? "Starting quiz…" : "Start quiz"}
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </fieldset>
      )}
      <AttemptHistory kind="topic" paperType={paperType} topic={topic}
        onOpen={a => navigate("/pages/quiz/pyq/topic/quiz?" + attemptQuery(a))} />
      <PageFeedback pageSlug="/PYQ Topic" />
    </div>
  );
}
