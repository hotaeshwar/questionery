import QuestionnaireForm from "@/components/QuestionnaireForm";
import { INITIAL_CONTACT, type ContactDetails } from "@/data/questionnaire";

function getInitialContactFromUrl(): ContactDetails {
  if (typeof window === "undefined") return INITIAL_CONTACT;
  const params = new URLSearchParams(window.location.search);
  return {
    fullName:
      params.get("fullName") ||
      params.get("full_name") ||
      params.get("name") ||
      "",
    phone:
      params.get("phone") ||
      params.get("mobile") ||
      params.get("whatsapp") ||
      "",
    email: params.get("email") || "",
  };
}

export default function App() {
  const initialContact = getInitialContactFromUrl();

  return (
    <div className="min-h-dvh bg-white text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5 md:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/bid-logo.png"
              alt="BID - Building India Digital"
              className="h-10 w-auto shrink-0 object-contain sm:h-12 md:h-14"
            />
            <div className="hidden border-l border-slate-200 pl-3 sm:block">
              <p className="text-sm font-bold tracking-tight text-[#0A2458]">
                Website Project Questionnaire
              </p>
              <p className="text-xs text-slate-500">
                Fast consultation via WhatsApp
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center rounded-full border border-[#63B400]/30 bg-[#63B400]/10 px-3 py-1 text-xs font-semibold text-[#3f7500]">
            All Questions Optional
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-16 sm:px-6 sm:py-8 md:px-8 lg:py-10">
        <div className="mb-6 max-w-2xl sm:mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2458] sm:text-3xl md:text-4xl">
            Let&apos;s plan your{" "}
            <span className="text-[#F98404]">website</span>
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Every question is optional — share what you know, skip what you
            don&apos;t, and send your inquiry directly to our WhatsApp.
          </p>
        </div>

        <QuestionnaireForm initialContact={initialContact} />
      </main>
    </div>
  );
}
