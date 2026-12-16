import QuestionFeedback from "./QuestionFeedbackManagement";

// Each feedback type has its own route in the shared Admin navigation.
// Keep display preferences in the question list, where they actually apply.
export default function FeedbackManagement() {
  return <QuestionFeedback />;
}
