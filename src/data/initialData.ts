import {
  CommunityKnowledgePost,
  CommunityMessage,
  CommunityPeer,
  CommunityWorkshop,
  LearningPlatformLink,
  LearningStatus,
  MarketplaceBooking,
  MarketplaceListing,
  PrerequisitePair,
  StudentProfile,
} from '../types/skillmesh';
import { CAREER_ROLES } from './careersDatabase';
import { ALL_DOMAINS, DOMAIN_STYLE_MAP, INITIAL_SKILL_NODES } from './skillsDatabase';

export { ALL_DOMAINS, CAREER_ROLES, DOMAIN_STYLE_MAP, INITIAL_SKILL_NODES };

export function derivePrerequisitesFromSkills(skills = INITIAL_SKILL_NODES): PrerequisitePair[] {
  const pairs: PrerequisitePair[] = [];
  const seen = new Set<string>();
  for (const skill of skills) {
    for (const prereqId of skill.prerequisiteSkillIds || []) {
      const key = `${prereqId}->${skill.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        pairs.push({ source: prereqId, target: skill.id });
      }
    }
  }
  return pairs;
}

export function deriveRelatedFromSkills(skills = INITIAL_SKILL_NODES): PrerequisitePair[] {
  const pairs: PrerequisitePair[] = [];
  const seen = new Set<string>();
  for (const skill of skills) {
    for (const relId of skill.relatedSkillIds || []) {
      const key = [skill.id, relId].sort().join('--');
      if (!seen.has(key)) {
        seen.add(key);
        pairs.push({ source: skill.id, target: relId });
      }
    }
  }
  return pairs;
}

export const INITIAL_PREREQUISITES: PrerequisitePair[] =
  derivePrerequisitesFromSkills(INITIAL_SKILL_NODES);

export const INITIAL_RELATED_PAIRS: PrerequisitePair[] =
  deriveRelatedFromSkills(INITIAL_SKILL_NODES);

export const DEFAULT_DEMO_STUDENT: StudentProfile = {
  id: 'student-aarav',
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@university.edu',
  password: 'demo1234',
  collegeName: 'National Institute of Technology',
  department: 'Computer Science & Engineering',
  academicYear: '3rd Year (B.Tech)',
  existingSkills: [
    { skillId: 'python', proficiency: 'Intermediate' },
    { skillId: 'sql', proficiency: 'Beginner' },
    { skillId: 'excel', proficiency: 'Advanced' },
  ],
  interests: ['Data Science', 'Artificial Intelligence'],
  projectsAndCertifications:
    'Built an Excel KPI Dashboard and Python CSV Analyzer; Completed SQL Basics Workshop.',
  targetDomain: 'Data Science',
  desiredRoleId: 'data-scientist',
  additionalCareerInterests: ['Data Analyst', 'AI Engineer'],
  membershipPlan: 'FREE',
};

export const VALIDATION_DATA_SCIENTIST_STUDENT: StudentProfile = {
  id: 'student-validation-ds',
  fullName: 'Meera Krishnan',
  email: 'meera.ds@university.edu',
  password: 'demo1234',
  collegeName: 'Anna University',
  department: 'Information Technology',
  academicYear: '3rd Year (B.Tech)',
  existingSkills: [
    { skillId: 'python', proficiency: 'Intermediate' },
    { skillId: 'sql', proficiency: 'Beginner' },
    { skillId: 'excel', proficiency: 'Advanced' },
  ],
  interests: ['Data Science', 'Artificial Intelligence'],
  projectsAndCertifications:
    'Excel Financial Workbook & SQL Query Lab; Preparing for Data Scientist role.',
  targetDomain: 'Data Science',
  desiredRoleId: 'data-scientist',
  additionalCareerInterests: ['Data Analyst', 'Business Intelligence Analyst'],
  membershipPlan: 'FREE',
};

export const INITIAL_PROGRESS_MAP: Record<string, LearningStatus> = {
  python: 'Completed',
  excel: 'Completed',
  sql: 'Currently Learning',
  statistics: 'Currently Learning',
};

export const INITIAL_MARKETPLACE_LISTINGS: MarketplaceListing[] = [
  {
    id: 'listing-priya-ml',
    providerId: 'mentor-priya',
    providerName: 'Priya Nair',
    providerCollege: 'M.S. Computer Science · AI Lab',
    providerBio:
      'Graduate researcher in Applied Machine Learning & NLP with 3 industry internships.',
    avatarUrl: '/src/assets/images/mentor_avatar_priya_1795508157656.jpg',
    skillId: 'machine-learning',
    skillName: 'Machine Learning',
    domain: 'Artificial Intelligence',
    title: 'Hands-On Scikit-learn & Feature Engineering Workshop',
    description:
      '1-on-1 live coding session covering cross-validation, avoiding data leakage, and building your first classification pipeline.',
    pricePerSession: 24,
    durationMinutes: 60,
    availability: ['Tue 6:00 PM', 'Thu 7:30 PM', 'Sat 11:00 AM'],
    rating: 4.9,
    reviewCount: 28,
    reviews: [
      {
        id: 'rev-1',
        studentName: 'Rohan K.',
        rating: 5,
        comment: 'Clear explanation of train/test splits and regularization.',
        date: '2026-10-14',
      },
      {
        id: 'rev-2',
        studentName: 'Mei L.',
        rating: 5,
        comment: 'Helped me debug my Kaggle baseline in under 45 minutes.',
        date: '2026-11-02',
      },
    ],
  },
  {
    id: 'listing-marcus-cloud',
    providerId: 'mentor-marcus',
    providerName: 'Marcus Vance',
    providerCollege: 'Senior B.S. Information Systems · Cloud Fellow',
    providerBio:
      'AWS Certified Cloud Practitioner & backend mentor helping students containerize projects.',
    avatarUrl: '/src/assets/images/mentor_avatar_marcus_1795508157045.jpg',
    skillId: 'docker-containers',
    skillName: 'Docker & Containerization',
    domain: 'Cloud Computing',
    title: 'Dockerizing Python & Node.js Apps for Production',
    description:
      'Step-by-step walkthrough of writing clean Dockerfiles, multi-stage builds, and local Docker Compose stacks.',
    pricePerSession: 20,
    durationMinutes: 45,
    availability: ['Mon 5:00 PM', 'Wed 6:30 PM', 'Sun 3:00 PM'],
    rating: 4.8,
    reviewCount: 19,
    reviews: [
      {
        id: 'rev-3',
        studentName: 'Samira T.',
        rating: 5,
        comment: 'Finally understood container networking and volumes.',
        date: '2026-10-28',
      },
    ],
  },
  {
    id: 'listing-elena-bio',
    providerId: 'mentor-elena',
    providerName: 'Elena Chen',
    providerCollege: 'Ph.D. Candidate · Computational Biology & UX',
    providerBio:
      'Cross-disciplinary researcher bridging genomic sequence pipelines and clear data visualization.',
    avatarUrl: '/src/assets/images/mentor_avatar_elena_1795508157799.jpg',
    skillId: 'sequence-analysis',
    skillName: 'Genomic Sequence Analysis',
    domain: 'Bioinformatics',
    title: 'Biopython & FASTA Sequence Alignment Lab',
    description:
      'Learn how to parse genomic sequences in Python, compute GC content, and run pairwise alignment algorithms.',
    pricePerSession: 28,
    durationMinutes: 60,
    availability: ['Wed 4:00 PM', 'Fri 5:30 PM', 'Sat 2:00 PM'],
    rating: 5.0,
    reviewCount: 14,
    reviews: [
      {
        id: 'rev-4',
        studentName: 'Ananya R.',
        rating: 5,
        comment: 'Amazing bridge between biology theory and Python code.',
        date: '2026-11-08',
      },
    ],
  },
  {
    id: 'listing-priya-nlp',
    providerId: 'mentor-priya',
    providerName: 'Priya Nair',
    providerCollege: 'M.S. Computer Science · AI Lab',
    providerBio:
      'Graduate researcher in Applied Machine Learning & NLP with 3 industry internships.',
    avatarUrl: '/src/assets/images/mentor_avatar_priya_1795508157656.jpg',
    skillId: 'nlp',
    skillName: 'Natural Language Processing',
    domain: 'Artificial Intelligence',
    title: 'TF-IDF Vectors, Cosine Similarity & Semantic Search',
    description:
      'Build an end-to-end document similarity engine from scratch using TF-IDF weighting and cosine similarity math.',
    pricePerSession: 26,
    durationMinutes: 60,
    availability: ['Fri 7:00 PM', 'Sun 10:30 AM'],
    rating: 4.9,
    reviewCount: 11,
    reviews: [
      {
        id: 'rev-5',
        studentName: 'David M.',
        rating: 5,
        comment: 'Directly helped me understand vector spaces for my capstone.',
        date: '2026-11-12',
      },
    ],
  },
  {
    id: 'listing-elena-figma',
    providerId: 'mentor-elena',
    providerName: 'Elena Chen',
    providerCollege: 'Ph.D. Candidate · Computational Biology & UX',
    providerBio:
      'Cross-disciplinary researcher bridging genomic sequence pipelines and clear data visualization.',
    avatarUrl: '/src/assets/images/mentor_avatar_elena_1795508157799.jpg',
    skillId: 'figma-prototyping',
    skillName: 'Figma & Interactive Prototyping',
    domain: 'UI/UX Design',
    title: 'Design Systems & Auto-Layout Portfolio Critique',
    description:
      'Live design review of your Figma screens with practical typography, spacing, and interactive prototyping fixes.',
    pricePerSession: 22,
    durationMinutes: 45,
    availability: ['Tue 4:00 PM', 'Thu 5:00 PM'],
    rating: 4.9,
    reviewCount: 22,
    reviews: [
      {
        id: 'rev-6',
        studentName: 'Lucas P.',
        rating: 5,
        comment: 'Transformed my messy wireframes into a clean design system.',
        date: '2026-11-05',
      },
    ],
  },
];

export const INITIAL_BOOKINGS: MarketplaceBooking[] = [
  {
    id: 'booking-init-1',
    listingId: 'listing-priya-ml',
    skillName: 'Machine Learning',
    sessionTitle: 'Hands-On Scikit-learn & Feature Engineering Workshop',
    providerName: 'Priya Nair',
    learnerName: 'Aarav Sharma',
    slot: 'Sat 11:00 AM',
    amount: 24,
    status: 'Confirmed',
    createdAt: '2026-11-20',
    paymentType: 'Simulated Demo Payment',
  },
];

export const LEARNING_PLATFORMS: LearningPlatformLink[] = [
  {
    id: 'plat-freecodecamp',
    name: 'freeCodeCamp',
    pricing: 'Free',
    category: 'Programming & Web Dev',
    description: 'Interactive coding curricula and verified developer certifications.',
    url: 'https://www.freecodecamp.org/',
  },
  {
    id: 'plat-kaggle',
    name: 'Kaggle Learn',
    pricing: 'Free',
    category: 'Data Science & ML',
    description: 'Micro-courses in Python, Pandas, SQL, and Machine Learning with live notebooks.',
    url: 'https://www.kaggle.com/learn',
  },
  {
    id: 'plat-cs50',
    name: 'Harvard CS50 OpenCourseWare',
    pricing: 'Free',
    category: 'Computer Science & AI',
    description: 'University-grade lecture series and problem sets across Python, Web, and AI.',
    url: 'https://cs50.harvard.edu/',
  },
  {
    id: 'plat-exercism',
    name: 'Exercism',
    pricing: 'Free',
    category: 'Practice & Code Review',
    description: 'Hands-on coding exercises in 70+ languages with community mentoring.',
    url: 'https://exercism.org/',
  },
  {
    id: 'plat-coursera',
    name: 'Coursera',
    pricing: 'Paid',
    category: 'Professional Certificates',
    description: 'University specializations and industry certificates from DeepLearning.AI, Google, and Meta.',
    url: 'https://www.coursera.org/',
  },
  {
    id: 'plat-udemy',
    name: 'Udemy',
    pricing: 'Paid',
    category: 'Project-Based Courses',
    description: 'Practical, self-paced video bootcamps covering Full Stack, Cloud, DevOps, and AI.',
    url: 'https://www.udemy.com/',
  },
  {
    id: 'plat-datacamp',
    name: 'DataCamp',
    pricing: 'Freemium',
    category: 'Data & Analytics',
    description: 'Browser-based interactive tracks for SQL, Python, R, and Business Intelligence.',
    url: 'https://www.datacamp.com/',
  },
  {
    id: 'plat-edx',
    name: 'edX',
    pricing: 'Freemium',
    category: 'University & Biotech Tracks',
    description: 'MIT, Harvard, and Berkeley courses in Bioinformatics, Cloud, and Cybersecurity.',
    url: 'https://www.edx.org/',
  },
];

export const INITIAL_COMMUNITY_PEERS: CommunityPeer[] = [
  {
    id: 'peer-priya',
    fullName: 'Priya Nair',
    college: 'M.S. Computer Science · AI Lab',
    targetCareer: 'Machine Learning Engineer',
    topSkills: ['Python Programming', 'Machine Learning', 'Natural Language Processing'],
    avatarUrl: '/src/assets/images/mentor_avatar_priya_1795508157656.jpg',
    bio: 'Open to study groups on feature engineering, Scikit-learn pipelines, and Kaggle competitions.',
    connected: true,
  },
  {
    id: 'peer-marcus',
    fullName: 'Marcus Vance',
    college: 'B.S. Information Systems · Cloud Fellow',
    targetCareer: 'DevOps Engineer',
    topSkills: ['Docker & Containerization', 'AWS Cloud Architecture', 'Linux Administration'],
    avatarUrl: '/src/assets/images/mentor_avatar_marcus_1795508157045.jpg',
    bio: 'Building CI/CD pipelines and helping peers deploy full-stack capstone apps cleanly.',
    connected: false,
  },
  {
    id: 'peer-elena',
    fullName: 'Elena Chen',
    college: 'Ph.D. Candidate · Computational Biology',
    targetCareer: 'Bioinformatics Analyst',
    topSkills: ['Genomic Sequence Analysis', 'Data Visualization & BI', 'Figma & Interactive Prototyping'],
    avatarUrl: '/src/assets/images/mentor_avatar_elena_1795508157799.jpg',
    bio: 'Passionate about readable scientific dashboards, Biopython workflows, and UX research.',
    connected: false,
  },
];

export const INITIAL_COMMUNITY_MESSAGES: CommunityMessage[] = [
  {
    id: 'msg-1',
    channel: 'Data Science Study Room',
    senderName: 'Priya Nair',
    senderRole: 'Mentor · ML Engineer Track',
    text: 'Tip for anyone jumping from SQL to Pandas: practice window functions alongside groupby aggregations—it makes feature pipelines click immediately.',
    timestamp: 'Today · 10:15 AM',
  },
  {
    id: 'msg-2',
    channel: 'Data Science Study Room',
    senderName: 'Marcus Vance',
    senderRole: 'Cloud & DevOps Fellow',
    text: 'If anyone wants to containerize their Streamlit or FastAPI ML demo this weekend, drop a message here!',
    timestamp: 'Today · 11:02 AM',
  },
];

export const INITIAL_COMMUNITY_POSTS: CommunityKnowledgePost[] = [
  {
    id: 'post-1',
    authorName: 'Priya Nair',
    domain: 'Data Science',
    title: 'How I Bridged SQL Basics to Production Data Analysis in 3 Weeks',
    summary:
      'Start by rewriting Excel pivot tables as SQL GROUP BY queries, then reproduce the same aggregations in Pandas DataFrames using real public datasets.',
    likes: 18,
    createdAt: '2026-11-22',
  },
  {
    id: 'post-2',
    authorName: 'Elena Chen',
    domain: 'Bioinformatics',
    title: 'Visualizing Multi-Omics Results Without Overcrowded Charts',
    summary:
      'Use clean hierarchy, accessible color palettes, and interactive filtering before jumping straight into complex 3D scatter plots.',
    likes: 14,
    createdAt: '2026-11-20',
  },
  {
    id: 'post-3',
    authorName: 'Marcus Vance',
    domain: 'Cloud Computing',
    title: '5 Docker Commands Every Student Portfolio Project Needs',
    summary:
      'Understanding multi-stage Dockerfiles, .dockerignore, health checks, and environment variable injection saves hours during deployment.',
    likes: 21,
    createdAt: '2026-11-18',
  },
];

export const INITIAL_COMMUNITY_WORKSHOPS: CommunityWorkshop[] = [
  {
    id: 'ws-ml-sprint',
    title: 'Weekend Applied Machine Learning Sprint: From Raw CSV to Model Evaluation',
    hostName: 'Priya Nair',
    domain: 'Artificial Intelligence',
    schedule: 'Sat, Nov 29 · 4:00 PM IST',
    seatsLeft: 12,
    description:
      'Live guided workshop building a clean Scikit-learn pipeline with cross-validation and error analysis.',
    joined: false,
  },
  {
    id: 'ws-docker-deploy',
    title: 'Deploy Your Full-Stack Capstone with Docker & GitHub Actions',
    hostName: 'Marcus Vance',
    domain: 'Cloud Computing',
    schedule: 'Sun, Nov 30 · 6:00 PM IST',
    seatsLeft: 8,
    description:
      'Hands-on walkthrough setting up automated tests and containerized cloud deployment.',
    joined: false,
  },
  {
    id: 'ws-ux-portfolio',
    title: 'Portfolio & Case Study Storytelling for UI/UX & Product Roles',
    hostName: 'Elena Chen',
    domain: 'UI/UX Design',
    schedule: 'Wed, Dec 3 · 7:00 PM IST',
    seatsLeft: 15,
    description:
      'Structure your design thinking, user research findings, and Figma prototypes so recruiters immediately grasp your impact.',
    joined: false,
  },
];

