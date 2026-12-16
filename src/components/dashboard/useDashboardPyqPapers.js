import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { studyLinks } from "../homepage/homeLinks";
import { messageFor, openFullPaper, pyq } from "../../pages/quiz/previousYear/pyqApi";

export default function useDashboardPyqPapers(userId, hasAccess, selected) {
  const navigate = useNavigate();
  const [requestedBy, setRequestedBy] = useState(null);
  const [resource, setResource] = useState(null);
  const [retry, setRetry] = useState(0);
  const [opening, setOpening] = useState(null);
  const [openError, setOpenError] = useState(null);
  const memberSession = useRef(null);
  const tabOpen = useRef(selected);
  const enabled = !!(userId && hasAccess && (selected || requestedBy === userId));

  useEffect(() => {
    tabOpen.current = selected;
  }, [selected]);

  useEffect(() => {
    if (!userId || !hasAccess) return;
    memberSession.current = { userId, requestKeys: new Map(), opening: false };
    return () => { memberSession.current = null; };
  }, [userId, hasAccess]);

  useEffect(() => {
    if (!enabled) return;
    setRequestedBy(userId);
    const controller = new AbortController();
    pyq.get("/available-papers", { signal: controller.signal })
      .then(papers => {
        if (!controller.signal.aborted) setResource({ userId, retry, papers });
      })
      .catch(error => {
        if (!controller.signal.aborted) setResource({
          userId, retry, error: error.response?.data?.message || "The full-paper list could not be loaded.",
        });
      });
    return () => controller.abort();
  }, [enabled, userId, retry]);

  async function openPaper(paper, resume) {
    const session = memberSession.current;
    if (!session || session.opening) return;
    session.opening = true;
    setOpening({ userId, paperId: paper._id });
    setOpenError(null);
    try {
      const attempt = await openFullPaper(paper, resume, session.requestKeys);
      if (memberSession.current !== session) return;
      setResource(previous => {
        if (previous?.userId !== userId || !previous.papers) return previous;
        return {
          ...previous,
          papers: previous.papers.map(item => item._id === paper._id ? {
            ...item, activeAttemptId: attempt._id, sessionStatus: "in_progress",
            remainingTime: attempt.remainingTime ?? item.remainingTime,
          } : item),
        };
      });
      if (tabOpen.current) navigate(studyLinks[0].path + "?attempt=" + attempt._id);
    } catch (error) {
      if (memberSession.current === session) setOpenError({ userId, message: messageFor(error) });
    } finally {
      session.opening = false;
      if (memberSession.current === session) setOpening(null);
    }
  }

  const current = enabled && resource?.userId === userId && resource.retry === retry ? resource : null;
  return {
    papers: current?.papers,
    error: current?.error,
    retry: () => setRetry(count => count + 1),
    openPaper,
    openingId: opening?.userId === userId ? opening.paperId : null,
    openError: openError?.userId === userId ? openError.message : "",
  };
}
