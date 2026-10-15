export type ContactTopic = "general" | "listing" | "privacy" | "press" | "careers" | "partnerships";

export interface InfoSection {
  heading: string;
  body?: string;
  items?: string[];
}

export interface InfoPageContent {
  title: string;
  eyebrow: string;
  intro: string;
  sections: InfoSection[];
  updated?: string;
  cta?: { label: string; to: string };
  /** Show the contact form, preset to this topic. */
  contact?: ContactTopic;
  newsletter?: boolean;
  download?: { label: string; href: string; filename: string };
}

const UPDATED = "October 15, 2026";

export const INFO_GROUPS: { title: string; slugs: string[] }[] = [
  { title: "Company", slugs: ["about", "careers", "press", "contact"] },
  { title: "Support", slugs: ["help", "privacy", "terms", "cookies"] },
  { title: "Discover", slugs: ["gift-cards", "insider-rewards"] },
];

export const INFO_PAGES: Record<string, InfoPageContent> = {
  about: {
    eyebrow: "Company",
    title: "About Listoria",
    intro: "Listoria is a directory of the places people keep going back to — restaurants, cafés, beauty rooms, fitness studios and trusted home services.",
    sections: [
      { heading: "Discover", body: "Search by what you need and where you are, then narrow results by category, rating and price — or browse everything on a map. Every listing shows its rating, location and starting price up front." },
      { heading: "Connect", body: "Save favorites to compare later, read reviews from the community, and get directions to a place straight from its listing." },
      { heading: "List", body: "Businesses apply to be listed, and our team reviews every application before it goes live to keep the directory trustworthy." },
    ],
    cta: { label: "Start exploring", to: "/search" },
  },
  careers: {
    eyebrow: "Company",
    title: "Careers",
    intro: "We're a small team building a better way to discover great local businesses.",
    sections: [
      { heading: "Open roles", body: "We don't have open roles listed right now. If you'd like to be considered for future openings, send us a short note about yourself and what you'd like to work on." },
    ],
    contact: "careers",
  },
  press: {
    eyebrow: "Company",
    title: "Press",
    intro: "Writing about Listoria? We're happy to help with information, quotes and assets.",
    sections: [
      { heading: "Brand assets", body: "Download our logo for use in coverage. Please keep it on a dark background and don't alter its colours or proportions." },
      { heading: "Press enquiries", body: "Use the form below with the Press topic and we'll get back to you." },
    ],
    download: { label: "Download logo (PNG)", href: "/listoria-logo.png", filename: "listoria-logo.png" },
    contact: "press",
  },
  contact: {
    eyebrow: "Company",
    title: "Contact us",
    intro: "Questions, feedback or a request about your data — send us a message and we'll reply by email.",
    sections: [
      { heading: "Visiting a business", body: "Open its listing and use “Get directions” to plan your route, or “Share” to send it to friends." },
      { heading: "Listing your business", body: "Head to List your property to apply. You can track the status of your application on the same page." },
    ],
    contact: "general",
  },
  help: {
    eyebrow: "Support",
    title: "Help center",
    intro: "Answers to the most common questions.",
    sections: [
      { heading: "How do I save a place?", body: "Tap the heart on any listing. You'll be asked to sign in the first time; saved places appear under Favorites on every device." },
      { heading: "How do I leave a review?", body: "Sign in, open the listing and use the Write a review form in the Reviews section. Reviews show your name and the date." },
      { heading: "How do I search near me?", body: "Type a neighborhood or city into the Where field, or use the Location tab to browse everything on a map." },
      { heading: "Why is a price shown as “from”?", body: "It's the lowest typical price the business offers. Final prices depend on the service or menu you choose." },
      { heading: "How do I list my business?", body: "Create an account, then fill in the application on List your property. We review every application and you'll see its status on that page." },
      { heading: "Still stuck?", body: "Send us a message below and we'll help." },
    ],
    contact: "general",
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy policy",
    updated: UPDATED,
    intro: "This policy explains what information Listoria collects, why, and the choices you have.",
    sections: [
      {
        heading: "Information you give us",
        items: [
          "Account details: your name and email address. Passwords are handled by our authentication provider and are never visible to us.",
          "Favorites you save and reviews you post. Reviews are public and show your name.",
          "Business applications submitted through List your property.",
          "Your email address if you subscribe to our newsletter.",
          "Messages you send through our contact form.",
        ],
      },
      {
        heading: "How we use it",
        items: [
          "To run your account and show your favorites and reviews.",
          "To review business applications and contact you about them.",
          "To send the newsletter, only if you subscribed.",
          "To reply to your messages and keep the service safe from abuse.",
        ],
      },
      {
        heading: "Who we share it with",
        body: "We don't sell your personal information. We use service providers to run Listoria: our database and authentication provider stores account and content data, and our hosting provider records basic, aggregated visit statistics. When you use certain features your browser contacts third parties directly — Google Maps when you choose Get directions, OpenStreetMap for map tiles, Unsplash for some images and Google Fonts for typefaces — and those providers may receive your IP address.",
      },
      { heading: "How long we keep it", body: "We keep account data for as long as your account is active. Newsletter addresses are kept until you unsubscribe, and contact messages for as long as needed to resolve your request." },
      { heading: "Your choices", body: "You can remove favorites at any time. To access, correct or delete your data, or to unsubscribe, send us a message with the Privacy topic using the form below." },
      { heading: "Children", body: "Listoria is not directed at children under 13 and we don't knowingly collect their information." },
      { heading: "Changes", body: "If we change this policy we'll update the date above, and for significant changes we'll let account holders know." },
    ],
    contact: "privacy",
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms of service",
    updated: UPDATED,
    intro: "These terms apply when you use Listoria. By using the site you agree to them.",
    sections: [
      { heading: "Using Listoria", body: "Listoria helps you discover local businesses. You may use it for personal, non-commercial purposes and must not misuse it — for example by scraping, interfering with the service, or attempting to access other people's accounts." },
      { heading: "Your account", body: "Keep your sign-in details secure and tell us if you believe your account has been compromised. You're responsible for activity on your account." },
      {
        heading: "Reviews and content you post",
        items: [
          "Reviews must reflect your genuine experience.",
          "Don't post content that is unlawful, abusive, misleading or that infringes others' rights.",
          "You keep ownership of your content and grant Listoria permission to display it on the service.",
          "We may remove content that breaks these terms.",
        ],
      },
      { heading: "Listings and prices", body: "Listing information, including starting prices, comes from businesses and public sources. We work to keep it accurate but can't guarantee it — always confirm details with the business." },
      { heading: "Business applications", body: "Submitting an application doesn't guarantee a listing. We may approve, decline or remove listings at our discretion to keep the directory trustworthy." },
      { heading: "Third-party links", body: "Listoria links to other services, such as maps and business websites. We aren't responsible for their content or practices." },
      { heading: "Disclaimers", body: "Listoria is provided “as is”. To the extent permitted by law, we aren't liable for indirect or consequential losses arising from your use of the service or from your dealings with listed businesses." },
      { heading: "Changes", body: "We may update these terms. If we make significant changes we'll update the date above and, where appropriate, notify account holders." },
    ],
    contact: "general",
  },
  cookies: {
    eyebrow: "Legal",
    title: "Cookies policy",
    updated: UPDATED,
    intro: "Listoria keeps browser storage to a minimum and doesn't use advertising cookies.",
    sections: [
      { heading: "What we store", body: "When you sign in, we keep your session in your browser's local storage so you stay signed in between visits. Signing out removes it." },
      { heading: "What we don't use", body: "We don't use advertising or cross-site tracking cookies." },
      { heading: "Third-party requests", body: "Some features load content from other providers — map tiles from OpenStreetMap, images from Unsplash and fonts from Google Fonts. Those providers may set or read their own cookies or log your IP address under their own policies." },
      { heading: "Managing storage", body: "You can clear site data in your browser settings at any time. If you do, you'll simply need to sign in again." },
    ],
  },
  "gift-cards": {
    eyebrow: "Discover",
    title: "Gift cards",
    intro: "Listoria gift cards are in the works. Join the newsletter and we'll tell you the moment they launch.",
    sections: [
      { heading: "In the meantime", body: "Save a place to your favorites and share its link with someone special — every listing has a Share button." },
    ],
    newsletter: true,
    cta: { label: "Find a place to gift", to: "/search?sort=rating" },
  },
  "insider-rewards": {
    eyebrow: "Discover",
    title: "Insider rewards",
    intro: "Members get first look at offers and new listings.",
    sections: [
      { heading: "Join for free", body: "Create an account to save favorites, leave reviews and see member offers on the home page." },
      { heading: "Stay in the loop", body: "Subscribe to the newsletter for curated picks and member-only offers." },
    ],
    newsletter: true,
    cta: { label: "Create an account", to: "/auth?mode=register" },
  },
};
