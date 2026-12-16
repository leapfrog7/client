import { pageFrame } from "../../../components/layout/pageFrame";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { attemptQuery } from "./pyqApi";
import PYQAttemptView from "./components/PYQAttemptView";
export default function TopicwisePYQQuiz() {
  const [search] = useSearchParams(), navigate = useNavigate(), id = search.get("attempt");
  const fromSavedScores = useLocation().state?.fromSavedPyqScores === true;
  const back = () => {
    if (fromSavedScores) { navigate(-1); return; }
    const next = new URLSearchParams(search);
    next.delete("attempt");
    navigate("/pages/quiz/pyq/topic" + (next.size ? "?" + next : ""));
  };
  if (!id) return <div className={pageFrame + " py-6"}><p>Select a topic to start a saved practice attempt.</p><button className="mt-3 underline" onClick={back}>Back to Topic Selection</button></div>;
  return <PYQAttemptView key={id} id={id} onExit={back} fromSavedScores={fromSavedScores} onOpen={a => navigate("?" + attemptQuery(a))} />;
}
