// Every fact and link here comes from interactup.in (read 23 Dec 2026).
export const WA = 'https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0'
export const TEAM_WA = 'https://wa.me/918383848516'
export const LINKEDIN = 'https://www.linkedin.com/company/interactup/'
export const INSTAGRAM = 'https://www.instagram.com/interactup/'
const F = (id) => `https://forms.gle/${id}`

export const ROLES = {
  student: {
    label: 'Student', view: 'student',
    title: 'Your first crowd is a kind one.',
    sub: 'Weekly debates, fluency batches and mock interviews with people who were just as nervous. Free, in every stream.',
    cta: ['Practise on this stage', './arena.html'], alt: ['Join on WhatsApp', WA],
    lead: 'Start by speaking for thirty seconds. Leave with projects, referrals and people who know your voice.',
    rows: [
      ['Speak every week', 'Impromptu rounds, turncoat debates and weekly fluency batches that start short and build up.'],
      ['Work on something real', 'Join multi-city live projects: audits, market research and campus drives for companies.'],
      ['Get ready to be hired', 'CV reviews, mock interviews, internships and freelancing openings shared inside the community.'],
      ['Meet the wider world', 'InteractUp International runs monthly online meets with delegates from other countries.'],
    ],
  },
  college: {
    label: 'College', view: 'college',
    title: 'Bring the whole campus in.',
    sub: 'Each block of seats stands for a campus. There are more than 45 already, and yours can be next.',
    cta: ['Plan your chapter', './chapter.html'], alt: ['Talk to the team', TEAM_WA],
    lead: 'An official chapter gives your students a speaking stage, live projects and outside exposure, run with InteractUp’s national committees.',
    rows: [
      ['Campus competitions', 'Structured contests that build soft skills and leadership across every discipline.'],
      ['Projects and internships', 'Industry work and internship pathways fitted to your academic calendar.'],
      ['Immersion programmes', 'Flagship cohorts such as the New Delhi Edition, hosted for partner campuses.'],
      ['International delegation', 'Selected students join monthly meets with delegates from abroad.'],
    ],
  },
  company: {
    label: 'Company', view: 'company',
    title: 'Best seats for spotting talent.',
    sub: 'Student teams in 45+ cities who can audit, survey and launch for you, and who are used to speaking up.',
    cta: ['Write a project brief', './brief.html'], alt: ['Talk to the team', TEAM_WA],
    lead: 'Brief one team and get people on the ground in many cities at once. You also see how future hires work before you interview them.',
    rows: [
      ['Audits', 'Mystery, stock and fixed asset audits carried out by trained student observers.'],
      ['Research', 'Field surveys, retail checks and youth consumer insight across India.'],
      ['Campus activation', 'Product launches and awareness drives on partner campuses.'],
      ['Branded competitions', 'Case leagues and national contests built around your problem.'],
    ],
  },
  founder: {
    label: 'Founder', view: 'founder',
    title: 'Pitch here before it counts.',
    sub: 'Test the idea on a friendly crowd, find a co-founder, then walk on for real.',
    cta: ['Rehearse your pitch', './arena.html?mode=pitch'], alt: ['Find a co-founder', F('HYiU5XBBmQqhFTzx6')],
    lead: 'Builders from engineering, medicine, law, design and business test early products on each other every week.',
    rows: [
      ['Show a rough version', 'Launch a simple mock-up to the community and hear what people actually think.'],
      ['Find your other half', 'Share your idea and the skills you lack, and get matched with a compatible builder.'],
      ['Practise the pitch', 'Weekend showcases where outlines and decks are safe to share.'],
      ['Reach the money', 'Startup summits, funding expos and pitching competitions through the Start-Up Group.'],
    ],
  },
}

// closes: registration deadlines as listed on Unstop on 23 Dec 2026
export const SHOWS = [
  { title: 'The Great Debate', closes: '2026-12-24T00:00:00+05:30', text: 'Delimitation and the future of political representation. Assigned sides, crossfire and surprise motions.', url: 'https://unstop.com/competitions/the-great-debate-delimitation-and-the-future-of-political-representation-interactup-1839490' },
  { title: 'Nexus National Hackathon', closes: '2026-12-31T00:00:00+05:30', text: 'Three project rounds for designers and developers, with a ₹50,000 prize pool. This website is an entry.', url: 'https://unstop.com/hackathons/interactup-nexus-national-hackathon-interactup-1828645' },
  { title: 'Be a Co-Founder', closes: '2027-01-30T02:20:01+05:30', text: 'Build India’s next social experiences brand. Up to ₹1,00,000 in investment for the most promising venture, subject to evaluation.', url: 'https://unstop.com/competitions/be-a-co-founder-strangers-meet-and-event-hosting-interactup-1825465' },
  { title: 'Valuation Vanguard', closes: '2027-01-31T06:48:18+05:30', text: 'Free live mentorship in financial modelling, then a research report on a company you choose.', url: 'https://unstop.com/competitions/valuation-vanguard-2026-live-mentorship-financial-modelling-and-valuation-from-basics-to-advanced-interactu-1839496' },
]

// tags drive the matcher: want = goals served, who = roles, time = how much of a commitment
export const CIRCLES = [
  { name: 'Core Student Community', cat: 'Speak', text: 'Mock interviews, national speaking contests and peer learning across every stream.', url: WA, who: ['student'], want: ['speak', 'career'], time: ['light', 'weekly'] },
  { name: 'Fluency and Weekend Sessions', cat: 'Speak', text: 'Weekly fluency batches and impromptu debates. Small groups coached by Mrs. Shweta Shukla.', url: F('SZy3e6jAoV2F4b1NA'), who: ['student', 'pro', 'founder'], want: ['speak'], time: ['weekly'] },
  { name: 'Theatre Group', cat: 'Speak', text: 'Acting, storytelling and scriptwriting that build voice and presence.', url: F('PW6s6u4vn4RMKpxs8'), who: ['student', 'pro'], want: ['speak', 'friends'], time: ['weekly', 'deep'] },
  { name: 'Mind Nutrients', cat: 'Grow', text: 'Groups of six or seven study a hard topic, then teach it in ten minutes. By invitation.', url: F('HPDf9FKAobU9k91t7'), who: ['student', 'pro', 'founder'], want: ['career', 'build'], time: ['weekly', 'deep'] },
  { name: 'InteractUp Professionals', cat: 'Grow', text: 'City meetups and referrals for people already at work, across industries.', url: F('VrsZXdP883nYTSEh6'), who: ['pro', 'founder'], want: ['career', 'friends'], time: ['light'] },
  { name: 'LinkedIn Personal Branding', cat: 'Grow', text: 'Profile, reach and CV reviews. This one is paid, with lifetime access.', url: 'https://lnkd.in/dD9iUi76', who: ['student', 'pro', 'founder'], want: ['career'], time: ['light'] },
  { name: 'InspireTalk', cat: 'Grow', text: 'Industry leaders, VPs and founders on how they actually got things done.', url: WA, who: ['student', 'pro', 'founder'], want: ['career', 'build'], time: ['light'] },
  { name: 'Live Projects', cat: 'Build', text: 'Stock, mystery and fixed asset audits, market research and corporate work in many cities.', url: WA, who: ['student'], want: ['career', 'build'], time: ['deep'] },
  { name: 'Blueprint Syndicate', cat: 'Build', text: 'Design business models, prototype and test new ideas with other builders.', url: F('HYiU5XBBmQqhFTzx6'), who: ['student', 'pro', 'founder'], want: ['build'], time: ['weekly', 'deep'] },
  { name: 'Start-Up Group', cat: 'Build', text: 'Funding expos, pitch arenas and business exposure for early founders.', url: F('HYiU5XBBmQqhFTzx6'), who: ['founder', 'student'], want: ['build'], time: ['weekly', 'deep'] },
  { name: 'Connect Circle', cat: 'Belong', text: 'Circles of ten to twelve where strangers become friends and stress gets shared.', url: F('EJ5njy2RpcLyCZdo7'), who: ['student', 'pro', 'founder'], want: ['friends'], time: ['light', 'weekly'] },
  { name: 'InteractUp Social', cat: 'Belong', text: 'Education support and welfare drives in schools and local communities.', url: WA, who: ['student', 'pro'], want: ['friends'], time: ['light', 'deep'] },
  { name: 'InteractUp International', cat: 'Belong', text: 'Monthly online conferences with young delegates from other countries.', url: WA, who: ['student', 'pro', 'founder'], want: ['friends', 'speak'], time: ['light'] },
]

export const TALKS = [
  ['VP, Bain & Company', 'Case interviews and operations'],
  ['VP, Paytm', 'Scaling products and starting up early'],
  ['HR Lead, Volvo India', 'How recruiters read you'],
  ['Agam Agarwal, Tech Lead', 'Scaling operations'],
  ['Rajeev Tiwari', 'Leading teams and driving execution'],
  ['Darpan Vashishtha', 'Career blueprints and imposter syndrome'],
  ['Satya Mehta', 'From start-up to scale-up'],
]

export const FAQ = [
  ['Is it really free?', 'The community, weekend debates and international meets cost nothing. LinkedIn Personal Branding is a paid programme, and it is marked that way in the list above.'],
  ['I freeze on stage. Is this for me?', 'Yes. Small peer circles come first, then short live rounds: just-a-minute, debate, mock press, storytelling and theatre. You move up when you are ready.'],
  ['Can I join from outside India?', 'Yes. InteractUp International holds monthly online meets and open speaking groups across time zones.'],
  ['How do colleges and companies start?', 'Use the chapter planner or the brief builder on this site. Each one writes a clear message you can send to the team on WhatsApp.'],
]

export const TRACKS = {
  mystery: ['Mystery audit', 'store, branch and customer experience checks'],
  asset: ['Fixed asset audit', 'physical verification, tagging and location matching'],
  stock: ['Stock audit', 'warehouse and retail inventory counts'],
  research: ['Market and youth research', 'field surveys, retail checks and consumer insight'],
  campus: ['Campus activation', 'launches and awareness drives on campuses'],
  contest: ['Branded competition', 'a case league or contest built around your problem'],
}

export const TOPICS = {
  impromptu: ['A rule everyone should break once', 'The best advice I ignored', 'Why my city is underrated', 'What school should have taught us', 'A small habit that changed my week', 'The app I would delete for everyone', 'Failure makes better stories', 'Something my grandparents got right', 'If I ran my college for a day', 'The most useful thing in my bag'],
  turncoat: ['Attendance should be optional', 'AI makes students lazier', 'Group projects teach more than exams', 'Everyone should work before a master’s', 'Social media has made us better speakers', 'Cities are better than small towns', 'Internships must always be paid', 'Cricket gets too much attention'],
  pitch: ['My start-up idea', 'A café with no phones', 'A tutor for first-generation students', 'A better way to find flatmates', 'A second-hand shop for lab equipment'],
}
