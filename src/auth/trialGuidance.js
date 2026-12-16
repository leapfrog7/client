import { googleClientId } from "./googleButton";

const googleAvailable = Boolean(googleClientId);

export const trialSummary = googleAvailable
  ? "New Google sign-ups may qualify for an instant 24-hour trial. For mobile sign-up, request approval on WhatsApp."
  : "Request a 24-hour trial on WhatsApp. It starts after admin approval.";

export const trialGuidance = googleAvailable
  ? "If eligible, your 24-hour trial starts when you finish registering with Google. Linking an existing account does not start a trial. For mobile sign-up or a request that needs review, contact us on WhatsApp with your registered number. Your trial starts when an admin approves it."
  : "After registration, request a trial on WhatsApp with your registered mobile number. Your 24 hours start when an admin approves your request.";
