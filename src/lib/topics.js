export const EXAMPLES = [
  {
    name: 'Bakery site',
    text: "Hi, I need a modern website for my bakery with a contact form and our menu. Need it ASAP, I'll send photos.",
    reply: '',
  },
  {
    name: 'Very vague request',
    text: 'Build a modern website quickly.',
    reply: '',
  },
  {
    name: 'Detailed clinic site',
    text: 'I need a 5 page website for my dental clinic: home page, about page, services page, contact page and booking. Patients can book appointments online and we want WordPress. Budget is Rs. 25000. Deadline is 15 March. I will send the logo and text. Colour blue. Two rounds of revisions.',
    reply: '',
  },
  {
    name: 'Bakery + client follow-up reply',
    text: "Hi, I need a modern website for my bakery with a contact form and our menu. Need it ASAP, I'll send photos.",
    reply: 'We want 4 pages (Home, Menu, About, Contact), warm cream and brown colours, WordPress if possible, launch by 30 April, budget Rs. 20000, and 2 rounds of revisions.',
  },
];

export const TOPICS = [
  ['type', 'Project type'],
  ['pages', 'Pages'],
  ['features', 'Features'],
  ['content', 'Content and responsibilities'],
  ['time', 'Timeline'],
  ['budget', 'Budget'],
  ['tech', 'Platform and technical needs'],
  ['design', 'Design and style'],
  ['aud', 'Audience'],
  ['done', 'Definition of done'],
  ['rev', 'Revisions and support'],
];

export const TOPIC_KEYS = TOPICS.map(([k]) => k);

export const TOPIC_NAMES = Object.fromEntries(TOPICS);

const MONTHS = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*';
const NUMS = '(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten)';

export const RULES = [
  ['type', 'c', /\b(web ?site|web app(?:lication)?|mobile app|landing page|e-?commerce (?:site|store)|online (?:store|shop)|portfolio|blog|dashboard|logo|chatbot|app|software)\b/i],
  ['pages', 'c', new RegExp('\\b' + NUMS + '\\s+(?:static\\s+)?(?:pages?|screens?)\\b', 'i')],
  ['pages', 'c', /\b(?:home|about(?: us)?|contact(?: us)?|services?|pricing|gallery|blog|faq|shop|portfolio|team)\s+page\b/i],
  ['pages', 'u', /\b(?:a few|some|several|multiple|many)\s+pages?\b/i],
  ['features', 'c', /\b(contact form|log ?in|sign ?up|user accounts?|payments?|checkout|shopping cart|cart|search|booking|appointments?|live chat|chatbot|newsletter|admin panel|cms|gallery|menu|google map|testimonials|multi-?language|dark mode|notifications?|analytics|seo|whatsapp|reviews)\b/i],
  ['features', 'u', /\b(etc|and more|and so on|everything|all the features|basic|standard|usual|something like|anything|whatever|if possible|maybe)\b/i],
  ['content', 'c', /\b(?:i|we)(?:['’]ll| will| can)? (?:send|provide|give|share|supply|write|prepare)\b[^.!?\n,]*/i],
  ['content', 'c', /\b(?:you|the developer)\s+(?:will|should|can|need to)\b[^.!?\n,]*/i],
  ['time', 'c', new RegExp('\\b(?:(?:by|before|until|on|deadline(?:\\s+is)?|launch(?:\\s+(?:date\\s+)?is|\\s+by)?)\\s+)?(?:the\\s+)?(?:next\\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|end of (?:the )?(?:day|week|month|year)|\\d{1,2}(?:st|nd|rd|th)?\\s+(?:of\\s+)?' + MONTHS + '(?:\\s+\\d{4})?|' + MONTHS + '\\s+\\d{1,2}(?:st|nd|rd|th)?)\\b', 'i')],
  ['time', 'c', /\b(?:within|in)\s+(?:\d+|a|one|two|three|four|five|six|seven|ten)\s+(?:hours?|days?|weeks?|months?)\b/i],
  ['time', 'c', /\b\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}\b/],
  ['time', 'u', /\b(asap|as soon as possible|quick(?:ly)?|fast|urgent(?:ly)?|soon|immediately|right away|rush)\b/i],
  ['budget', 'c', /(?:₹|\$|€|£|rs\.?|inr|usd)\s?\d[\d,]*(?:\.\d+)?\s?(?:k|lakhs?|lacs?)?/i],
  ['budget', 'c', /\b\d[\d,]*\s?(?:rupees|dollars|usd|inr|lakhs?)\b/i],
  ['budget', 'u', /\b(cheap|affordable|low[- ]cost|low budget|budget[- ]friendly|reasonable|tight budget)\b/i],
  ['tech', 'c', /\b(wordpress|shopify|wix|webflow|squarespace|react|next\.?js|vue|angular|laravel|django|flask|php|flutter|android|ios|responsive|mobile[- ]friendly|hosting|domain)\b/i],
  ['tech', 'u', /\b(secure|scalable|robust|reliable|optimi[sz]ed)\b/i],
  ['design', 'c', /\b(red|blue|green|yellow|orange|purple|pink|black|white|grey|gray|brown|gold|teal|navy|cream)\b/i],
  ['design', 'c', /https?:\/\/\S+|\b[\w-]+\.(?:com|in|io|org|net)\b/i],
  ['design', 'u', /\b(modern|simple|clean|minimal(?:ist)?|sleek|beautiful|nice|attractive|professional|elegant|stylish|trendy|eye-catching|creative|premium|user-friendly|intuitive|unique|cool)\b/i],
  ['aud', 'c', /\b(?:for|target(?:ing)?)\s+(?:our\s+|my\s+)?(?:customers|clients|students|teachers|parents|kids|patients|users|visitors|employees|members|businesses|shoppers)\b/i],
  ['done', 'c', /\b(?:done when|approved by|sign[- ]?off|should be able to|must be able to|(?:users|customers|visitors|patients) can)\b[^.!?\n]*/i],
  ['rev', 'c', new RegExp('\\b' + NUMS + '\\s+(?:rounds? of\\s+)?(?:revisions?|changes|edits)\\b|\\b(?:maintenance|support)\\b[^.!?\\n]*', 'i')],
];

export const QU = {
  pages: 'How many pages, and which ones?',
  features: 'Please list exactly what you mean.',
  time: 'What exact date must it be live?',
  budget: 'What is your budget range?',
  tech: 'What does that mean for this project, and how will we check it?',
  design: 'Can you share 2 or 3 sites whose look you like?',
};

export const QM = {
  type: 'What exactly should I build (website, app, online store)?',
  pages: 'Which pages do you need?',
  features: 'What should it do (for example forms, payments, login)?',
  content: 'Who will provide the text, images and logo?',
  time: 'What is the deadline or launch date?',
  budget: 'What is your budget?',
  tech: 'Do you have a platform, hosting or domain in mind?',
  design: 'Do you have a logo, brand colours or example sites?',
  aud: 'Who is it for?',
  done: 'What must work for you to approve it?',
  rev: 'How many rounds of revisions do you want, and do you need support after launch?',
};
