export async function downloadMockReviewPdf({ entries, score, caption, submittedAt, documentTitle, filename, maxScore }) {
  const { downloadAttemptPDF } = await import("../quiz/previousYear/utils/attemptPDF");
  const questions = entries.map(({ question }) => ({
    _id: question._id, questionText: question.questionText,
    options: (question.options || []).map(option => typeof option === "string" ? option : option?.optionText),
  }));
  const evaluatedResponses = questions.map((question, i) => {
    const selected = entries[i].userAnswer?.selectedOptionIndex;
    const correct = entries[i].question.correctOptionIndex;
    function label(index) {
      if (index == null || index === "" || !question.options[index]) return null;
      return String.fromCharCode(65 + Number(index)) + ". " + question.options[index];
    }
    return { questionId: question._id, userAnswer: label(selected), correctAnswer: label(correct),
      isCorrect: selected != null && correct != null && Number(selected) === Number(correct) };
  });
  await downloadAttemptPDF({ questions, evaluatedResponses, score, caption, submittedAt, documentTitle, filename, maxScore });
}
