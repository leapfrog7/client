const hasText = (value) => typeof value === "string" && value.trim().length > 0;

export function getPracticePaper(review, settings, id) {
  const { durationMinutes, totalQuestions, correctMarks, negativeMarks } = settings ?? {};
  const durationMs = Math.round(durationMinutes * 60_000);
  const questions = Array.isArray(review?.questions)
    ? review.questions.slice(0, totalQuestions)
    : [];

  if (
    review?.mockTest?._id !== id ||
    settings?._id !== id ||
    settings.computedStatus !== "closed" ||
    !hasText(review.mockTest.title) ||
    !Number.isFinite(durationMinutes) ||
    durationMinutes < 1 ||
    !Number.isSafeInteger(durationMs) ||
    !Number.isSafeInteger(totalQuestions) ||
    totalQuestions < 1 ||
    questions.length !== totalQuestions ||
    !Number.isFinite(correctMarks) ||
    correctMarks <= 0 ||
    !Number.isFinite(correctMarks * totalQuestions) ||
    !Number.isFinite(negativeMarks) ||
    negativeMarks < 0 ||
    !Number.isFinite(negativeMarks * totalQuestions) ||
    !questions.every(isScorableQuestion) ||
    new Set(questions.map((question) => question._id)).size !== totalQuestions
  ) {
    throw new Error("This paper is currently unavailable for practice. You can still check its review when available.");
  }

  return { id, title: review.mockTest.title, questions, durationMinutes, durationMs, correctMarks, negativeMarks };
}

function isScorableQuestion(question) {
  return (
    hasText(question?._id) &&
    hasText(question.questionText) &&
    Array.isArray(question.options) &&
    question.options.length >= 2 &&
    question.options.every((option) => hasText(option?.optionText)) &&
    Number.isInteger(question.correctOptionIndex) &&
    question.correctOptionIndex >= 0 &&
    question.correctOptionIndex < question.options.length
  );
}

export function scorePractice(paper, answers) {
  let correct = 0;
  let wrong = 0;
  paper.questions.forEach((question, index) => {
    const answer = answers[index];
    if (answer == null) return;
    if (answer === question.correctOptionIndex) correct++;
    else wrong++;
  });

  // Match the ranked mock's rounding for the historical one-third penalty.
  const penalty = Math.abs(paper.negativeMarks - 5 / 12) < 0.000001
    ? 5 / 12
    : paper.negativeMarks;

  return {
    correct,
    wrong,
    unanswered: paper.questions.length - correct - wrong,
    marks: Number((correct * paper.correctMarks - wrong * penalty).toFixed(2)),
    maximum: Number((paper.questions.length * paper.correctMarks).toFixed(2)),
  };
}
