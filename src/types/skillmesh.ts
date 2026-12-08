export type SkillDomain =
  | 'Programming'
  | 'Artificial Intelligence'
  | 'Data Science'
  | 'Cybersecurity'
  | 'Web Development'
  | 'Cloud Computing'
  | 'UI/UX Design'
  | 'Biotechnology'
  | 'Bioinformatics'
  | 'Business and Communication';

export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SkillImportance = 'Critical' | 'High' | 'Medium' | 'Low';

export type LearningStatus = 'Not Started' | 'Currently Learning' | 'Completed';

export type RelationshipType = 'prerequisite' | 'related';

export interface LearningResourceSet {
  youtube: { title: string; url: string; channel: string };
  freeCourse: { title: string; url: string; platform: string };
  documentation: { title: string; url: string };
  practiceSite: { title: string; url: string };
  projectIdea: string;
}

export interface LearningPlatformLink {
  id: string;
  name: string;
  pricing: 'Free' | 'Paid' | 'Freemium';
  category: string;
  description: string;
  url: string;
}

export interface SkillNode {
  id: string;
  name: string;
  domain: SkillDomain;
  description: string;
  keywords: string[];
  level: 'Foundational' | 'Intermediate' | 'Specialized';
  prerequisiteSkillIds: string[];
  relatedSkillIds: string[];
  position: { x: number; y: number };
  resources: LearningResourceSet;
}

export interface PrerequisitePair {
  source: string;
  target: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: RelationshipType;
  weight: number; // 0..1 Cosine similarity score (or prerequisite link weight)
  cosineSimilarity: number;
  isManual?: boolean;
}

export interface CentralizedSkillGraph {
  nodes: Record<string, SkillNode>;
  edges: GraphEdge[];
  adjacencyList: Record<string, GraphEdge[]>;
  vocabulary: string[];
  vectors: Record<string, number[]>;
  similarityThreshold: number;
}

export interface StudentSkillEntry {
  skillId: string;
  proficiency: ProficiencyLevel;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  password: string;
  collegeName: string;
  department: string;
  academicYear: string;
  existingSkills: StudentSkillEntry[];
  interests: SkillDomain[];
  projectsAndCertifications: string;
  targetDomain: SkillDomain;
  desiredRoleId: string;
  additionalCareerInterests: string[];
  membershipPlan: 'FREE' | 'PREMIUM';
}

export interface CareerSkillRequirement {
  skillId: string;
  importance: SkillImportance;
  requiredProficiency: ProficiencyLevel;
}

export interface CareerResourceLink {
  title: string;
  url: string;
  type: 'Documentation' | 'Course' | 'Roadmap' | 'Practice';
}

export interface CareerRole {
  id: string;
  title: string;
  domain: SkillDomain;
  description: string;
  requiredSkills: CareerSkillRequirement[];
  preferredSkills: CareerSkillRequirement[];
  prerequisiteSkillIds: string[];
  relatedCareerIds: string[];
  learningResources: CareerResourceLink[];
  avgSalaryRange: string;
}

export interface ImprovementSkillItem {
  skill: SkillNode;
  currentProficiency: ProficiencyLevel;
  requiredProficiency: ProficiencyLevel;
  importance: SkillImportance;
  isRequired: boolean;
}

export interface SkillRecommendation {
  skill: SkillNode;
  pprScore: number;
  normalizedScore: number;
  priority: 'Critical' | 'High' | 'Medium' | 'Exploratory';
  statusType: 'missing-required' | 'needs-improvement' | 'preferred' | 'graph-adjacent';
  isRequiredMissing: boolean;
  needsImprovement: boolean;
  importance?: SkillImportance;
  requiredProficiency?: ProficiencyLevel;
  currentProficiency?: ProficiencyLevel;
  reason: string;
  connectedExistingCount: number;
  prerequisiteReady: boolean;
  missingPrerequisites: SkillNode[];
  allPrerequisites: { skill: SkillNode; met: boolean }[];
}

export interface CareerComparisonItem {
  role: CareerRole;
  compatibilityPercentage: number;
  matchedSkills: { skill: SkillNode; proficiency: ProficiencyLevel; requiredProficiency: ProficiencyLevel }[];
  improvementNeededSkills: ImprovementSkillItem[];
  missingRequiredSkills: { skill: SkillNode; importance: SkillImportance; requiredProficiency: ProficiencyLevel }[];
  nextSteps: string[];
}

export interface AlternativeCareerMatch {
  role: CareerRole;
  compatibilityPercentage: number;
  matchedSkills: SkillNode[];
  additionalSkillsRequired: {
    skill: SkillNode;
    status: 'missing' | 'improve';
    importance: SkillImportance;
    requiredProficiency: ProficiencyLevel;
  }[];
  improvementCount: number;
  missingCoreCount: number;
}

export interface Module2AnalysisResult {
  compatibilityPercentage: number;
  existingMatchedSkills: {
    skill: SkillNode;
    proficiency: ProficiencyLevel;
    requiredProficiency?: ProficiencyLevel;
    importance?: SkillImportance;
    isRequired: boolean;
    meetsRequirement: boolean;
  }[];
  skillsRequiringImprovement: ImprovementSkillItem[];
  missingRequiredSkills: {
    skill: SkillNode;
    importance: SkillImportance;
    requiredProficiency: ProficiencyLevel;
  }[];
  preferredMissingSkills: {
    skill: SkillNode;
    importance: SkillImportance;
    requiredProficiency: ProficiencyLevel;
  }[];
  recommendations: SkillRecommendation[];
  alternativeCareers: AlternativeCareerMatch[];
  allPprScores: Record<string, number>;
}

export interface BFSStep {
  stepIndex: number;
  currentSkillId: string;
  depth: number;
  queueSnapshot: string[];
  discoveredIds: string[];
  visitedCount: number;
}

export interface BFSExplorationResult {
  startSkillId: string;
  targetSkillId: string;
  found: boolean;
  traversalOrder: string[];
  levels: Record<string, number>;
  steps: BFSStep[];
  shortestPath: string[];
  reachableSkillIds: string[];
  prerequisitesAlongPath: { from: string; to: string }[];
  parentMap: Record<string, string | null>;
}

export interface CareerRoadmapSequenceItem {
  stepNumber: number;
  skill: SkillNode;
  category: 'improve' | 'missing-required' | 'bridge-prerequisite';
  bfsDepth: number;
  pathFromStart: string[];
  prerequisiteIds: string[];
  priority: 'Critical' | 'High' | 'Medium' | 'Exploratory';
  relevanceScore: number;
  currentProficiency?: ProficiencyLevel;
  requiredProficiency?: ProficiencyLevel;
}

export interface UnreachableTargetInfo {
  skill: SkillNode;
  reason: string;
  missingPrerequisites: SkillNode[];
  closestGraphNeighbors: SkillNode[];
}

export interface CareerRoadmapBFSResult {
  startSkillIds: string[];
  acquiredSkillIds: string[];
  improveSkillIds: string[];
  reachableTargetIds: string[];
  unreachableTargets: UnreachableTargetInfo[];
  recommendedSequence: CareerRoadmapSequenceItem[];
  traversalOrder: string[];
  levels: Record<string, number>;
  steps: BFSStep[];
  parentMap: Record<string, string | null>;
  activePathEdges: { source: string; target: string }[];
  includedSkillIds: string[];
}

export interface MentorReview {
  id: string;
  studentName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface MarketplaceListing {
  id: string;
  providerId: string;
  providerName: string;
  providerCollege: string;
  providerBio: string;
  avatarUrl: string;
  skillId: string;
  skillName: string;
  domain: SkillDomain;
  title: string;
  description: string;
  pricePerSession: number;
  durationMinutes: number;
  availability: string[];
  rating: number;
  reviewCount: number;
  reviews: MentorReview[];
  isUserListing?: boolean;
}

export interface MarketplaceBooking {
  id: string;
  listingId: string;
  skillName: string;
  sessionTitle: string;
  providerName: string;
  learnerName: string;
  slot: string;
  amount: number;
  status: 'Confirmed' | 'Completed';
  createdAt: string;
  paymentType: 'Simulated Demo Payment';
}

export interface CommunityPeer {
  id: string;
  fullName: string;
  college: string;
  targetCareer: string;
  topSkills: string[];
  avatarUrl: string;
  bio: string;
  connected: boolean;
}

export interface CommunityMessage {
  id: string;
  channel: string;
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string;
}

export interface CommunityKnowledgePost {
  id: string;
  authorName: string;
  domain: SkillDomain;
  title: string;
  summary: string;
  likes: number;
  likedByMe?: boolean;
  createdAt: string;
}

export interface CommunityWorkshop {
  id: string;
  title: string;
  hostName: string;
  domain: SkillDomain;
  schedule: string;
  seatsLeft: number;
  description: string;
  joined: boolean;
}
