import { useMemo, useState } from "react";
import {
  ContactDetails,
  INITIAL_ANSWERS,
  INITIAL_CONTACT,
  QUESTIONS,
  QuestionnaireAnswers,
  WHATSAPP_NUMBER_LOCAL,
} from "@/data/questionnaire";
import {
  buildWhatsAppUrl,
  formatWhatsAppLeadMessage,
  validateOptionalContact,
  ValidationErrors,
} from "@/lib/whatsapp";

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5L2 22l5.156-1.344c1.469.797 3.125 1.219 4.875 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.641-3.094-1.328-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.313.625-.391.828-.391.203 0 .406.016.594.016.188 0 .453-.078.703.531.266.641.891 2.172.969 2.328.078.156.125.344.016.547-.109.203-.156.344-.313.531-.156.188-.328.406-.469.547-.156.156-.313.328-.141.641.188.313.813 1.344 1.75 2.172 1.203 1.063 2.219 1.391 2.531 1.547.313.156.5.125.688-.078.188-.203.781-.906.984-1.219.203-.313.422-.266.703-.156.281.109 1.813.859 2.125 1.016.313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
    </svg>
  );
}

function ArrowRightIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ArrowLeftIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
        clipRule="evenodd"
      />
    </svg>
  );
}

type Direction = "forward" | "backward";

export default function QuestionnaireForm({
  initialContact = INITIAL_CONTACT,
}: {
  initialContact?: ContactDetails;
}) {
  const [contact, setContact] = useState<ContactDetails>(initialContact);
  const [answers, setAnswers] = useState<QuestionnaireAnswers>(INITIAL_ANSWERS);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [currentStep, setCurrentStep] = useState(0); // 0 = Contact, 1..7 = Q1..Q7, 8 = Review
  const [direction, setDirection] = useState<Direction>("forward");
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const totalSteps = 1 + QUESTIONS.length + 1;
  const reviewStepIndex = totalSteps - 1;

  const answeredQuestionsCount = useMemo(
    () => QUESTIONS.filter((q) => Boolean(answers[q.id])).length,
    [answers]
  );

  const hasAnyContact = useMemo(
    () =>
      Boolean(
        contact.fullName.trim() || contact.phone.trim() || contact.email.trim()
      ),
    [contact]
  );

  const progressPercent = Math.round(((currentStep + 1) / totalSteps) * 100);

  const goToStep = (nextStep: number) => {
    if (nextStep < 0 || nextStep >= totalSteps || nextStep === currentStep) {
      return;
    }
    if (currentStep === 0 && nextStep > 0) {
      const check = validateOptionalContact({ contact, answers });
      setErrors(check.errors);
      if (!check.isValid) return;
    }
    setDirection(nextStep > currentStep ? "forward" : "backward");
    setCurrentStep(nextStep);
  };

  const handleContactChange = (field: keyof ContactDetails, value: string) => {
    const updated = { ...contact, [field]: value };
    setContact(updated);
    if (errors.phone || errors.email) {
      const check = validateOptionalContact({ contact: updated, answers });
      setErrors(check.errors);
    }
  };

  const handleToggleOption = (
    questionId: keyof QuestionnaireAnswers,
    option: string
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: prev[questionId] === option ? "" : option,
    }));
  };

  const handleSendToWhatsApp = () => {
    const check = validateOptionalContact({ contact, answers });
    setErrors(check.errors);
    if (!check.isValid) {
      setDirection("backward");
      setCurrentStep(0);
      return;
    }

    const whatsappUrl = buildWhatsAppUrl({ contact, answers });
    setSubmittedUrl(whatsappUrl);
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopySummary = async () => {
    const text = formatWhatsAppLeadMessage({ contact, answers });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleReset = () => {
    setContact(INITIAL_CONTACT);
    setAnswers(INITIAL_ANSWERS);
    setErrors({});
    setDirection("backward");
    setCurrentStep(0);
    setSubmittedUrl(null);
    setCopied(false);
  };

  if (submittedUrl) {
    return (
      <div className="animate-step-forward mx-auto w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70 sm:p-8 md:p-10">
        <div className="flex flex-col items-center text-center">
          <div className="animate-pop-in flex h-16 w-16 items-center justify-center rounded-2xl bg-[#63B400] text-white shadow-lg shadow-[#63B400]/25">
            <WhatsAppIcon className="h-9 w-9" />
          </div>
          <h2 className="mt-5 text-2xl font-bold tracking-tight text-[#0A2458] sm:text-3xl">
            Lead Ready for WhatsApp
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-600 sm:text-base">
            Your details have been formatted cleanly for{" "}
            <span className="font-semibold text-[#0A2458]">
              +91 {WHATSAPP_NUMBER_LOCAL}
            </span>
            . Tap below if WhatsApp didn&apos;t open automatically.
          </p>

          <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <a
              href={submittedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#63B400] px-6 py-3 text-base font-semibold text-white shadow-md shadow-[#63B400]/25 transition hover:bg-[#569c00] active:scale-[0.98]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Open WhatsApp Now
            </a>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
            >
              {copied ? "Copied!" : "Copy Summary"}
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left sm:p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Submitted Summary
          </h3>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:gap-4">
              <dt className="text-slate-500">Full Name</dt>
              <dd className="font-medium text-slate-900">
                {contact.fullName.trim() || "Not provided"}
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:gap-4">
              <dt className="text-slate-500">Mobile / WhatsApp</dt>
              <dd className="font-medium text-slate-900">
                {contact.phone.trim() || "Not provided"}
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:gap-4">
              <dt className="text-slate-500">Email Address</dt>
              <dd className="font-medium text-slate-900">
                {contact.email.trim() || "Not provided"}
              </dd>
            </div>
            <hr className="border-slate-200" />
            {QUESTIONS.map((q) => (
              <div
                key={q.id}
                className="flex flex-col justify-between gap-0.5 sm:flex-row sm:gap-4"
              >
                <dt className="text-slate-500">
                  {q.number}. {q.question}
                </dt>
                <dd
                  className={`shrink-0 font-medium ${
                    answers[q.id] ? "text-[#0A2458]" : "text-slate-400"
                  }`}
                >
                  {answers[q.id] || "Skipped"}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row">
          <button
            type="button"
            onClick={() => setSubmittedUrl(null)}
            className="text-sm font-medium text-slate-600 transition hover:text-[#0A2458]"
          >
            Back to Edit Answers
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="text-sm font-semibold text-[#F98404] transition hover:text-[#d97100]"
          >
            Start New Inquiry
          </button>
        </div>
      </div>
    );
  }

  const activeQuestion =
    currentStep >= 1 && currentStep <= QUESTIONS.length
      ? QUESTIONS[currentStep - 1]
      : null;

  const animClass =
    direction === "forward" ? "animate-step-forward" : "animate-step-backward";

  return (
    <div className="mx-auto w-full max-w-3xl lg:max-w-none">
      {/* Mobile & Tablet Stepper Bar (Mobile, iPad Mini 744px, iPad Air 820px, iPad Pro 11" 834px portrait) */}
      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-4 lg:hidden">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 sm:text-sm">
          <span>
            Step {currentStep + 1} of {totalSteps}
          </span>
          <span className="text-[#0A2458]">{progressPercent}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F98404] via-[#0A2458] to-[#63B400] transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="no-scrollbar mt-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
          {Array.from({ length: totalSteps }).map((_, idx) => {
            const isActive = idx === currentStep;
            const isFilled =
              idx === 0
                ? hasAnyContact
                : idx <= QUESTIONS.length
                  ? Boolean(answers[QUESTIONS[idx - 1].id])
                  : false;
            const label =
              idx === 0
                ? "Contact"
                : idx <= QUESTIONS.length
                  ? QUESTIONS[idx - 1].number
                  : "Send";
            return (
              <button
                key={label}
                type="button"
                onClick={() => goToStep(idx)}
                className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-[#0A2458] text-white shadow-sm"
                    : isFilled
                      ? "bg-[#63B400]/15 text-[#3f7500] hover:bg-[#63B400]/25"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-7 xl:gap-8">
        {/* Desktop & iPad Pro Left Stepper Sidebar (1024px+ including iPad Pro 12.9" & tablet landscape) */}
        <aside className="hidden min-w-0 lg:col-span-5 lg:block xl:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Progress Stepper
              </span>
              <span className="rounded-full bg-[#F98404]/10 px-2.5 py-0.5 text-xs font-semibold text-[#c96700]">
                {progressPercent}%
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F98404] via-[#0A2458] to-[#63B400] transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <nav className="mt-4 space-y-1.5" aria-label="Questionnaire steps">
              <button
                type="button"
                onClick={() => goToStep(0)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  currentStep === 0
                    ? "bg-[#0A2458] font-semibold text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>Contact Details</span>
                <span
                  className={`text-xs font-semibold ${
                    currentStep === 0
                      ? "text-white/80"
                      : hasAnyContact
                        ? "text-[#63B400]"
                        : "text-slate-400"
                  }`}
                >
                  {hasAnyContact ? "Added" : "Optional"}
                </span>
              </button>

              {QUESTIONS.map((q, idx) => {
                const stepIdx = idx + 1;
                const val = answers[q.id];
                const isActive = currentStep === stepIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToStep(stepIdx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                      isActive
                        ? "bg-[#0A2458] font-semibold text-white shadow-sm"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="truncate">
                      <span
                        className={`mr-1.5 font-bold ${
                          isActive ? "text-[#F98404]" : "text-[#0A2458]"
                        }`}
                      >
                        {q.number}
                      </span>
                      {q.question}
                    </span>
                    <span
                      className={`shrink-0 text-xs font-semibold ${
                        isActive
                          ? "text-white/80"
                          : val
                            ? "text-[#63B400]"
                            : "text-slate-400"
                      }`}
                    >
                      {val ? "Done" : "Skip"}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => goToStep(reviewStepIndex)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  currentStep === reviewStepIndex
                    ? "bg-[#0A2458] font-semibold text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>Review &amp; Send</span>
                <span
                  className={`text-xs font-semibold ${
                    currentStep === reviewStepIndex
                      ? "text-white/80"
                      : "text-[#0A2458]"
                  }`}
                >
                  {answeredQuestionsCount}/{QUESTIONS.length}
                </span>
              </button>
            </nav>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleSendToWhatsApp}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#63B400] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#63B400]/20 transition hover:bg-[#569c00] active:scale-[0.98]"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Send to WhatsApp Anytime
              </button>
              <p className="mt-2 text-center text-xs text-slate-500">
                WhatsApp: +91 {WHATSAPP_NUMBER_LOCAL}
              </p>
            </div>
          </div>
        </aside>

        {/* Animated Main Step Card */}
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <div
            key={currentStep}
            className={`${animClass} rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/70 sm:p-7 md:p-8`}
          >
            {/* STEP 0: Contact Details */}
            {currentStep === 0 && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-[#0A2458]/10 px-3 py-1 text-xs font-semibold text-[#0A2458]">
                    Contact Details · Optional
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    Meta Auto-fill Ready
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-bold tracking-tight text-[#0A2458] sm:text-2xl">
                  Who should we reach out to?
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  All fields are optional — fill what you&apos;d like or skip
                  straight to the project questions.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="fullName"
                      className="flex items-center justify-between text-sm font-medium text-slate-700"
                    >
                      <span>1. Full Name</span>
                      <span className="text-xs text-slate-400">Optional</span>
                    </label>
                    <input
                      id="fullName"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={contact.fullName}
                      onChange={(e) =>
                        handleContactChange("fullName", e.target.value)
                      }
                      className="mt-1.5 block min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-[#0A2458] focus:outline-none focus:ring-2 focus:ring-[#0A2458]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="flex items-center justify-between text-sm font-medium text-slate-700"
                    >
                      <span>2. Mobile / WhatsApp</span>
                      <span className="text-xs text-slate-400">Optional</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      value={contact.phone}
                      onChange={(e) =>
                        handleContactChange("phone", e.target.value)
                      }
                      className={`mt-1.5 block min-h-[48px] w-full rounded-xl border bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                        errors.phone
                          ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                          : "border-slate-300 focus:border-[#0A2458] focus:ring-[#0A2458]/20"
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="flex items-center justify-between text-sm font-medium text-slate-700"
                    >
                      <span>3. Email Address</span>
                      <span className="text-xs text-slate-400">Optional</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@company.com"
                      value={contact.email}
                      onChange={(e) =>
                        handleContactChange("email", e.target.value)
                      }
                      className={`mt-1.5 block min-h-[48px] w-full rounded-xl border bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                        errors.email
                          ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                          : "border-slate-300 focus:border-[#0A2458] focus:ring-[#0A2458]/20"
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEPS 1..7: Q1..Q7 */}
            {activeQuestion && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-[#F98404]/10 px-3 py-1 text-xs font-semibold text-[#c96700]">
                    {activeQuestion.number} of Q{QUESTIONS.length} · Optional
                  </span>
                  {answers[activeQuestion.id] && (
                    <span className="animate-pop-in text-xs font-medium text-[#63B400]">
                      Tap again to clear
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-xl font-bold tracking-tight text-[#0A2458] sm:text-2xl">
                  {activeQuestion.question}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose an option or skip if you&apos;d like to decide later.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeQuestion.options.map((option, idx) => {
                    const isSelected = answers[activeQuestion.id] === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          handleToggleOption(activeQuestion.id, option)
                        }
                        style={{ animationDelay: `${idx * 35}ms` }}
                        className={`animate-option-in group flex min-h-[52px] items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition duration-150 active:scale-[0.98] sm:text-[15px] ${
                          isSelected
                            ? "border-[#0A2458] bg-[#0A2458]/5 text-[#0A2458] shadow-sm ring-1 ring-[#0A2458]"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                            isSelected
                              ? "animate-pop-in border-[#63B400] bg-[#63B400] text-white"
                              : "border-slate-300 bg-white group-hover:border-slate-400"
                          }`}
                        >
                          {isSelected && <CheckIcon className="h-3.5 w-3.5" />}
                        </span>
                        <span className="leading-snug">{option}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 8: Review & Submit */}
            {currentStep === reviewStepIndex && (
              <div>
                <span className="inline-flex items-center rounded-full bg-[#63B400]/15 px-3 py-1 text-xs font-semibold text-[#3f7500]">
                  Final Step · Ready to Send
                </span>
                <h2 className="mt-3 text-xl font-bold tracking-tight text-[#0A2458] sm:text-2xl">
                  Review your optional responses
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Tap any item to update it, or send directly to WhatsApp (+91{" "}
                  {WHATSAPP_NUMBER_LOCAL}).
                </p>

                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => goToStep(0)}
                    className="flex w-full flex-col justify-between gap-1 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left transition hover:border-slate-300 sm:flex-row sm:items-center"
                  >
                    <span className="text-sm font-semibold text-[#0A2458]">
                      Contact Details
                    </span>
                    <span className="text-sm text-slate-700">
                      {hasAnyContact
                        ? [
                            contact.fullName.trim(),
                            contact.phone.trim(),
                            contact.email.trim(),
                          ]
                            .filter(Boolean)
                            .join(" | ")
                        : "Skipped (Optional)"}
                    </span>
                  </button>

                  {QUESTIONS.map((q, idx) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goToStep(idx + 1)}
                      className="flex w-full flex-col justify-between gap-1 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition hover:border-slate-300 sm:flex-row sm:items-center sm:gap-4"
                    >
                      <span className="text-sm text-slate-700">
                        <span className="mr-1.5 font-bold text-[#0A2458]">
                          {q.number}
                        </span>
                        {q.question}
                      </span>
                      <span
                        className={`shrink-0 text-sm font-semibold ${
                          answers[q.id] ? "text-[#63B400]" : "text-slate-400"
                        }`}
                      >
                        {answers[q.id] || "Skipped"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => goToStep(currentStep - 1)}
                disabled={currentStep === 0}
                className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  currentStep === 0
                    ? "cursor-not-allowed border-slate-200 text-slate-300"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 active:scale-[0.98]"
                }`}
              >
                <ArrowLeftIcon className="h-4 w-4" />
                Back
              </button>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                {currentStep < reviewStepIndex ? (
                  <>
                    <button
                      type="button"
                      onClick={() => goToStep(currentStep + 1)}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0A2458] px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#0A2458]/20 transition hover:bg-[#0e327a] active:scale-[0.98]"
                    >
                      {activeQuestion && !answers[activeQuestion.id]
                        ? "Skip / Next"
                        : "Continue"}
                      <ArrowRightIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleSendToWhatsApp}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#63B400]/40 bg-[#63B400]/10 px-4 py-2.5 text-sm font-semibold text-[#3f7500] transition hover:bg-[#63B400]/20 lg:hidden"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      Send Now
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendToWhatsApp}
                    className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl bg-[#63B400] px-7 py-3 text-base font-bold text-white shadow-lg shadow-[#63B400]/25 transition hover:bg-[#569c00] active:scale-[0.98]"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    Send Lead to WhatsApp
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
