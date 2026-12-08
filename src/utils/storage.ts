import {
  CAREER_ROLES,
  DEFAULT_DEMO_STUDENT,
  INITIAL_BOOKINGS,
  INITIAL_COMMUNITY_MESSAGES,
  INITIAL_COMMUNITY_PEERS,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_COMMUNITY_WORKSHOPS,
  INITIAL_MARKETPLACE_LISTINGS,
  INITIAL_PREREQUISITES,
  INITIAL_PROGRESS_MAP,
  INITIAL_RELATED_PAIRS,
  INITIAL_SKILL_NODES,
  VALIDATION_DATA_SCIENTIST_STUDENT,
} from '../data/initialData';
import {
  CareerRole,
  CommunityKnowledgePost,
  CommunityMessage,
  CommunityPeer,
  CommunityWorkshop,
  LearningStatus,
  MarketplaceBooking,
  MarketplaceListing,
  PrerequisitePair,
  SkillNode,
  StudentProfile,
} from '../types/skillmesh';

const STORAGE_KEYS = {
  STUDENTS: 'skillmesh_students_v2',
  ACTIVE_STUDENT_ID: 'skillmesh_active_student_v2',
  SKILLS: 'skillmesh_skill_database_v2',
  CAREERS: 'skillmesh_career_database_v2',
  PREREQS: 'skillmesh_graph_prereqs_v2',
  MANUAL_RELATED: 'skillmesh_graph_manual_related_v2',
  THRESHOLD: 'skillmesh_similarity_threshold_v2',
  PROGRESS: 'skillmesh_progress_map_v2',
  LISTINGS: 'skillmesh_marketplace_listings_v2',
  BOOKINGS: 'skillmesh_marketplace_bookings_v2',
  COMMUNITY_PEERS: 'skillmesh_community_peers_v2',
  COMMUNITY_MESSAGES: 'skillmesh_community_messages_v2',
  COMMUNITY_POSTS: 'skillmesh_community_posts_v2',
  COMMUNITY_WORKSHOPS: 'skillmesh_community_workshops_v2',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function loadRegisteredStudents(): StudentProfile[] {
  const list = safeRead<StudentProfile[]>(STORAGE_KEYS.STUDENTS, []);
  if (list.length === 0) {
    const defaults = [DEFAULT_DEMO_STUDENT, VALIDATION_DATA_SCIENTIST_STUDENT];
    safeWrite(STORAGE_KEYS.STUDENTS, defaults);
    return defaults;
  }
  return list;
}

export function saveRegisteredStudents(students: StudentProfile[]): void {
  safeWrite(STORAGE_KEYS.STUDENTS, students);
}

export function loadActiveStudentId(): string | null {
  return safeRead<string | null>(STORAGE_KEYS.ACTIVE_STUDENT_ID, null);
}

export function saveActiveStudentId(id: string | null): void {
  safeWrite(STORAGE_KEYS.ACTIVE_STUDENT_ID, id);
}

export function loadGraphSkills(): SkillNode[] {
  return safeRead<SkillNode[]>(STORAGE_KEYS.SKILLS, INITIAL_SKILL_NODES);
}

export function saveGraphSkills(skills: SkillNode[]): void {
  safeWrite(STORAGE_KEYS.SKILLS, skills);
}

export function loadCareersDatabase(): CareerRole[] {
  return safeRead<CareerRole[]>(STORAGE_KEYS.CAREERS, CAREER_ROLES);
}

export function saveCareersDatabase(careers: CareerRole[]): void {
  safeWrite(STORAGE_KEYS.CAREERS, careers);
}

export function loadPrerequisites(): PrerequisitePair[] {
  return safeRead<PrerequisitePair[]>(STORAGE_KEYS.PREREQS, INITIAL_PREREQUISITES);
}

export function savePrerequisites(prereqs: PrerequisitePair[]): void {
  safeWrite(STORAGE_KEYS.PREREQS, prereqs);
}

export function loadManualRelated(): PrerequisitePair[] {
  return safeRead<PrerequisitePair[]>(STORAGE_KEYS.MANUAL_RELATED, INITIAL_RELATED_PAIRS);
}

export function saveManualRelated(pairs: PrerequisitePair[]): void {
  safeWrite(STORAGE_KEYS.MANUAL_RELATED, pairs);
}

export function loadThreshold(): number {
  return safeRead<number>(STORAGE_KEYS.THRESHOLD, 0.25);
}

export function saveThreshold(val: number): void {
  safeWrite(STORAGE_KEYS.THRESHOLD, val);
}

export function loadProgressMap(studentId: string): Record<string, LearningStatus> {
  const all = safeRead<Record<string, Record<string, LearningStatus>>>(STORAGE_KEYS.PROGRESS, {
    [DEFAULT_DEMO_STUDENT.id]: INITIAL_PROGRESS_MAP,
    [VALIDATION_DATA_SCIENTIST_STUDENT.id]: {
      python: 'Completed',
      excel: 'Completed',
      sql: 'Currently Learning',
    },
  });
  return all[studentId] || {};
}

export function saveProgressMap(studentId: string, map: Record<string, LearningStatus>): void {
  const all = safeRead<Record<string, Record<string, LearningStatus>>>(STORAGE_KEYS.PROGRESS, {});
  all[studentId] = map;
  safeWrite(STORAGE_KEYS.PROGRESS, all);
}

export function loadMarketplaceListings(): MarketplaceListing[] {
  return safeRead<MarketplaceListing[]>(STORAGE_KEYS.LISTINGS, INITIAL_MARKETPLACE_LISTINGS);
}

export function saveMarketplaceListings(listings: MarketplaceListing[]): void {
  safeWrite(STORAGE_KEYS.LISTINGS, listings);
}

export function loadMarketplaceBookings(): MarketplaceBooking[] {
  return safeRead<MarketplaceBooking[]>(STORAGE_KEYS.BOOKINGS, INITIAL_BOOKINGS);
}

export function saveMarketplaceBookings(bookings: MarketplaceBooking[]): void {
  safeWrite(STORAGE_KEYS.BOOKINGS, bookings);
}

export function loadCommunityPeers(): CommunityPeer[] {
  return safeRead<CommunityPeer[]>(STORAGE_KEYS.COMMUNITY_PEERS, INITIAL_COMMUNITY_PEERS);
}

export function saveCommunityPeers(peers: CommunityPeer[]): void {
  safeWrite(STORAGE_KEYS.COMMUNITY_PEERS, peers);
}

export function loadCommunityMessages(): CommunityMessage[] {
  return safeRead<CommunityMessage[]>(STORAGE_KEYS.COMMUNITY_MESSAGES, INITIAL_COMMUNITY_MESSAGES);
}

export function saveCommunityMessages(messages: CommunityMessage[]): void {
  safeWrite(STORAGE_KEYS.COMMUNITY_MESSAGES, messages);
}

export function loadCommunityPosts(): CommunityKnowledgePost[] {
  return safeRead<CommunityKnowledgePost[]>(STORAGE_KEYS.COMMUNITY_POSTS, INITIAL_COMMUNITY_POSTS);
}

export function saveCommunityPosts(posts: CommunityKnowledgePost[]): void {
  safeWrite(STORAGE_KEYS.COMMUNITY_POSTS, posts);
}

export function loadCommunityWorkshops(): CommunityWorkshop[] {
  return safeRead<CommunityWorkshop[]>(STORAGE_KEYS.COMMUNITY_WORKSHOPS, INITIAL_COMMUNITY_WORKSHOPS);
}

export function saveCommunityWorkshops(workshops: CommunityWorkshop[]): void {
  safeWrite(STORAGE_KEYS.COMMUNITY_WORKSHOPS, workshops);
}
