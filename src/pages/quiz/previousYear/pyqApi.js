import axios from "../../../components/AxiosInstance";
export const pyq = {
  get: (path, config) => axios.get("/prevYearQuiz" + path, { timeout: 20000, ...config }).then(r => r.data),
  post: (path, data, config) => axios.post("/prevYearQuiz" + path, data, { timeout: 20000, ...config }).then(r => r.data),
};
export const messageFor = error => error?.response?.data?.message || "The request could not be confirmed. Your answers are retained. Please retry.";
export const newRequestKey = () => crypto.randomUUID();

export async function openFullPaper(paper, resume, requestKeys) {
  if (resume) {
    return paper.activeAttemptId
      ? { _id: paper.activeAttemptId }
      : pyq.post("/import-legacy/" + paper._id, {});
  }
  const requestKey = requestKeys.get(paper._id) || newRequestKey();
  requestKeys.set(paper._id, requestKey);
  const attempt = await pyq.post("/attempts", { kind: "paper", paperId: paper._id, requestKey });
  requestKeys.delete(paper._id);
  return attempt;
}

export const attemptQuery = a => new URLSearchParams({attempt:a._id, paper:a.paperType, topic:a.topic || "", years:a.years.join(",")}).toString();
