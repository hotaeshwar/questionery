import {
  LeadFormData,
  QUESTIONS,
  WHATSAPP_NUMBER_INTL,
} from "@/data/questionnaire";

export interface ValidationErrors {
  phone?: string;
  email?: string;
}

export function validateOptionalContact(data: LeadFormData): {
  isValid: boolean;
  errors: ValidationErrors;
} {
  const errors: ValidationErrors = {};

  const trimmedPhone = data.contact.phone.trim();
  if (trimmedPhone.length > 0) {
    const digitsOnly = trimmedPhone.replace(/\D/g, "");
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      errors.phone = "If provided, please enter a valid 7-15 digit number.";
    }
  }

  const trimmedEmail = data.contact.email.trim();
  if (trimmedEmail.length > 0) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      errors.email = "If provided, please enter a valid email address.";
    }
  }

  return {
    isValid: !errors.phone && !errors.email,
    errors,
  };
}

export function formatWhatsAppLeadMessage(data: LeadFormData): string {
  const lines: string[] = [
    "New Website Project Inquiry",
    "",
    "1. Basic Contact Details",
    `Full Name: ${data.contact.fullName.trim() || "Not provided"}`,
    `Mobile / WhatsApp: ${data.contact.phone.trim() || "Not provided"}`,
    `Email Address: ${data.contact.email.trim() || "Not provided"}`,
    "",
    "2. Business & Project Requirements",
  ];

  for (const q of QUESTIONS) {
    const answer = data.answers[q.id] || "Skipped (Optional)";
    lines.push(`${q.number}. ${q.question}`);
    lines.push(`Answer: ${answer}`);
  }

  return lines.join("\n");
}

export function buildWhatsAppUrl(data: LeadFormData): string {
  const message = formatWhatsAppLeadMessage(data);
  return `https://wa.me/${WHATSAPP_NUMBER_INTL}?text=${encodeURIComponent(message)}`;
}
