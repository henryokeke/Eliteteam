import type {
  EventItem,
  ImpactMetric,
  Initiative,
  LearningResource,
  NewsArticle,
  Project,
  SiteContentAbout,
  SiteContentContact,
  SiteContentHome,
  TeamMember,
} from './types';

export const ASSETS = {
  hero: '/assets/aistudio/WhatsApp_Image_2026-12-20_at_4.53.01_PM__2__8ad05f38.jpeg',
  aiResearch: '/assets/aistudio/WhatsApp_Image_2026-12-20_at_4.53.01_PM__3__8a78abc3.jpeg',
  cybersecurity: '/assets/aistudio/WhatsApp_Image_2026-12-20_at_4.53.01_PM__1__e4a1e4db.jpeg',
  digitalInclusion: '/assets/aistudio/WhatsApp_Image_2026-12-20_at_4.53.01_PM_eb5ffc90.jpeg',
  summit: '/assets/aistudio/WhatsApp_Image_2026-12-20_at_4.53.00_PM__1__c5c8b385.jpeg',
  collab: '/assets/aistudio/WhatsApp_Image_2026-12-20_at_4.53.00_PM_c44b8173.jpeg',
  assemblyWide: '/assets/aistudio/IMG_20260206_130516_362_a4e21a99.jpg',
  studentLaptop: '/assets/aistudio/IMG_20260206_125234_258_43a86073.jpg',
  hallPanorama: '/assets/aistudio/IMG_20260206_122835_757_ec79fdc0.jpg',
  librarySession: '/assets/aistudio/IMG_20260206_122257_499_9e81edf4.jpg',
  classroomListening: '/assets/aistudio/IMG_20260206_122518_809_68fb8c1e.jpg',
  aboutGroup: '/assets/aistudio/eli2_d3c2b4ac.jpg',
  outreachHallCrowd: '/assets/aistudio/IMG_20260703_131756_256_19e2a105.jpg',
  outreachDemoSide: '/assets/aistudio/IMG_20260703_134254_805_4b0308f3.jpg',
  outreachTeamSelfie: '/assets/aistudio/IMG_20260703_135308_332_126af5f5.jpg',
  sdg8Workshop1: '/assets/aistudio/IMG_20260130_100343_043_b434a109.jpg',
  sdg8Workshop2: '/assets/aistudio/IMG_20260130_100318_403_18dcbfa5.jpg',
  sdg8Workshop3: '/assets/aistudio/IMG_20260130_100339_769_f60b8d30.jpg',
  sdg8Workshop4: '/assets/aistudio/IMG_20260130_100316_263_9d9cf728.jpg',
  christmasCard: '/assets/aistudio/Christmas_2___Snowy_Bright_2x_9ca24dcc.png',
} as const;

export const OUTREACH_GALLERY = [
  {
    src: ASSETS.hero,
    caption: 'Hands-on computer literacy coaching with secondary school students',
  },
  {
    src: ASSETS.studentLaptop,
    caption: 'Mentor guiding a student directly on a laptop during class demonstration',
  },
  {
    src: ASSETS.assemblyWide,
    caption: 'Presenting laptop fundamentals to a full hall of secondary school students',
  },
  {
    src: ASSETS.digitalInclusion,
    caption: 'Introducing file management and core desktop fundamentals in class',
  },
  {
    src: ASSETS.hallPanorama,
    caption: 'Wide turnout of students attending Elite Team rural digital literacy outreach',
  },
  {
    src: ASSETS.aiResearch,
    caption: 'Students gathering around a laptop for interactive demonstrations',
  },
  {
    src: ASSETS.librarySession,
    caption: 'Interactive awareness talk inside the partner school library hall',
  },
  {
    src: ASSETS.cybersecurity,
    caption: 'One-on-one guidance during rural school outreach sessions',
  },
  {
    src: ASSETS.classroomListening,
    caption: 'Students listening attentively during a technology awareness session',
  },
  {
    src: ASSETS.collab,
    caption: 'Elite Team leaders reviewing plans and coordinating volunteers',
  },
  {
    src: ASSETS.outreachDemoSide,
    caption: 'Explaining core laptop concepts to attentive rural secondary school students',
  },
  {
    src: ASSETS.outreachHallCrowd,
    caption: 'Addressing a packed hall of students during digital literacy outreach',
  },
  {
    src: ASSETS.outreachTeamSelfie,
    caption: 'Elite Team volunteers celebrating a high-turnout school outreach session',
  },
  {
    src: ASSETS.sdg8Workshop1,
    caption: 'Hands-on digital skills workshop building career readiness on laptops',
  },
  {
    src: ASSETS.sdg8Workshop2,
    caption: 'Participants practicing productivity and technical workflows together',
  },
  {
    src: ASSETS.summit,
    caption: 'Internal planning meeting preparing upcoming community outreach',
  },
] as const;

export const DEFAULT_HOME: SiteContentHome = {
  id: 'home',
  headline: 'Innovating Today. Transforming Tomorrow.',
  subheadline: 'One vision. Ten founding leaders. One Elite Team — Elite Team! We’re Rising.',
  intro:
    'Elite Team is a community of tech innovators and students committed to volunteer-driven work that advances digital literacy, technology awareness, solution development, and public research, for the good of the communities we serve.',
  missionTitle: 'Our Mission',
  missionText:
    'Our mission is simple: bring computer literacy to secondary school students in rural communities.',
  visionTitle: 'Our Vision',
  visionText:
    'Elite Team is a community of tech innovators and students committed to volunteer-driven work that advances digital literacy, technology awareness, solution development, and public research, for the good of the communities we serve.',
  heroImageUrl: ASSETS.hero,
  coreValues: [
    'Technical Rigor — Grounding every project in verifiable research and engineering discipline.',
    'Rural Digital Access — Bringing computer literacy to secondary school students in underserved communities.',
    'Volunteer-Driven Service — Showing up consistently for the good of the communities we serve.',
    'Collaborative Leadership — Sharing credit, mentorship, and responsibility across ten founding leaders and growing chapters.',
  ],
  focusAreas: [
    'Technology and Innovation',
    'Research and Development',
    'Artificial Intelligence and Emerging Technologies',
    'Digital Inclusion and Literacy',
    'Youth Development and Leadership',
    'Cybersecurity and Digital Safety',
    'Community Development and Social Impact',
  ],
  partners: [
    'Secondary School Outreach Hosts',
    'University & Student Tech Clubs',
    'Community Education Advocates',
    'Open to New Collaborations',
  ],
  christmasBannerEnabled: true,
  published: true,
};

export const DEFAULT_ABOUT: SiteContentAbout = {
  id: 'about',
  title: 'One Vision. Ten Founding Leaders. One Elite Team.',
  subtitle:
    'A volunteer-driven community of tech innovators and students advancing digital literacy, technology awareness, solution development, and public research.',
  overview:
    'Our mission is simple: bring computer literacy to secondary school students in rural communities. Alongside our grassroots school outreach, Elite Team organizes collaborative research, solution development, and youth leadership tracks.',
  story:
    'Led by Founder/President Linus Blessing Chinenyenwa (Asher) and nine founding leaders spanning executive coordination, managerial operations, research, and media, Elite Team exists to close the digital literacy gap while preparing young innovators to solve real-world problems.',
  imageUrl: ASSETS.aboutGroup,
  principles: [
    'Bring practical computer literacy to rural secondary school students',
    'Advance volunteer-driven technology awareness and mentorship',
    'Ground solutions in rigorous public research and digital safety',
    'Build accountable, transparent youth leadership',
  ],
  published: true,
};

export const DEFAULT_CONTACT: SiteContentContact = {
  id: 'contact',
  email: 'eliteteamah@gmail.com',
  phone: 'Add phone number in Admin CMS',
  location: 'Global & Rural Outreach Communities · Update in Admin CMS',
  officeHours: 'Monday – Friday, 09:00 – 17:00 UTC',
  socialGithub: '',
  socialLinkedin: '',
  socialTwitter: '',
  socialYoutube: '',
  published: true,
};

export const FOUNDER_PORTRAITS: Record<string, string> = {
  'linus blessing chinenyenwa (asher)': '/assets/aistudio/Orbit_02___President_6ca7b018.png',
  'okeke ifeanyi henry': '/assets/aistudio/Orbit_03___Okeke_Ifeanyi_Henry_e764cee3.png',
  'uba esther': '/assets/aistudio/Orbit_04___Uba_Esther__1__74035097.png',
  'okoye onyinye': '/assets/aistudio/Orbit_05___Okoye_Onyinye_0a1d1119.png',
  'uchechukwu abaekwue': '/assets/aistudio/Orbit_06___Uchechukwu_Abaekwue_84e631d1.png',
  'chioma ughagwu': '/assets/aistudio/Orbit_07___Chioma_Ughagwu_389ee80b.png',
  'ezeokeke chukwubuikem': '/assets/aistudio/Orbit_08___Ezeokeke_Chukwubuikem_9bbf85a8.png',
  'ndubueze anastacia': '/assets/aistudio/Orbit_09___Ndubueze_Anastacia_9a68ed91.png',
  'ikechukwu chisom victor': '/assets/aistudio/Orbit_10___Ikechukwu_Chisom_Victor_ad71b31d.png',
  'godson chukwuebuka': '/assets/aistudio/Orbit_11___Godson_Chukwuebuka_22fd76b5.png',
};

export function getDefaultTeamPhoto(name: string): string {
  return FOUNDER_PORTRAITS[name.trim().toLowerCase()] || '';
}

export const FOUNDER_CONTACT_DEFAULTS: Record<
  string,
  { email?: string; phone?: string; linkedinUrl?: string; facebookUrl?: string; instagramUrl?: string }
> = {
  'linus blessing chinenyenwa (asher)': {
    email: 'asherhope514@gmail.com',
    phone: '08148683514',
    linkedinUrl:
      'https://www.linkedin.com/in/blessing-chinenyenwa-linus-b34aa9326?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  },
  'okeke ifeanyi henry': {
    email: 'ifeanyihenryokeke71@gmail.com',
    phone: '07071629546',
    linkedinUrl: 'https://www.linkedin.com/in/ifeanyi-o-486184200/',
  },
  'uba esther': {
    email: 'ubaesther2020@gmail.com',
    phone: '08068216608',
    linkedinUrl: 'https://www.linkedin.com/in/esther-uba-700181258?trk=contact-info',
  },
  'okoye onyinye': {
    email: 'okoyeonyinye1200@gmail.com',
    phone: '09166270967',
    linkedinUrl:
      'https://www.linkedin.com/in/onyinye-okoye-902826317?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  },
  'uchechukwu abaekwue': {
    email: 'Abaekwuee@gmail.com',
    phone: '07064292557',
    linkedinUrl: 'https://www.linkedin.com/in/uchechukwu-abaekwue-a715bb211',
  },
  'chioma ughagwu': {
    email: 'chiomaughagwu8@gmail.com',
    phone: '07043752855',
    linkedinUrl:
      'https://www.linkedin.com/in/chioma-ughagwu-048a5a370?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  },
  'ezeokeke chukwubuikem': {
    email: 'cezeokeke264@gmail.com',
    phone: '07046653144',
    linkedinUrl:
      'https://www.linkedin.com/in/chukwubuikem-ezeokeke-644b34379?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  },
  'ndubueze anastacia': {
    email: 'ndubuezechidiogo@gmail.com',
    phone: '08033185512',
    instagramUrl: 'https://www.instagram.com/mary_joan1816?fqnt=NGd6a2tpc2IyaGMy',
  },
  'ikechukwu chisom victor': {
    email: 'chisomvictorcv@gmail.com',
    phone: '08148682651',
    facebookUrl: 'https://www.facebook.com/share/1HbQUrFwDC/',
  },
  'godson chukwuebuka': {
    email: 'godsonprinceekwensi@gmail.com',
    phone: '08100007296',
    linkedinUrl:
      'https://www.linkedin.com/in/godson-prince-ekwensi-35498541a?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  },
};

export function getDefaultTeamContact(name: string) {
  return FOUNDER_CONTACT_DEFAULTS[name.trim().toLowerCase()] || {};
}

export const SEED_TEAM: Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>[] = [
  {
    name: 'Linus Blessing Chinenyenwa (Asher)',
    role: 'Founder / President',
    responsibilities: 'Overall vision, leadership governance, strategic partnerships, and outreach direction.',
    bio: 'Founder and President of Elite Team. Edit biography or upload a custom photo anytime in the Admin Team Management panel.',
    photoUrl: FOUNDER_PORTRAITS['linus blessing chinenyenwa (asher)'],
    email: 'asherhope514@gmail.com',
    phone: '08148683514',
    linkedinUrl:
      'https://www.linkedin.com/in/blessing-chinenyenwa-linus-b34aa9326?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    facebookUrl: '',
    instagramUrl: '',
    githubUrl: '',
    twitterUrl: '',
    order: 1,
    published: true,
  },
  {
    name: 'Okeke Ifeanyi Henry',
    role: 'Vice President',
    responsibilities: 'Executive leadership support, operational coordination, and strategic execution.',
    bio: 'Vice President of Elite Team. Edit biography or upload a custom photo anytime in the Admin Team Management panel.',
    photoUrl: FOUNDER_PORTRAITS['okeke ifeanyi henry'],
    email: 'ifeanyihenryokeke71@gmail.com',
    phone: '07071629546',
    linkedinUrl: 'https://www.linkedin.com/in/ifeanyi-o-486184200/',
    facebookUrl: '',
    instagramUrl: '',
    githubUrl: '',
    twitterUrl: '',
    order: 2,
    published: true,
  },
  {
    name: 'Uba Esther',
    role: 'Secretary',
    responsibilities: 'Official documentation, governance records, meeting minutes, and internal communications.',
    bio: 'Secretary of Elite Team. Edit biography or upload a custom photo anytime in the Admin Team Management panel.',
    photoUrl: FOUNDER_PORTRAITS['uba esther'],
    email: 'ubaesther2020@gmail.com',
    phone: '08068216608',
    linkedinUrl: 'https://www.linkedin.com/in/esther-uba-700181258?trk=contact-info',
    facebookUrl: '',
    instagramUrl: '',
    githubUrl: '',
    twitterUrl: '',
    order: 3,
    published: true,
  },
  {
    name: 'Okoye Onyinye',
    role: 'Assisting Secretary',
    responsibilities: 'Secretarial support, correspondence tracking, and administrative continuity.',
    bio: 'Assisting Secretary of Elite Team. Edit biography or upload a custom photo anytime in the Admin Team Management panel.',
    photoUrl: FOUNDER_PORTRAITS['okoye onyinye'],
    email: 'okoyeonyinye1200@gmail.com',
    phone: '09166270967',
    linkedinUrl:
      'https://www.linkedin.com/in/onyinye-okoye-902826317?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    facebookUrl: '',
    instagramUrl: '',
    githubUrl: '',
    twitterUrl: '',
    order: 4,
    published: true,
  },
  {
    name: 'Uchechukwu Abaekwue',
    role: 'Managerial Team Lead',
    responsibilities: 'Coordinating team operations, program delivery timelines, and volunteer logistics.',
    bio: 'Managerial Team Lead at Elite Team. Edit biography or upload a custom photo anytime in the Admin Team Management panel.',
    photoUrl: FOUNDER_PORTRAITS['uchechukwu abaekwue'],
    email: 'Abaekwuee@gmail.com',
    phone: '07064292557',
    linkedinUrl: 'https://www.linkedin.com/in/uchechukwu-abaekwue-a715bb211',
    facebookUrl: '',
    instagramUrl: '',
    githubUrl: '',
    twitterUrl: '',
    order: 5,
    published: true,
  },
  {
    name: 'Chioma Ughagwu',
    role: 'Assistant Managerial Team Lead',
    responsibilities: 'Supporting managerial planning, team alignment, and outreach execution.',
    bio: 'Assistant Managerial Team Lead at Elite Team. Edit biography or upload a custom photo anytime in the Admin Team Management panel.',
    photoUrl: FOUNDER_PORTRAITS['chioma ughagwu'],
    email: 'chiomaughagwu8@gmail.com',
    phone: '07043752855',
    linkedinUrl:
      'https://www.linkedin.com/in/chioma-ughagwu-048a5a370?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    facebookUrl: '',
    instagramUrl: '',
    githubUrl: '',
    twitterUrl: '',
    order: 6,
    published: true,
  },
  {
    name: 'Ezeokeke Chukwubuikem',
    role: 'Managerial Team',
    responsibilities: 'Program coordination, community scheduling, and operational support.',
    bio: 'Member of the Elite Team Managerial Team. Edit biography or upload a custom photo anytime in the Admin Team Management panel.',
    photoUrl: FOUNDER_PORTRAITS['ezeokeke chukwubuikem'],
    email: 'cezeokeke264@gmail.com',
    phone: '07046653144',
    linkedinUrl:
      'https://www.linkedin.com/in/chukwubuikem-ezeokeke-644b34379?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    facebookUrl: '',
    instagramUrl: '',
    githubUrl: '',
    twitterUrl: '',
    order: 7,
    published: true,
  },
  {
    name: 'Ndubueze Anastacia',
    role: 'Managerial Team',
    responsibilities: 'Volunteer coordination, operational planning, and outreach logistics.',
    bio: 'Member of the Elite Team Managerial Team. Edit biography or upload a custom photo anytime in the Admin Team Management panel.',
    photoUrl: FOUNDER_PORTRAITS['ndubueze anastacia'],
    email: 'ndubuezechidiogo@gmail.com',
    phone: '08033185512',
    linkedinUrl: '',
    facebookUrl: '',
    instagramUrl: 'https://www.instagram.com/mary_joan1816?fqnt=NGd6a2tpc2IyaGMy',
    githubUrl: '',
    twitterUrl: '',
    order: 8,
    published: true,
  },
  {
    name: 'Ikechukwu Chisom Victor',
    role: 'Senior Research Assistant',
    responsibilities: 'Public research support, technical analysis, and documentation of community findings.',
    bio: 'Senior Research Assistant at Elite Team. Edit biography or upload a custom photo anytime in the Admin Team Management panel.',
    photoUrl: FOUNDER_PORTRAITS['ikechukwu chisom victor'],
    email: 'chisomvictorcv@gmail.com',
    phone: '08148682651',
    linkedinUrl: '',
    facebookUrl: 'https://www.facebook.com/share/1HbQUrFwDC/',
    instagramUrl: '',
    githubUrl: '',
    twitterUrl: '',
    order: 9,
    published: true,
  },
  {
    name: 'Godson Chukwuebuka',
    role: 'Media Team',
    responsibilities: 'Visual documentation, outreach photography, media production, and digital storytelling.',
    bio: 'Media Team contributor at Elite Team. Edit biography or upload a custom photo anytime in the Admin Team Management panel.',
    photoUrl: FOUNDER_PORTRAITS['godson chukwuebuka'],
    email: 'godsonprinceekwensi@gmail.com',
    phone: '08100007296',
    linkedinUrl:
      'https://www.linkedin.com/in/godson-prince-ekwensi-35498541a?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    facebookUrl: '',
    instagramUrl: '',
    githubUrl: '',
    twitterUrl: '',
    order: 10,
    published: true,
  },
];

export const SEED_PROJECTS: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>[] = [
  {
    title: 'Rural School Computer Literacy Outreach',
    summary:
      'Flagship volunteer-driven initiative introducing foundational computer literacy to secondary school students in rural communities.',
    description:
      'Upload outreach photographs and videos directly from the Admin Media Library and update schools reached, curriculum notes, and milestones as each session concludes.',
    category: 'Digital Inclusion',
    status: 'in_progress',
    progress: 55,
    imageUrl: ASSETS.studentLaptop,
    videoUrl: '',
    repoUrl: '',
    featured: true,
    published: true,
  },
  {
    title: 'Applied AI & Public Research Track (Sample)',
    summary:
      'Collaborative student research track exploring responsible artificial intelligence and community-focused technology solutions.',
    description:
      'Customize this project card inside the Admin Projects module with published briefs, datasets, and demo videos.',
    category: 'Artificial Intelligence',
    status: 'in_progress',
    progress: 40,
    imageUrl: ASSETS.aiResearch,
    videoUrl: '',
    repoUrl: '',
    featured: true,
    published: true,
  },
  {
    title: 'Digital Safety & Cybersecurity Awareness (Sample)',
    summary:
      'Practical security literacy workshops helping young people navigate online spaces safely and responsibly.',
    description:
      'Update progress percentage, workshop outcomes, and media assets directly from the protected founder dashboard.',
    category: 'Cybersecurity',
    status: 'planning',
    progress: 25,
    imageUrl: ASSETS.cybersecurity,
    videoUrl: '',
    repoUrl: '',
    featured: true,
    published: true,
  },
];

export const SEED_INITIATIVES: Omit<
  Initiative,
  'id' | 'createdAt' | 'updatedAt' | 'updatedBy'
>[] = [
  {
    title: 'Rural Secondary School Computer Literacy',
    summary:
      'Hands-on volunteer outreach equipping students in rural secondary schools with core computing and digital skills.',
    description:
      'Core mission program of Elite Team. Founders can publish outreach photo galleries, school schedules, and volunteer briefs through the CMS.',
    focusArea: 'Digital Inclusion and Literacy',
    status: 'active',
    imageUrl: ASSETS.digitalInclusion,
    order: 1,
    published: true,
  },
  {
    title: 'Public Research & Solution Development Track',
    summary:
      'Student-led research groups investigating practical technology solutions for local community challenges.',
    description:
      'Update cohorts, research themes, and published reports directly from the founder dashboard.',
    focusArea: 'Research and Development',
    status: 'active',
    imageUrl: ASSETS.librarySession,
    order: 2,
    published: true,
  },
  {
    title: 'Youth Technology Awareness & Digital Safety',
    summary:
      'Educational sessions introducing safe digital habits, cybersecurity basics, and emerging career pathways.',
    description:
      'Upload outreach posters and post-session documentation using the Events and Media Library modules.',
    focusArea: 'Cybersecurity and Digital Safety',
    status: 'upcoming',
    imageUrl: ASSETS.classroomListening,
    order: 3,
    published: true,
  },
];

export const CHRISTMAS_GREETING = {
  id: 'seasonal-merry-christmas-2026',
  title: 'Merry Christmas from Elite Team!',
  label: 'Season’s Greetings · December 2026',
  imageUrl: ASSETS.christmasCard,
  publishedDate: '2026-12-24',
  category: 'Season’s Greetings',
  authorName: 'Elite Team Leadership',
  excerpt:
    'Wishing our founders, members, volunteers, partners, supporters and the wider community a joyful and memorable Christmas and a prosperous New Year.',
  paragraphs: [
    'As we celebrate this beautiful season of love, hope, kindness and giving, the entire Elite Team family wishes our founders, members, volunteers, partners, supporters and the wider community a joyful and memorable Christmas.',
    'This season reminds us of the power of unity, collaboration and the positive impact we can create when we come together with a shared purpose.',
    'Throughout our journey, we have remained committed to empowering young people, promoting technology and innovation, encouraging research, and using our collective abilities to create meaningful solutions to real-world challenges.',
    'We are grateful to everyone who has contributed to our journey, supported our initiatives, shared our vision and believed in what we are building.',
    'As we look ahead, may this season inspire us to dream bigger, innovate boldly, serve humanity and continue making a difference in our communities.',
  ],
  blessing:
    'May your Christmas be filled with peace, happiness, love and countless reasons to smile.',
  signoff: 'From all of us at ELITE TEAM, Merry Christmas and a prosperous New Year!',
  tagline: 'Innovating Today. Transforming Tomorrow.',
  hashtags: [
    '#MerryChristmas',
    '#EliteTeam',
    '#Innovation',
    '#TechnologyForGood',
    '#YouthEmpowerment',
  ],
} as const;

export const CHRISTMAS_NEWS_ITEM: NewsArticle = {
  id: CHRISTMAS_GREETING.id,
  title: CHRISTMAS_GREETING.title,
  excerpt: CHRISTMAS_GREETING.excerpt,
  content: [
    ...CHRISTMAS_GREETING.paragraphs,
    CHRISTMAS_GREETING.blessing,
    CHRISTMAS_GREETING.signoff,
    CHRISTMAS_GREETING.tagline,
    CHRISTMAS_GREETING.hashtags.join(' '),
  ].join('\n\n'),
  category: CHRISTMAS_GREETING.category,
  imageUrl: CHRISTMAS_GREETING.imageUrl,
  authorName: CHRISTMAS_GREETING.authorName,
  publishedDate: CHRISTMAS_GREETING.publishedDate,
  status: 'published',
  published: true,
};

export const SEED_NEWS: Omit<NewsArticle, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>[] = [
  {
    title: CHRISTMAS_NEWS_ITEM.title,
    excerpt: CHRISTMAS_NEWS_ITEM.excerpt,
    content: CHRISTMAS_NEWS_ITEM.content,
    category: CHRISTMAS_NEWS_ITEM.category,
    imageUrl: CHRISTMAS_NEWS_ITEM.imageUrl,
    authorName: CHRISTMAS_NEWS_ITEM.authorName,
    publishedDate: CHRISTMAS_NEWS_ITEM.publishedDate,
    status: 'published',
    published: true,
  },
  {
    title: 'Elite Team! We’re Rising — Meet Our Ten Founding Leaders',
    excerpt:
      'Introducing the founding leadership team advancing computer literacy, technology awareness, solution development, and public research.',
    content:
      'Elite Team is led by ten founding leaders united by one vision: building a volunteer-driven community of tech innovators and students serving communities through digital literacy and responsible innovation. Upload official outreach updates and press notes directly in the Admin News module.',
    category: 'Announcement',
    imageUrl: ASSETS.collab,
    authorName: 'Elite Team Editorial',
    publishedDate: '2026-12-20',
    status: 'published',
    published: true,
  },
  {
    title: 'Bringing Computer Literacy to Rural Secondary Schools',
    excerpt:
      'Update this post with verified stories, student reflections, and photographs from Elite Team outreach visits.',
    content:
      'Use the founder dashboard to attach outreach photographs from the Media Library, record verified outcomes, and publish official reports.',
    category: 'Outreach',
    imageUrl: ASSETS.hallPanorama,
    authorName: 'Elite Team Media Team',
    publishedDate: '2026-12-10',
    status: 'published',
    published: true,
  },
];

export const SEED_EVENTS: Omit<EventItem, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>[] = [
  {
    title: 'Rural School Computer Literacy Outreach',
    summary:
      'Hands-on laptop fundamentals and digital safety coaching brought directly to partner secondary school students.',
    description:
      'Elite Team volunteers guide secondary school students through core computer literacy skills — from navigating a laptop and typing to file organization and safe internet habits. RSVP below to reserve a volunteer or observer spot.',
    eventDate: '2027-02-15',
    eventTime: '09:00 – 14:00 WAT',
    venue: 'Partner Secondary School (Final venue announced via email)',
    posterUrl: ASSETS.assemblyWide,
    reportText: '',
    status: 'upcoming',
    published: true,
  },
  {
    title: 'Elite Team Innovation & Research Forum',
    summary:
      'An interactive gathering bringing together student innovators, mentors, and educators to explore practical tech solutions.',
    description:
      'Join our leadership and research teams for project demos, discussions on AI and digital inclusion, and practical pathways for young people entering technology. RSVP below to receive joining details.',
    eventDate: '2027-04-22',
    eventTime: '10:00 – 16:00 WAT',
    venue: 'Hybrid Session (Venue & meeting link shared with RSVPs)',
    posterUrl: ASSETS.summit,
    reportText: '',
    status: 'upcoming',
    published: true,
  },
];

export const SEED_IMPACT: Omit<ImpactMetric, 'id' | 'updatedAt' | 'updatedBy'>[] = [
  {
    label: 'Students Trained',
    value: '200+',
    unit: 'students',
    context: 'Over 200 secondary school students trained across 2 schools in Uli, Anambra State.',
    period: 'Verified Outreach',
    order: 1,
    published: true,
  },
  {
    label: 'Schools Visited',
    value: '02',
    unit: 'schools in Uli',
    context:
      "City Comprehensive Secondary School and God's Glory Comprehensive Secondary School in Uli, Anambra State.",
    period: 'Anambra State',
    order: 2,
    published: true,
  },
  {
    label: 'Founding Leaders',
    value: '10',
    unit: 'leaders',
    context: 'One vision. Ten founding leaders driving executive, managerial, research, and media work.',
    period: 'Founding Cohort',
    order: 3,
    published: true,
  },
  {
    label: 'Active Focus Areas',
    value: '07',
    unit: 'core pillars',
    context: 'Covering technology, research, AI, digital inclusion, youth leadership, cybersecurity, and social impact.',
    period: 'Current Charter',
    order: 4,
    published: true,
  },
];

export interface SchoolVisitRecord {
  id: string;
  name: string;
  location: string;
  schedule?: string;
  status: 'verified' | 'pending_details';
  summary: string;
  imageUrl?: string;
}

export const SCHOOL_OUTREACH_VISITS: SchoolVisitRecord[] = [
  {
    id: 'city-comprehensive-uli',
    name: 'City Comprehensive Secondary School',
    location: 'Uli, Anambra State',
    schedule: 'Visit days: Fridays',
    status: 'verified',
    summary:
      'Regular Friday computer literacy outreach sessions introducing secondary school students to laptop fundamentals, practical digital skills, and safe technology use.',
    imageUrl: ASSETS.assemblyWide,
  },
  {
    id: 'gods-glory-comprehensive-uli',
    name: "God's Glory Comprehensive Secondary School",
    location: 'Uli, Anambra State',
    status: 'verified',
    summary:
      'Partner secondary school outreach in Uli equipping students with practical computer literacy foundations and guided exposure to digital tools.',
  },
];

export const AREAS_OF_INTEREST = [
  'Technology and Innovation',
  'Research and Development',
  'Artificial Intelligence and Emerging Technologies',
  'Digital Inclusion and Literacy',
  'Youth Development and Leadership',
  'Cybersecurity and Digital Safety',
  'Community Development and Social Impact',
] as const;

export const LEARNING_RESOURCES: LearningResource[] = [
  {
    id: 'laptop-basics',
    title: 'Getting Started With a Laptop',
    category: 'Computer Basics',
    level: 'Beginner',
    duration: '15 min read',
    summary:
      'A clear introduction to laptop hardware, turning a computer on and off safely, using the touchpad and mouse, and organizing files into folders.',
    objectives: [
      'Identify the main parts of a laptop (screen, keyboard, touchpad, ports, charger).',
      'Start up, lock, restart, and shut down a computer safely.',
      'Create, rename, and organize files inside folders without losing your work.',
    ],
    sections: [
      {
        heading: '1. Know Your Computer Parts',
        points: [
          'Power button: Press once to turn on. Do not hold it down unless the computer is frozen.',
          'Touchpad & mouse: Tap or left-click to select, double-click to open, right-click for extra options.',
          'USB & charging ports: Insert flash drives gently and always click "Eject" before unplugging.',
        ],
      },
      {
        heading: '2. Safe Startup & Shutdown',
        points: [
          'Save all open documents before turning off your computer.',
          'Use Start Menu → Power → Shut down instead of closing the lid or cutting power.',
          'Keep liquids and dust away from the keyboard, and rest the laptop on a flat hard surface.',
        ],
      },
      {
        heading: '3. Simple File Management',
        points: [
          'Create a main folder named "School Work" with subfolders for each subject.',
          'Use clear filenames like "Physics_Notes_Term1" instead of "New Document(2)".',
          'Remember Ctrl + S (save), Ctrl + C (copy), Ctrl + V (paste), and Ctrl + Z (undo).',
        ],
      },
    ],
    practiceTip:
      'Create a folder on the Desktop called "My First Folder", save a short note inside it, rename the file, and move it into a subfolder called "Practice".',
  },
  {
    id: 'keyboard-typing',
    title: 'Keyboarding & Typing Essentials',
    category: 'Computer Basics',
    level: 'Beginner',
    duration: '12 min read',
    summary:
      'Learn home-row finger placement, essential shortcut keys, and simple daily habits that build fast, confident, accurate typing.',
    objectives: [
      'Place your fingers properly on the home row (A-S-D-F and J-K-L-;).',
      'Use Shift, Caps Lock, Backspace, Enter, and Tab correctly.',
      'Master everyday keyboard shortcuts that save time on school assignments.',
    ],
    sections: [
      {
        heading: '1. Home-Row Posture',
        points: [
          'Feel for the tiny raised bumps on the F and J keys — your index fingers rest there.',
          'Keep wrists relaxed, back straight, and eyes on the screen rather than the keys.',
          'Accuracy always comes before speed; speed grows naturally with steady practice.',
        ],
      },
      {
        heading: '2. Must-Know Special Keys',
        points: [
          'Shift + letter types one capital letter or the top symbol on a key (like @, ?, !).',
          'Backspace erases to the left of the cursor; Delete erases to the right.',
          'Tab indents text cleanly or jumps to the next box in an online form.',
        ],
      },
      {
        heading: '3. Top Productivity Shortcuts',
        points: [
          'Ctrl + A selects everything; Ctrl + F finds a word on any page or document.',
          'Ctrl + B makes text bold; Ctrl + I italicizes; Ctrl + U underlines.',
          'Alt + Tab switches quickly between open apps or windows.',
        ],
      },
    ],
    practiceTip:
      'Spend 10 minutes typing a paragraph from a textbook without looking at the keyboard. Track how many typos you reduce over one week.',
  },
  {
    id: 'word-docs-essentials',
    title: 'Writing Assignments in Word & Docs',
    category: 'Productivity',
    level: 'Beginner',
    duration: '15 min read',
    summary:
      'Format clean school essays, letters, and project reports with clear headings, bullet lists, page numbers, and safe PDF exports.',
    objectives: [
      'Set clean margins, readable fonts, and balanced line spacing.',
      'Use headings, bullet lists, and tables to organize reports clearly.',
      'Export finished assignments as PDF files for reliable sharing and printing.',
    ],
    sections: [
      {
        heading: '1. Clean Document Layout',
        points: [
          'Pick one clean font (such as Arial, Calibri, or Georgia) at size 11 or 12 for body text.',
          'Use Heading styles for titles and sections so your report stays easy to read.',
          'Keep margins balanced and align paragraphs neatly (left-aligned is easiest to scan).',
        ],
      },
      {
        heading: '2. Visual Clarity With Lists & Tables',
        points: [
          'Use bullet points for collections of ideas and numbered lists for step-by-step instructions.',
          'Insert simple tables to compare data, schedules, or experiment results.',
          'Add page numbers in the Footer before printing multi-page assignments.',
        ],
      },
      {
        heading: '3. Saving & Exporting as PDF',
        points: [
          'Keep your editable .docx file so you can make changes later.',
          'Use File → Save As / Download → PDF when sending final work to teachers or employers.',
        ],
      },
    ],
    practiceTip:
      'Write a one-page summary of your favourite school subject with a bold title, three bullet points, a small 2-column table, and export it as a PDF.',
  },
  {
    id: 'spreadsheets-basics',
    title: 'Excel & Spreadsheets Made Simple',
    category: 'Productivity',
    level: 'Intermediate',
    duration: '18 min read',
    summary:
      'Understand rows, columns, cells, and beginner formulas like SUM and AVERAGE to track budgets, grades, and simple project data.',
    objectives: [
      'Navigate rows, columns, and cell references (such as A1, B3, C10).',
      'Enter labels and numbers cleanly without mixing text into numeric columns.',
      'Use SUM, AVERAGE, MIN, and MAX formulas to calculate results automatically.',
    ],
    sections: [
      {
        heading: '1. Rows, Columns & Cells',
        points: [
          'Columns are labeled with letters (A, B, C...); rows are labeled with numbers (1, 2, 3...).',
          'Put one clear heading per column in Row 1 (e.g., Item, Quantity, Price).',
          'Keep numbers pure (write 500 instead of "500 naira") so formulas can calculate them.',
        ],
      },
      {
        heading: '2. Four Formulas Every Student Should Know',
        points: [
          'Every formula starts with an equals sign (=).',
          '=SUM(B2:B10) adds every number from cell B2 through B10.',
          '=AVERAGE(B2:B10) finds the mean; =MAX(B2:B10) and =MIN(B2:B10) show highest and lowest values.',
        ],
      },
      {
        heading: '3. Making Data Easy to Read',
        points: [
          'Bold Row 1 headers and widen columns so no text is cut off or shown as ###.',
          'Turn a neat table into a simple bar chart to visualize trends for class presentations.',
        ],
      },
    ],
    practiceTip:
      'Create a 5-row weekly study tracker listing subjects and minutes studied each day, then use =SUM() to calculate your weekly total.',
  },
  {
    id: 'internet-online-safety',
    title: 'Internet Basics & Online Safety',
    category: 'Online Safety',
    level: 'Beginner',
    duration: '14 min read',
    summary:
      'Stay safe while researching, emailing, and chatting online — spot scams early, build strong passwords, and protect your personal details.',
    objectives: [
      'Recognize phishing messages, fake giveaways, and suspicious links.',
      'Create strong, unique passwords and keep accounts protected.',
      'Use search engines effectively and verify information before sharing it.',
    ],
    sections: [
      {
        heading: '1. Strong Passwords & Account Protection',
        points: [
          'Use a long passphrase (12+ characters) mixing unrelated words, numbers, and symbols.',
          'Never share your password, ATM PIN, or one-time verification code (OTP) with anyone.',
          'Always log out when using a shared school computer, library laptop, or cybercafé.',
        ],
      },
      {
        heading: '2. Spotting Online Scams',
        points: [
          'Be skeptical of urgent messages promising "free money", prizes, or threatened account bans.',
          'Check the sender email and link spelling carefully before clicking or downloading files.',
          'When in doubt, ask a trusted teacher, parent, or mentor before replying.',
        ],
      },
      {
        heading: '3. Smart Research Habits',
        points: [
          'Search with specific keywords instead of typing full sentences.',
          'Cross-check important facts across at least two reliable sources (schools, textbooks, reputable sites).',
          'Never copy and paste someone else’s work — read, understand, and write in your own words.',
        ],
      },
    ],
    practiceTip:
      'Review one password you use often and check whether it is long, unique, and free of your name, phone number, or birth year.',
  },
];

