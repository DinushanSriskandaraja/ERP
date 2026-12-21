export interface DefaultChecklistItem {
  id: string;
  title: string;
  category: string;
  completed: boolean;
  completedAt?: string;
}

export interface ProjectServiceSeed {
  slug: string;
  name: string;
  category: string;
  title: string;
  details: string;
  currency: 'USD' | 'LKR' | 'GBP' | 'AUD';
  techStack: string[];
  scopeOfWork: string[];
  timeline: { phase: string; duration: string }[];
  items: { description: string; quantity: number; price: number }[];
  paymentTerms: { milestone: string; percentage: number }[];
  defaultChecklist: DefaultChecklistItem[];
}

export const STANDARD_DEFAULT_CHECKLIST: Omit<DefaultChecklistItem, 'id'>[] = [
  { title: 'Collect signed contract & verify initial deposit payment', category: 'Kickoff', completed: false },
  { title: 'Send client onboarding form & gather brand assets / credentials', category: 'Kickoff', completed: false },
  { title: 'Set up Git repository, staging environment & project board', category: 'Setup', completed: false },
  { title: 'Deliver UI/UX wireframes & obtain client design sign-off', category: 'Design', completed: false },
  { title: 'Complete core development & internal code review', category: 'Development', completed: false },
  { title: 'Run QA testing across desktop & mobile viewports', category: 'QA & Launch', completed: false },
  { title: 'Deploy to production, configure DNS/SSL & verify analytics', category: 'QA & Launch', completed: false },
  { title: 'Conduct client handover session & issue final invoice', category: 'Handover', completed: false },
];

export const DEFAULT_PROJECT_SERVICES: ProjectServiceSeed[] = [
  {
    slug: 'basic_static',
    name: 'Basic Static Website',
    category: 'Web Development',
    title: 'Basic Static Website Development',
    details:
      'Design and development of a professional static informational website to establish your business online presence.',
    currency: 'LKR',
    techStack: ['HTML', 'CSS', 'JavaScript', 'Tailwind CSS'],
    scopeOfWork: [
      'Design and develop responsive multi-page static layout (Home, About, Services, Contact)',
      'Apply basic Search Engine Optimization (SEO) best practices',
      'Implement contact form submission integration',
      'Ensure fully mobile responsive design across all screen sizes',
    ],
    timeline: [
      { phase: 'Designing & Prototyping', duration: '1 week' },
      { phase: 'HTML/CSS/JS Coding Development', duration: '2 weeks' },
      { phase: 'Deployment & Domain Setup', duration: '1 week' },
      { phase: 'Buffer & Real-time testing', duration: '2 weeks' },
    ],
    items: [
      { description: 'Basic Static Website Design & Development', quantity: 1, price: 60000 },
    ],
    paymentTerms: [
      { milestone: 'Initial Deposit', percentage: 50 },
      { milestone: 'Final Payment', percentage: 50 },
    ],
    defaultChecklist: [
      { id: 'bs-1', title: 'Collect brand logo, copy, and domain registrar access', category: 'Kickoff', completed: false },
      { id: 'bs-2', title: 'Design & approve Home, About, Services, Contact layouts', category: 'Design', completed: false },
      { id: 'bs-3', title: 'Build responsive HTML/CSS/Tailwind pages', category: 'Development', completed: false },
      { id: 'bs-4', title: 'Configure contact form delivery & spam protection', category: 'Development', completed: false },
      { id: 'bs-5', title: 'Add meta tags, OpenGraph, sitemap.xml & robots.txt', category: 'QA & Launch', completed: false },
      { id: 'bs-6', title: 'Test mobile responsiveness & deploy to production host', category: 'QA & Launch', completed: false },
    ],
  },
  {
    slug: 'dynamic_website',
    name: 'Dynamic CMS Website',
    category: 'Web Development',
    title: 'Dynamic CMS Website Development',
    details:
      'Design and development of a dynamic content-managed website with interactive features and content manager panel.',
    currency: 'LKR',
    techStack: ['Next.js', 'Tailwind CSS', 'Supabase', 'Node.js'],
    scopeOfWork: [
      'Develop custom Content Management System (CMS) admin panel',
      'Implement dynamic pages and blogs listing database',
      'Integrate advanced contact and consultation forms',
      'Implement SEO best practices and Google Analytics integration',
    ],
    timeline: [
      { phase: 'UI/UX Designing & Prototyping', duration: '1 week' },
      { phase: 'Database Setup & Core Coding Development', duration: '2 weeks' },
      { phase: 'Deployment & CMS Handover', duration: '1 week' },
      { phase: 'Buffer & Real-time testing', duration: '2 weeks' },
    ],
    items: [
      { description: 'Dynamic CMS Website Design & Development', quantity: 1, price: 80000 },
    ],
    paymentTerms: [
      { milestone: 'Initial Deposit', percentage: 40 },
      { milestone: 'Development Milestone completion', percentage: 30 },
      { milestone: 'Final Handover & Release', percentage: 30 },
    ],
    defaultChecklist: [
      { id: 'dw-1', title: 'Confirm content models, blog categories & admin roles', category: 'Kickoff', completed: false },
      { id: 'dw-2', title: 'UI/UX prototype sign-off', category: 'Design', completed: false },
      { id: 'dw-3', title: 'Set up database tables, auth & CMS CRUD endpoints', category: 'Development', completed: false },
      { id: 'dw-4', title: 'Build dynamic frontend pages & consultation forms', category: 'Development', completed: false },
      { id: 'dw-5', title: 'Connect Google Analytics & verify SEO metadata', category: 'QA & Launch', completed: false },
      { id: 'dw-6', title: 'Deploy production build & train client on CMS panel', category: 'Handover', completed: false },
    ],
  },
  {
    slug: 'ecommerce_no_pay',
    name: 'E-commerce Catalog Store (No Payment Gateway)',
    category: 'E-commerce',
    title: 'E-commerce Store Catalog Development',
    details:
      'Development of a digital storefront/catalog allowing clients to browse products, add to cart, and send orders via email/WhatsApp without online payment integration.',
    currency: 'LKR',
    techStack: ['Next.js', 'Tailwind CSS', 'Supabase', 'Node.js'],
    scopeOfWork: [
      'Create catalog page with product search, filter, and detail pages',
      'Build responsive shopping cart and check-out catalog checkout form',
      'Integrate email/WhatsApp notification on order checkouts',
      'Implement administrator dashboard to manage product inventory',
    ],
    timeline: [
      { phase: 'UI/UX Prototyping & Database configuration', duration: '1 week' },
      { phase: 'Core Coding Development (Catalog & Cart)', duration: '2 weeks' },
      { phase: 'Deployment & Admin Panel Handover', duration: '1 week' },
      { phase: 'Buffer & Real-time testing', duration: '2 weeks' },
    ],
    items: [
      {
        description: 'E-commerce Catalog Storefront Development (No payment gateway)',
        quantity: 1,
        price: 90000,
      },
    ],
    paymentTerms: [
      { milestone: 'Initial Deposit', percentage: 50 },
      { milestone: 'Final Release', percentage: 50 },
    ],
    defaultChecklist: [
      { id: 'ec0-1', title: 'Collect initial product catalog CSV, images & categories', category: 'Kickoff', completed: false },
      { id: 'ec0-2', title: 'Approve storefront & product detail wireframes', category: 'Design', completed: false },
      { id: 'ec0-3', title: 'Implement product search, filters & cart state', category: 'Development', completed: false },
      { id: 'ec0-4', title: 'Connect WhatsApp/email order checkout notifications', category: 'Development', completed: false },
      { id: 'ec0-5', title: 'Build admin inventory & order management dashboard', category: 'Development', completed: false },
      { id: 'ec0-6', title: 'Test order flow end-to-end & launch store', category: 'QA & Launch', completed: false },
    ],
  },
  {
    slug: 'ecommerce_pay',
    name: 'E-commerce Store with Payment Gateway',
    category: 'E-commerce',
    title: 'E-commerce Store with Payment Gateway',
    details:
      'Development of a complete online store with shopping cart, administrator stock manager, customer accounts, and secure checkout payment gateway integration.',
    currency: 'LKR',
    techStack: ['Next.js', 'Tailwind CSS', 'Supabase', 'Node.js', 'Stripe'],
    scopeOfWork: [
      'Design interactive shopping cart and user checkout interfaces',
      'Integrate secure Stripe/local payment gateway card processing APIs',
      'Create robust administrator product inventory and order logs panel',
      'Set up automated transactional invoices and order confirmation receipts',
    ],
    timeline: [
      { phase: 'UX/UI Wireframes & Payment API Configuration', duration: '1 week' },
      { phase: 'Cart & Payment Checkout Coding Development', duration: '2 weeks' },
      { phase: 'Deployment & Store launch', duration: '1 week' },
      { phase: 'Buffer & Real-time testing', duration: '2 weeks' },
    ],
    items: [
      {
        description: 'E-commerce Platform Development with secure Payment Gateway',
        quantity: 1,
        price: 100000,
      },
    ],
    paymentTerms: [
      { milestone: 'Initial Deposit', percentage: 40 },
      { milestone: 'Payment integration milestone', percentage: 40 },
      { milestone: 'Deployment & Handover', percentage: 20 },
    ],
    defaultChecklist: [
      { id: 'ec1-1', title: 'Verify merchant payment gateway credentials & webhooks', category: 'Kickoff', completed: false },
      { id: 'ec1-2', title: 'Approve storefront, cart & checkout UX', category: 'Design', completed: false },
      { id: 'ec1-3', title: 'Implement customer accounts, inventory & order logs', category: 'Development', completed: false },
      { id: 'ec1-4', title: 'Integrate payment gateway checkout & webhook verification', category: 'Development', completed: false },
      { id: 'ec1-5', title: 'Configure automated order confirmation & receipt emails', category: 'Development', completed: false },
      { id: 'ec1-6', title: 'Run sandbox card tests & switch to live keys on launch', category: 'QA & Launch', completed: false },
    ],
  },
  {
    slug: 'basic_mobile',
    name: 'Basic Mobile App',
    category: 'Mobile App',
    title: 'Basic Mobile Application',
    details:
      'Development of a cross-platform mobile application displaying static/semi-dynamic feeds and basic contact layouts.',
    currency: 'LKR',
    techStack: ['React Native', 'TypeScript', 'Node.js', 'Express'],
    scopeOfWork: [
      'Develop cross-platform application (iOS & Android) layouts',
      'Integrate state-management and screen navigation routes',
      'Configure app store deployment assets and configurations',
      'Verify responsive layout across multiple displays',
    ],
    timeline: [
      { phase: 'UI Design & Wireframing', duration: '1 week' },
      { phase: 'React Native Layout coding development', duration: '3 weeks' },
      { phase: 'App Store Submission & QA testing', duration: '1 week' },
      { phase: 'Buffer & App Store Release', duration: '1 week' },
    ],
    items: [
      { description: 'Basic Mobile Application Development', quantity: 1, price: 300000 },
    ],
    paymentTerms: [
      { milestone: 'Initial Deposit', percentage: 50 },
      { milestone: 'Final App Store Release', percentage: 50 },
    ],
    defaultChecklist: [
      { id: 'bm-1', title: 'Confirm Apple Developer & Google Play Console accounts', category: 'Kickoff', completed: false },
      { id: 'bm-2', title: 'Approve mobile UI screens, app icon & splash screen', category: 'Design', completed: false },
      { id: 'bm-3', title: 'Implement React Native navigation & core screens', category: 'Development', completed: false },
      { id: 'bm-4', title: 'Test on physical iOS & Android screen sizes', category: 'QA & Launch', completed: false },
      { id: 'bm-5', title: 'Prepare store screenshots, privacy policy & submit builds', category: 'Handover', completed: false },
    ],
  },
  {
    slug: 'mid_mobile',
    name: 'Mid-Level Dynamic Mobile App',
    category: 'Mobile App',
    title: 'Mid-Level Dynamic Mobile Application',
    details:
      'Development of a dynamic mobile application with customer user profiles, push notifications, and remote backend API services.',
    currency: 'LKR',
    techStack: ['React Native', 'TypeScript', 'Node.js', 'Express', 'Supabase'],
    scopeOfWork: [
      'Implement secure JWT authentication (Sign up / Login)',
      'Configure server-side Push Notifications (FCM / APNS)',
      'Integrate database backend and secure server APIs',
      'Design dashboard user interface and dynamic content feeds',
    ],
    timeline: [
      { phase: 'UI/UX Design & Backend Schema Setup', duration: '2 weeks' },
      { phase: 'Core App coding development & API integration', duration: '4 weeks' },
      { phase: 'Store Submission & Beta testing', duration: '2 weeks' },
      { phase: 'Buffer & App Store Release', duration: '2 weeks' },
    ],
    items: [
      {
        description: 'Mid-Level Dynamic Mobile Application Development',
        quantity: 1,
        price: 300000,
      },
    ],
    paymentTerms: [
      { milestone: 'Initial Deposit', percentage: 30 },
      { milestone: 'Backend & Core App milestone', percentage: 40 },
      { milestone: 'App Store Release & final handoff', percentage: 30 },
    ],
    defaultChecklist: [
      { id: 'mm-1', title: 'Set up Apple Developer, Google Play & Firebase FCM keys', category: 'Kickoff', completed: false },
      { id: 'mm-2', title: 'Finalize mobile UI/UX & backend database schema', category: 'Design', completed: false },
      { id: 'mm-3', title: 'Implement JWT auth, user profiles & API endpoints', category: 'Development', completed: false },
      { id: 'mm-4', title: 'Configure push notifications (FCM / APNS)', category: 'Development', completed: false },
      { id: 'mm-5', title: 'Run TestFlight & Google Play Internal Testing beta', category: 'QA & Launch', completed: false },
      { id: 'mm-6', title: 'Publish production release & hand over credentials', category: 'Handover', completed: false },
    ],
  },
];

export function buildChecklistForProposal(
  proposal: {
    scopeOfWork?: string[];
    timeline?: { phase: string; duration: string }[];
  },
  serviceChecklist?: DefaultChecklistItem[] | null
): DefaultChecklistItem[] {
  if (Array.isArray(serviceChecklist) && serviceChecklist.length > 0) {
    return serviceChecklist.map((item, idx) => ({
      id: item.id || `chk-${idx + 1}`,
      title: item.title,
      category: item.category || 'General',
      completed: false,
    }));
  }

  const generated: DefaultChecklistItem[] = STANDARD_DEFAULT_CHECKLIST.map(
    (item, idx) => ({
      id: `std-${idx + 1}`,
      title: item.title,
      category: item.category,
      completed: false,
    })
  );

  if (Array.isArray(proposal.scopeOfWork)) {
    proposal.scopeOfWork.forEach((deliverable, idx) => {
      if (deliverable && deliverable.trim()) {
        generated.push({
          id: `scope-${idx + 1}`,
          title: `Deliverable: ${deliverable.trim()}`,
          category: 'Scope of Work',
          completed: false,
        });
      }
    });
  }

  return generated;
}
