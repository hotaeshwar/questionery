export interface QuestionItem {
  id: keyof QuestionnaireAnswers;
  number: string;
  question: string;
  helperText?: string;
  options: readonly string[];
}

export interface ContactDetails {
  fullName: string;
  phone: string;
  email: string;
}

export interface QuestionnaireAnswers {
  businessType: string;
  websiteType: string;
  existingWebsite: string;
  technology: string;
  budget: string;
  timeline: string;
  domainHosting: string;
}

export interface LeadFormData {
  contact: ContactDetails;
  answers: QuestionnaireAnswers;
}

export const WHATSAPP_NUMBER_LOCAL = "7894377103";
export const WHATSAPP_NUMBER_INTL = "917894377103";

export const INITIAL_CONTACT: ContactDetails = {
  fullName: "",
  phone: "",
  email: "",
};

export const INITIAL_ANSWERS: QuestionnaireAnswers = {
  businessType: "",
  websiteType: "",
  existingWebsite: "",
  technology: "",
  budget: "",
  timeline: "",
  domainHosting: "",
};

export const QUESTIONS: readonly QuestionItem[] = [
  {
    id: "businessType",
    number: "Q1",
    question: "What type of business do you operate?",
    options: [
      "Startup / New Business",
      "Corporate / Established Business",
      "E-commerce / Online Store",
      "Real Estate",
      "Education / Institute",
      "Service Provider",
      "Other",
    ],
  },
  {
    id: "websiteType",
    number: "Q2",
    question: "What type of website are you looking for?",
    options: [
      "Business / Corporate Website",
      "E-commerce Website",
      "Portfolio Website",
      "Dynamic Website",
      "Custom Web Application",
      "Website Redesign",
      "Not Sure – Need Consultation",
    ],
  },
  {
    id: "existingWebsite",
    number: "Q3",
    question: "Do you already have a website?",
    options: [
      "Yes, need redesign",
      "Yes, need additional functionality",
      "No, need a new website",
    ],
  },
  {
    id: "technology",
    number: "Q4",
    question: "Which technology or solution are you interested in?",
    options: [
      "React.js Frontend",
      "Python Backend",
      "Node.js Backend",
      "Complete Website Development",
      "Not Sure – Need Expert Guidance",
    ],
  },
  {
    id: "budget",
    number: "Q5",
    question: "What is your estimated website development budget?",
    options: [
      "₹40,000 – ₹60,000",
      "₹60,000 – ₹1,00,000",
      "₹1,00,000 – ₹2,00,000",
      "₹2,00,000+",
      "Need a quotation first",
    ],
  },
  {
    id: "timeline",
    number: "Q6",
    question: "When are you planning to start your project?",
    options: [
      "Immediately",
      "Within 7 Days",
      "Within 15–30 Days",
      "Just Exploring",
    ],
  },
  {
    id: "domainHosting",
    number: "Q7",
    question: "Do you have a domain and hosting?",
    options: [
      "Both Available",
      "Domain Only",
      "Hosting Only",
      "Neither Available",
      "Not Sure",
    ],
  },
] as const;
