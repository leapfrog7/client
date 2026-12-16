import { trialGuidance } from "../auth/trialGuidance";

const faqTopics = [
  {
    "id": "faq-study",
    "label": "Study and practice",
    "questions": [
      {
        "id": "faq-0",
        "question": "What is the purpose of this website?",
        "answer": "UnderSigned helps LDCE aspirants prepare smarter not only through exam-oriented MCQs and progress tracking, but also through practical resources and productivity tools that support revision and day-to-day work efficiency."
      },
      {
        "id": "faq-1",
        "question": "What topics are covered in the quizzes?",
        "answer": "We cover topics for both Paper I and Paper II as listed on the website. The quizzes are structured to cover essential topics comprehensively."
      },
      {
        "id": "faq-8",
        "question": "How can I track my progress?",
        "answer": "Your dashboard shows question coverage by paper and topic. On a topic quiz, open History to revisit submitted quizzes or open Analytics to see accuracy and scores over time."
      },
      {
        "id": "faq-9",
        "question": "Can I bookmark important questions?",
        "answer": "Yes. You can bookmark questions topic-wise for quick revision later."
      },
      {
        "id": "faq-10",
        "question": "What quiz options are available?",
        "answer": "You can attempt unattempted questions (to avoid repetition) or take randomized sets (e.g., 10 random questions from a topic)."
      },
      {
        "id": "faq-11",
        "question": "Why is there sometimes a delay in loading questions?",
        "answer": "Questions are fetched from a cloud database via server APIs. A slow connection or temporary server load can cause small delays."
      },
      {
        "id": "faq-pyq-selection",
        "question": "How can I practise previous-year questions?",
        "answer": "Full papers lets you choose a year and paper and attempt the complete paper. Use Topic-wise PYQs to practise questions filtered by topic and exam year.",
        "links": [
          {
            "to": "/pages/quiz/previousYear/Exam",
            "label": "Full PYQ papers"
          },
          {
            "to": "/pages/quiz/pyq/topic",
            "label": "Topic-wise PYQs"
          }
        ]
      },
      {
        "id": "faq-pyq-export",
        "question": "Can I download or print my PYQ results?",
        "answer": "Eligible paid subscribers can download the PDF from a topic-wise PYQ result, including a reopened saved result. Full-paper results have a Save/Print Results option for eligible paid subscribers. Trial users can review available answers on the website."
      },
      {
        "id": "faq-study-text",
        "question": "How do I make study text larger?",
        "answer": "Open Reading preferences in Settings and choose your study text size. Supported quiz, PYQ, mock and Current Affairs screens use this preference.",
        "links": [
          {
            "to": "/settings",
            "label": "Open Settings"
          }
        ]
      },
      {
        "id": "faq-current-affairs",
        "question": "Can I pick up where I left off in Current Affairs?",
        "answer": "Use Continue reading to reopen your last article. Save articles for revision and use Mark read & next to move through a list. Your progress is saved on your device and synced to your account in batches when sync is available. Check the sync status before switching devices.",
        "links": [
          {
            "to": "/pages/current_affairs",
            "label": "Open Current Affairs"
          }
        ]
      }
    ]
  },
  {
    "id": "faq-mocks",
    "label": "Mock tests and results",
    "questions": [
      {
        "id": "faq-mock-entry",
        "question": "Do I need a subscription to take a live mock?",
        "answer": "You can take a live public mock free. Open an active test and sign in with your mobile number and mock password, or create a mock account there. Each participant gets one official attempt per mock.",
        "links": [
          {
            "to": "/mock-tests",
            "label": "Browse mock tests"
          }
        ]
      },
      {
        "id": "faq-mock-results",
        "question": "Where can I see my score and answers after a mock?",
        "answer": "Use My mock results to find your official score. Active paid mock access includes question review, review PDFs and private practice of closed published mocks across LDCE years. Private practice leaves official results and leaderboards intact.",
        "links": [
          {
            "to": "/mock-tests/results",
            "label": "My mock results"
          }
        ]
      },
      {
        "id": "faq-mock-practice",
        "question": "Can I practise a closed mock and keep a copy of my result?",
        "answer": "If your paid access covers the paper, choose Take as practice on the closed mock. After you finish, Download PDF includes your score, all questions, your answers and the answer key. The practice result is available while the page is open and is excluded from the leaderboard.",
        "links": [
          {
            "to": "/mock-tests",
            "label": "Find closed mocks"
          }
        ]
      }
    ]
  },
  {
    "id": "faq-subscriptions",
    "label": "Subscriptions and renewal",
    "questions": [
      {
        "id": "faq-trial",
        "question": "How does the 24-hour trial start?",
        "answer": trialGuidance + " Trials are limited to one per user. Expired subscribers cannot start a trial.",
        "links": [
          {
            "to": "/register",
            "label": "Create an account"
          }
        ]
      },
      {
        "id": "faq-2",
        "question": "What is the Pricing Structure?",
        "answer": "The Subscription page lists the plans currently available, their prices and what each plan covers. It also shows the applicable terms before you pay.",
        "links": [
          {
            "to": "/subscribe",
            "label": "View subscriptions"
          }
        ]
      },
      {
        "id": "faq-3",
        "question": "What is the validity period of my account?",
        "answer": "Open Settings and look under LDCE access for your covered exams and announced final paper dates. Activations from 1 December 2025 through 13 December 2026 retain LDCE 2027. New plans from 14 December 2026 cover LDCE 2027 and 2028. Contact support if your original terms differ.",
        "links": [
          {
            "to": "/settings",
            "label": "Open Settings"
          }
        ]
      },
      {
        "id": "faq-4",
        "question": "When can I expect Discounts?",
        "answer": "Check the Subscription page for available offers. If an offer applies specifically to your account, confirm the details with support before making a payment.",
        "links": [
          {
            "to": "/subscribe",
            "label": "View subscriptions"
          }
        ]
      },
      {
        "id": "faq-5",
        "question": "Is there any discount for renewal of subscription?",
        "answer": "Check Subscription for currently available plans. If your original purchase included a renewal offer, contact support to confirm what applies to your account before paying.",
        "links": [
          {
            "to": "/subscribe",
            "label": "View subscriptions"
          }
        ]
      },
      {
        "id": "faq-6",
        "question": "When should I buy this subscription?",
        "answer": "If you’re eligible for the upcoming LDCE exam, subscribing early helps you practice more, track progress over time, and revise effectively."
      },
      {
        "id": "faq-15",
        "question": "Can I get a refund if I decide to cancel my subscription?",
        "answer": "Contact support with your order reference, date and reason. We review duplicate payments, failed activations, service problems and exceptional circumstances individually.",
        "links": [{ "label":"Terms & Conditions", "to":"/terms" }]
      }
    ]
  },
  {
    "id": "faq-payment",
    "label": "Payments and support",
    "questions": [
      {
        "id": "faq-7",
        "question": "How do I make a payment?",
        "answer": "Follow the payment instructions on the Subscription page. For manual UPI payments, send the proof through the channel shown for your plan and submit the transaction reference if requested.",
        "links": [
          {
            "to": "/subscribe",
            "label": "Open payment instructions"
          }
        ]
      },
      {
        "id": "faq-12",
        "question": "How long does it take to activate my account after payment?",
        "answer": "Manual payments require verification. If your checkout shows Payment under verification, your proof is awaiting review. Contact support with your registered mobile number and payment reference if you need an update."
      },
      {
        "id": "faq-13",
        "question": "How will I know if my account is activated?",
        "answer": "Open Subscription details in Settings to check your plan status and LDCE coverage after verification. If your access still looks incorrect, contact support with your registered mobile number.",
        "links": [
          {
            "to": "/settings",
            "label": "Check subscription details"
          }
        ]
      },
      {
        "id": "faq-14",
        "question": "What should I do if I have issues or need clarification?",
        "answer": "Message us on WhatsApp. We’ll help you resolve issues quickly and ensure a smooth experience."
      }
    ]
  },
  {
    "id": "faq-tools",
    "label": "Employee and workplace tools",
    "questions": [
      {
        "id": "faq-cghs",
        "question": "How do I check CGHS rates or find a hospital or lab?",
        "answer": "In CGHS Package Rates, search for a procedure or code, select your city tier and ward entitlement, and add rates and quantities to an estimate you can print. Under Hospitals & Labs, search listed facilities by city, locality or specialty.",
        "links": [
          {
            "to": "/pages/public/cghs-rates",
            "label": "CGHS Package Rates"
          },
          {
            "to": "/pages/public/cghs-units",
            "label": "Hospitals & Labs"
          }
        ]
      },
      {
        "id": "faq-pay-pension",
        "question": "Where can I look up pay levels or compare retirement scenarios?",
        "answer": "Tools for You includes the 7th CPC Pay Matrix for pay levels and cells, the 8th CPC Reality Check for pay scenarios, and NPS/UPS for comparing pension projections based on your inputs."
      },
      {
        "id": "faq-document-tools",
        "question": "Are my PDF files or Excel workbooks uploaded?",
        "answer": "PDF Tools and Excel Tools process files in your browser. You can merge, compress, split or rotate PDFs, turn images into a PDF, add page numbers, or clean and analyse workbooks. Download the output when it is ready.",
        "links": [
          {
            "to": "/pages/public/pdf-utility",
            "label": "Open PDF Tools"
          },
          {
            "to": "/pages/tools/excel-utility",
            "label": "Open Excel Tools"
          }
        ]
      },
      {
        "id": "faq-drafting-task",
        "question": "Where are my drafts and tasks saved?",
        "answer": "Drafting Studio keeps drafts in the browser you use. Open Backup & Restore to take a copy to another device. Task Manager saves tasks with your signed-in UnderSigned account. You can use it without a paid subscription.",
        "links": [
          {
            "to": "/pages/tools/drafting",
            "label": "Open Drafting Studio"
          },
          {
            "to": "/pages/tools/task-tracker",
            "label": "Open Task Manager"
          }
        ]
      }
    ]
  }
];

export default faqTopics;
