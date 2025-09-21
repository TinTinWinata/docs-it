export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  keywords: string[];
}

export interface FAQCategory {
  id: string;
  name: string;
  description: string;
}

export const faqCategories: FAQCategory[] = [
  {
    id: 'getting-started',
    name: 'Getting Started',
    description: 'Learn how to begin using docs-it',
  },
  {
    id: 'features',
    name: 'Features & Functionality',
    description: 'Understand how docs-it works',
  },
  {
    id: 'pricing',
    name: 'Pricing & Billing',
    description: 'Information about plans and costs',
  },
  {
    id: 'security',
    name: 'Security & Privacy',
    description: 'How we protect your data',
  },
  {
    id: 'technical',
    name: 'Technical Requirements',
    description: 'System requirements and compatibility',
  },
];

export const faqData: FAQItem[] = [
  // Getting Started
  {
    id: 'getting-started-1',
    category: 'getting-started',
    question: 'How do I install the Chrome extension?',
    answer: 'Installing docs-it is simple: visit the Chrome Web Store, search for "docs-it", and click "Add to Chrome". The extension will install in seconds and appear in your browser toolbar.',
    keywords: ['install', 'chrome', 'extension', 'setup', 'browser'],
  },
  {
    id: 'getting-started-2',
    category: 'getting-started',
    question: 'How do I create my first document?',
    answer: 'Creating your first document takes just minutes: click the docs-it icon in your browser, click "Record", perform your workflow in the browser, click "Stop", and docs-it will automatically generate your documentation with screenshots.',
    keywords: ['create', 'document', 'first', 'record', 'workflow'],
  },
  {
    id: 'getting-started-3',
    category: 'getting-started',
    question: 'What\'s included in the free plan?',
    answer: 'The free plan includes 3 document creations, basic PDF export, web dashboard access, community support, and the full Chrome extension functionality. No credit card required to start.',
    keywords: ['free', 'plan', 'included', 'features', 'limit'],
  },

  // Features & Functionality
  {
    id: 'features-1',
    category: 'features',
    question: 'How does automatic screenshot capture work?',
    answer: 'docs-it intelligently captures screenshots at each step of your workflow. When you click, type, or navigate, the extension automatically takes a screenshot and includes it in your documentation with proper annotations.',
    keywords: ['screenshots', 'automatic', 'capture', 'workflow', 'steps'],
  },
  {
    id: 'features-2',
    category: 'features',
    question: 'Can I edit generated documentation?',
    answer: 'Yes! docs-it generates editable documentation that you can customize. You can edit text, reorder steps, modify screenshots, and add your own content to make the documentation perfect for your needs.',
    keywords: ['edit', 'modify', 'customize', 'documentation', 'content'],
  },
  {
    id: 'features-3',
    category: 'features',
    question: 'What export formats are available?',
    answer: 'docs-it supports multiple export formats including PDF (with custom branding), Word documents, HTML for web sharing, and markdown for technical documentation. The Pro plan includes all export formats.',
    keywords: ['export', 'formats', 'pdf', 'word', 'html', 'markdown'],
  },

  // Pricing & Billing
  {
    id: 'pricing-1',
    category: 'pricing',
    question: 'How does the 3 free uses limit work?',
    answer: 'The 3 free uses allow you to try docs-it without commitment. Each document creation counts as one use. After 3 documents, you can upgrade to Pro for unlimited creations and advanced features.',
    keywords: ['free', 'limit', 'uses', 'documents', 'upgrade'],
  },
  {
    id: 'pricing-2',
    category: 'pricing',
    question: 'What\'s included in the Pro plan?',
    answer: 'The Pro plan ($9/month) includes unlimited document creation, advanced export formats (PDF, Word, HTML), priority email support, advanced templates, team collaboration features, version history, and custom branding.',
    keywords: ['pro', 'plan', 'features', 'unlimited', 'support', 'templates'],
  },
  {
    id: 'pricing-3',
    category: 'pricing',
    question: 'Can I cancel my subscription anytime?',
    answer: 'Yes, you can cancel your Pro subscription at any time. Your access will continue until the end of your billing period. We also offer a 30-day money-back guarantee for new customers.',
    keywords: ['cancel', 'subscription', 'money-back', 'guarantee', 'refund'],
  },

  // Security & Privacy
  {
    id: 'security-1',
    category: 'security',
    question: 'Is my data secure?',
    answer: 'Absolutely. docs-it uses enterprise-grade security with 256-bit encryption for all data at rest and in transit. We follow security best practices and regular security audits to protect your information.',
    keywords: ['secure', 'encryption', 'data', 'protection', 'audit'],
  },
  {
    id: 'security-2',
    category: 'security',
    question: 'Where are my documents stored?',
    answer: 'Your documents are securely stored in AWS data centers with multiple redundancy backups. We use industry-standard security practices and comply with data protection regulations.',
    keywords: ['stored', 'aws', 'cloud', 'backup', 'redundancy'],
  },
  {
    id: 'security-3',
    category: 'security',
    question: 'Is docs-it GDPR compliant?',
    answer: 'Yes, docs-it is fully GDPR compliant. We respect your privacy rights, provide data portability, and give you full control over your personal data. You can request data deletion at any time.',
    keywords: ['gdpr', 'compliant', 'privacy', 'data', 'rights'],
  },

  // Technical Requirements
  {
    id: 'technical-1',
    category: 'technical',
    question: 'What browsers are supported?',
    answer: 'docs-it currently supports Google Chrome version 90 and above, which covers 99% of Chrome users. We\'re working on adding support for Firefox, Safari, and Edge in future releases.',
    keywords: ['browsers', 'chrome', 'support', 'compatible', 'version'],
  },
  {
    id: 'technical-2',
    category: 'technical',
    question: 'Do I need to install any software?',
    answer: 'No additional software is required. docs-it is a Chrome extension that runs entirely in your browser. Just install the extension from the Chrome Web Store and you\'re ready to go.',
    keywords: ['software', 'install', 'extension', 'browser', 'requirements'],
  },
  {
    id: 'technical-3',
    category: 'technical',
    question: 'Can I use docs-it on mobile devices?',
    answer: 'While docs-it is primarily designed for desktop browsers, you can view and edit your generated documents on any device through the web dashboard. The recording functionality requires the Chrome extension on desktop.',
    keywords: ['mobile', 'devices', 'smartphone', 'tablet', 'dashboard'],
  },
];

export const searchFAQ = (query: string): FAQItem[] => {
  const lowercaseQuery = query.toLowerCase();
  return faqData.filter(item =>
    item.question.toLowerCase().includes(lowercaseQuery) ||
    item.answer.toLowerCase().includes(lowercaseQuery) ||
    item.keywords.some(keyword => keyword.toLowerCase().includes(lowercaseQuery))
  );
};

export const getFAQByCategory = (categoryId: string): FAQItem[] => {
  return faqData.filter(item => item.category === categoryId);
};