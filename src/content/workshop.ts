import type { ProcessStep, ServiceCategory } from "@/types/content";
import { photos } from "./photos";

/**
 * The Workshop: digital services and project requests.
 * A personal workshop, not an agency — so the copy speaks in the first
 * person, plainly, and claims nothing that can't be delivered.
 */

export const workshopHero = {
  status: "Open for new projects",
  title: { line1: "Have an idea?", before: "Let's", accent: "build", after: "it." },
  sub: "From websites and intelligent AI solutions to custom applications and automation, I help turn ideas into practical digital products.",
  image: photos.cairnClouds,
  meta: [
    { label: "What this is", value: "A one-person digital workshop for websites, AI tools, automation and custom software." },
    { label: "Based in", value: "Thessaloniki, Greece. Working in Greek and English." },
    { label: "How I work", value: "Directly with you — from the first message to launch and beyond." },
  ],
  disciplines: ["Web", "AI", "Automation", "Software", "Design"],
};

export const workshopIntro = {
  label: "Not an agency",
  statement: ["No account managers, no hand-offs.", "You talk to the person who builds it."],
  body: [
    "I'm Nikolaos, an Applied Informatics student in Thessaloniki who learns by building. I work with modern web frameworks and AI-assisted development tools — Claude Code among them — to take an idea from a rough description to something that works.",
    "You don't need a technical brief. Tell me what you want to achieve, and I'll suggest how to get there. And if a project isn't a good fit for me, I'll say so — and point you somewhere better if I can.",
  ],
};

export const serviceCategories: ServiceCategory[] = [
  {
    id: "web",
    title: ["Web", "development"],
    summary: "A website that explains who you are and what you offer — fast, clear, and comfortable on every screen.",
    solves:
      "People can't find you online, your current site is outdated or slow, or you need a page that turns visitors into enquiries and orders.",
    examples: [
      "A site for a restaurant, with its menu and live-music nights",
      "A landing page for a new product, event or campaign",
      "A portfolio that finally shows your work properly",
      "A small online shop for a focused catalogue",
    ],
    includes: [
      "Business websites",
      "Personal websites & portfolios",
      "Landing pages",
      "E-commerce websites",
      "Custom-designed websites",
      "Redesigns & improvements",
    ],
    needs: ["website"],
  },
  {
    id: "ai",
    title: ["AI &", "intelligent solutions"],
    summary: "Assistants and tools that read, understand and answer — so routine questions and paperwork stop eating your day.",
    solves:
      "The same questions arrive every day, useful information is buried in documents, or you'd like to use AI in your work but aren't sure where it genuinely helps.",
    examples: [
      "A chatbot on your website that answers from your own FAQ and documents",
      "An assistant that drafts replies to customer emails for you to approve",
      "A tool that pulls the key details out of invoices, forms or PDFs",
    ],
    includes: [
      "AI-powered chatbots",
      "Customer support assistants",
      "Custom AI assistants",
      "AI added to an existing website",
      "AI-powered business tools",
      "Document & information processing",
    ],
    needs: ["ai"],
  },
  {
    id: "automation",
    title: ["Automation &", "business tools"],
    summary: "Let software do the repetitive work — the copying, sorting, reminding and reporting.",
    solves:
      "Hours disappear into moving data between spreadsheets, emails and apps; things slip through the cracks; the same report is rebuilt by hand every week.",
    examples: [
      "New form submissions that land in a spreadsheet and notify the right person",
      "A weekly summary emailed automatically from your own data",
      "Two services that keep each other up to date through their APIs",
    ],
    includes: [
      "Workflow automation",
      "Repetitive task automation",
      "Business management tools",
      "Data processing & organisation",
      "Automated reporting",
      "API integrations",
    ],
    needs: ["automation", "api"],
  },
  {
    id: "software",
    title: ["Custom software &", "applications"],
    summary: "Tools shaped around the way you actually work, instead of bending your work around someone else's software.",
    solves:
      "Off-the-shelf tools don't fit, the business runs on spreadsheets and messages, or customers need a way to book, sign in or track something.",
    examples: [
      "A booking system for appointments, tours or tables",
      "A dashboard that brings your numbers into one place",
      "An admin panel to manage orders, members or content",
    ],
    includes: [
      "Web applications",
      "Custom dashboards",
      "Admin panels",
      "Booking & reservation systems",
      "Internal business platforms",
      "Tools built around a specific need",
    ],
    needs: ["webapp", "custom"],
  },
  {
    id: "design",
    title: ["Digital design &", "online presence"],
    summary: "How your project looks and feels online, kept consistent from the first screen to the last.",
    solves:
      "Your online presence feels inconsistent or dated, a site is hard to use, or a new project needs a look of its own before it launches.",
    examples: [
      "A visual direction for a new project: colours, type and tone",
      "A clearer, easier-to-use version of an existing website",
      "A portfolio layout that lets the work speak for itself",
    ],
    includes: ["Digital branding", "Website design", "UI/UX improvements", "Digital portfolios", "Visual identity for online projects"],
    needs: ["design"],
  },
];

export const somethingElse = {
  title: ["Something", "else?"] as [string, string],
  body: "Not every idea fits a category — often the most interesting ones don't. Describe it anyway, and we'll work out together what it should become.",
  cta: "Describe your idea",
};

/**
 * Projects shown under "Selected work", by slug from `projects.ts`.
 * To feature another finished project, add its slug here.
 */
export const workshopProjects = ["ourway", "grec-restaurant"];

export const processSteps: ProcessStep[] = [
  {
    title: "Tell me your idea",
    detail: "Use the form below. Plain words are perfect — you don't need to know the technical side.",
  },
  {
    title: "We discuss the requirements",
    detail: "I reply with questions, and we talk through what you need — by email, or a call if that's easier.",
  },
  {
    title: "I propose a solution and estimate",
    detail: "A clear proposal: what I'll build, how long it should take and what it will cost.",
  },
  {
    title: "Development begins",
    detail: "I build in stages and share progress along the way, so you can see it take shape and steer it.",
  },
  {
    title: "Delivery and improvements",
    detail: "It goes live, I show you how everything works, and we refine it based on real use.",
  },
];

export const requestCopy = {
  title: { before: "Tell me about your", accent: "idea." },
  lede: "Describe what you want to achieve rather than how it should be built. If you're unsure about something, leave it blank or choose “Not sure yet” — that's exactly what the conversation afterwards is for.",
  next: [
    "I read every request myself.",
    "I reply by email with my thoughts and a few questions.",
    "If it's a fit, you get a proposal and an estimate — no obligation.",
  ],
  privacy:
    "Your details are used only to reply to this request. They're stored privately, never shared, and never added to a mailing list.",
};
