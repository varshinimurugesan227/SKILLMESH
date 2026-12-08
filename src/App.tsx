import React, { useMemo, useState } from 'react';
import { AuthView } from './components/auth/AuthView';
import { AppPageId, AppShell } from './components/layout/AppShell';
import { AdminDatabasePage } from './components/pages/AdminDatabasePage';
import { CareerPathPage } from './components/pages/CareerPathPage';
import { CommunityPage } from './components/pages/CommunityPage';
import { HomePage } from './components/pages/HomePage';
import { LearningHubPage } from './components/pages/LearningHubPage';
import { MembershipPage } from './components/pages/MembershipPage';
import { ProfilePage } from './components/pages/ProfilePage';
import {
  CAREER_ROLES,
  INITIAL_PREREQUISITES,
  INITIAL_RELATED_PAIRS,
  INITIAL_SKILL_NODES,
} from './data/initialData';
import {
  analyzeCareerRecommendations,
  constructSkillGraph,
} from './engine/graphAlgorithms';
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
  RelationshipType,
  SkillDomain,
  SkillNode,
  StudentProfile,
} from './types/skillmesh';
import {
  loadActiveStudentId,
  loadCareersDatabase,
  loadCommunityMessages,
  loadCommunityPeers,
  loadCommunityPosts,
  loadCommunityWorkshops,
  loadGraphSkills,
  loadManualRelated,
  loadMarketplaceBookings,
  loadMarketplaceListings,
  loadPrerequisites,
  loadProgressMap,
  loadRegisteredStudents,
  loadThreshold,
  saveActiveStudentId,
  saveCareersDatabase,
  saveCommunityMessages,
  saveCommunityPeers,
  saveCommunityPosts,
  saveCommunityWorkshops,
  saveGraphSkills,
  saveManualRelated,
  saveMarketplaceBookings,
  saveMarketplaceListings,
  savePrerequisites,
  saveProgressMap,
  saveRegisteredStudents,
  saveThreshold,
} from './utils/storage';

export default function App() {
  // Authentication & Student Profiles (kept separate from Career/Skill Database)
  const [students, setStudents] = useState<StudentProfile[]>(() => loadRegisteredStudents());
  const [activeStudentId, setActiveStudentId] = useState<string | null>(() =>
    loadActiveStudentId()
  );

  // Simplified 4-section student navigation + compact profile menu routes
  const [activePage, setActivePage] = useState<AppPageId>('home');

  // Centralized Skill & Career Databases (Module 1, 2, 3 shared source of truth)
  const [skills, setSkills] = useState<SkillNode[]>(() => loadGraphSkills());
  const [careers, setCareers] = useState<CareerRole[]>(() => loadCareersDatabase());
  const [prerequisites, setPrerequisites] = useState<PrerequisitePair[]>(() =>
    loadPrerequisites()
  );
  const [manualRelated, setManualRelated] = useState<PrerequisitePair[]>(() =>
    loadManualRelated()
  );
  const [threshold, setThreshold] = useState<number>(() => loadThreshold());

  // Active Student State
  const activeStudent = useMemo(
    () => students.find((s) => s.id === activeStudentId) || null,
    [students, activeStudentId]
  );

  const [progressMap, setProgressMap] = useState<Record<string, LearningStatus>>(() =>
    activeStudentId ? loadProgressMap(activeStudentId) : {}
  );

  // Skill Community & Marketplace State (separate from the three graph modules)
  const [listings, setListings] = useState<MarketplaceListing[]>(() =>
    loadMarketplaceListings()
  );
  const [bookings, setBookings] = useState<MarketplaceBooking[]>(() =>
    loadMarketplaceBookings()
  );
  const [peers, setPeers] = useState<CommunityPeer[]>(() => loadCommunityPeers());
  const [messages, setMessages] = useState<CommunityMessage[]>(() =>
    loadCommunityMessages()
  );
  const [posts, setPosts] = useState<CommunityKnowledgePost[]>(() =>
    loadCommunityPosts()
  );
  const [workshops, setWorkshops] = useState<CommunityWorkshop[]>(() =>
    loadCommunityWorkshops()
  );

  // MODULE 1: Centralized Shared Skill Graph (consumed by Modules 2 & 3)
  const centralizedGraph = useMemo(() => {
    return constructSkillGraph(skills, prerequisites, manualRelated, threshold);
  }, [skills, prerequisites, manualRelated, threshold]);

  const targetRole: CareerRole = useMemo(() => {
    if (!activeStudent) return careers[0] || CAREER_ROLES[0];
    return (
      careers.find((r) => r.id === activeStudent.desiredRoleId) ||
      careers[0] ||
      CAREER_ROLES[0]
    );
  }, [activeStudent, careers]);

  // MODULE 2: Personalized PageRank Analysis on Shared Graph
  const module2Analysis = useMemo(() => {
    if (!activeStudent) return null;
    return analyzeCareerRecommendations(
      centralizedGraph,
      activeStudent,
      targetRole,
      careers,
      progressMap
    );
  }, [centralizedGraph, activeStudent, targetRole, careers, progressMap]);

  // Auth Handlers
  const handleLogin = (student: StudentProfile) => {
    setActiveStudentId(student.id);
    saveActiveStudentId(student.id);
    setProgressMap(loadProgressMap(student.id));
    setActivePage('home');
  };

  const handleRegister = (newStudent: StudentProfile) => {
    const updated = [...students, newStudent];
    setStudents(updated);
    saveRegisteredStudents(updated);

    const initialProg: Record<string, LearningStatus> = {};
    for (const s of newStudent.existingSkills) {
      initialProg[s.skillId] = 'Completed';
    }
    saveProgressMap(newStudent.id, initialProg);

    setActiveStudentId(newStudent.id);
    saveActiveStudentId(newStudent.id);
    setProgressMap(initialProg);
    setActivePage('home');
  };

  const handleLogout = () => {
    setActiveStudentId(null);
    saveActiveStudentId(null);
  };

  const updateActiveStudent = (updated: StudentProfile) => {
    const nextList = students.map((s) => (s.id === updated.id ? updated : s));
    setStudents(nextList);
    saveRegisteredStudents(nextList);
  };

  // Module 1 & Admin Skill Database Mutation Handlers
  const handleThresholdChange = (val: number) => {
    setThreshold(val);
    saveThreshold(val);
  };

  const handleAddSkill = (skill: SkillNode) => {
    const next = [...skills, skill];
    setSkills(next);
    saveGraphSkills(next);
  };

  const handleUpdateSkill = (updatedSkill: SkillNode) => {
    const next = skills.map((s) => (s.id === updatedSkill.id ? updatedSkill : s));
    setSkills(next);
    saveGraphSkills(next);
  };

  const handleDeleteSkill = (skillId: string) => {
    const nextSkills = skills
      .filter((s) => s.id !== skillId)
      .map((s) => ({
        ...s,
        prerequisiteSkillIds: s.prerequisiteSkillIds.filter((id) => id !== skillId),
        relatedSkillIds: s.relatedSkillIds.filter((id) => id !== skillId),
      }));
    const nextPrereqs = prerequisites.filter(
      (p) => p.source !== skillId && p.target !== skillId
    );
    const nextRel = manualRelated.filter((p) => p.source !== skillId && p.target !== skillId);
    setSkills(nextSkills);
    setPrerequisites(nextPrereqs);
    setManualRelated(nextRel);
    saveGraphSkills(nextSkills);
    savePrerequisites(nextPrereqs);
    saveManualRelated(nextRel);
  };

  const handleAddEdge = (source: string, target: string, type: RelationshipType) => {
    if (type === 'prerequisite') {
      const exists = prerequisites.some((p) => p.source === source && p.target === target);
      if (!exists) {
        const next = [...prerequisites, { source, target }];
        setPrerequisites(next);
        savePrerequisites(next);
      }
      const nextSkills = skills.map((s) =>
        s.id === target && !s.prerequisiteSkillIds.includes(source)
          ? { ...s, prerequisiteSkillIds: [...s.prerequisiteSkillIds, source] }
          : s
      );
      setSkills(nextSkills);
      saveGraphSkills(nextSkills);
    } else {
      const exists = manualRelated.some(
        (p) =>
          (p.source === source && p.target === target) ||
          (p.source === target && p.target === source)
      );
      if (!exists) {
        const next = [...manualRelated, { source, target }];
        setManualRelated(next);
        saveManualRelated(next);
      }
    }
  };

  const handleDeleteEdge = (source: string, target: string, type: RelationshipType) => {
    if (type === 'prerequisite') {
      const next = prerequisites.filter(
        (p) => !(p.source === source && p.target === target)
      );
      setPrerequisites(next);
      savePrerequisites(next);
      const nextSkills = skills.map((s) =>
        s.id === target
          ? {
              ...s,
              prerequisiteSkillIds: s.prerequisiteSkillIds.filter((id) => id !== source),
            }
          : s
      );
      setSkills(nextSkills);
      saveGraphSkills(nextSkills);
    } else {
      const next = manualRelated.filter(
        (p) =>
          !(
            (p.source === source && p.target === target) ||
            (p.source === target && p.target === source)
          )
      );
      setManualRelated(next);
      saveManualRelated(next);
      const nextSkills = skills.map((s) => ({
        ...s,
        relatedSkillIds: s.relatedSkillIds.filter(
          (id) =>
            !(
              (s.id === source && id === target) ||
              (s.id === target && id === source)
            )
        ),
      }));
      setSkills(nextSkills);
      saveGraphSkills(nextSkills);
    }
  };

  // Career Database Mutation Handlers (Admin)
  const handleAddCareer = (career: CareerRole) => {
    const next = [...careers, career];
    setCareers(next);
    saveCareersDatabase(next);
  };

  const handleUpdateCareer = (updatedCareer: CareerRole) => {
    const next = careers.map((c) => (c.id === updatedCareer.id ? updatedCareer : c));
    setCareers(next);
    saveCareersDatabase(next);
  };

  const handleDeleteCareer = (careerId: string) => {
    const next = careers.filter((c) => c.id !== careerId);
    setCareers(next);
    saveCareersDatabase(next);
  };

  const handleResetGraphAndDatabase = () => {
    setSkills(INITIAL_SKILL_NODES);
    setCareers(CAREER_ROLES);
    setPrerequisites(INITIAL_PREREQUISITES);
    setManualRelated(INITIAL_RELATED_PAIRS);
    setThreshold(0.25);
    saveGraphSkills(INITIAL_SKILL_NODES);
    saveCareersDatabase(CAREER_ROLES);
    savePrerequisites(INITIAL_PREREQUISITES);
    saveManualRelated(INITIAL_RELATED_PAIRS);
    saveThreshold(0.25);
  };

  // Learning Progress & Career Goal Handlers
  const handleUpdateProgress = (skillId: string, status: LearningStatus) => {
    if (!activeStudent) return;
    const nextProg = { ...progressMap, [skillId]: status };
    setProgressMap(nextProg);
    saveProgressMap(activeStudent.id, nextProg);

    if (status === 'Completed' && !activeStudent.existingSkills.some((s) => s.skillId === skillId)) {
      updateActiveStudent({
        ...activeStudent,
        existingSkills: [
          ...activeStudent.existingSkills,
          { skillId, proficiency: 'Intermediate' },
        ],
      });
    }
  };

  const handleSelectAlternativeRole = (role: CareerRole) => {
    if (!activeStudent) return;
    updateActiveStudent({
      ...activeStudent,
      targetDomain: role.domain,
      desiredRoleId: role.id,
    });
  };

  // Community & Marketplace Handlers
  const handleBookSession = (booking: MarketplaceBooking) => {
    const next = [booking, ...bookings];
    setBookings(next);
    saveMarketplaceBookings(next);
  };

  const handleAddListing = (listing: MarketplaceListing) => {
    const next = [listing, ...listings];
    setListings(next);
    saveMarketplaceListings(next);
  };

  const handleCompleteBooking = (bookingId: string) => {
    const next = bookings.map((b) =>
      b.id === bookingId ? { ...b, status: 'Completed' as const } : b
    );
    setBookings(next);
    saveMarketplaceBookings(next);
  };

  const handleToggleConnectPeer = (peerId: string) => {
    const next = peers.map((p) => (p.id === peerId ? { ...p, connected: !p.connected } : p));
    setPeers(next);
    saveCommunityPeers(next);
  };

  const handleSendMessage = (channel: string, text: string) => {
    if (!activeStudent) return;
    const msg: CommunityMessage = {
      id: `msg-${Date.now()}`,
      channel,
      senderName: activeStudent.fullName,
      senderRole: `${targetRole.title} Track`,
      text,
      timestamp: 'Just now',
    };
    const next = [...messages, msg];
    setMessages(next);
    saveCommunityMessages(next);
  };

  const handleAddPost = (title: string, domain: SkillDomain, summary: string) => {
    if (!activeStudent) return;
    const post: CommunityKnowledgePost = {
      id: `post-${Date.now()}`,
      authorName: activeStudent.fullName,
      domain,
      title,
      summary,
      likes: 1,
      likedByMe: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const next = [post, ...posts];
    setPosts(next);
    saveCommunityPosts(next);
  };

  const handleToggleLikePost = (postId: string) => {
    const next = posts.map((p) => {
      if (p.id !== postId) return p;
      const liked = !p.likedByMe;
      return { ...p, likedByMe: liked, likes: Math.max(0, p.likes + (liked ? 1 : -1)) };
    });
    setPosts(next);
    saveCommunityPosts(next);
  };

  const handleToggleWorkshop = (workshopId: string) => {
    const next = workshops.map((w) => {
      if (w.id !== workshopId) return w;
      const joining = !w.joined;
      return {
        ...w,
        joined: joining,
        seatsLeft: Math.max(0, w.seatsLeft + (joining ? -1 : 1)),
      };
    });
    setWorkshops(next);
    saveCommunityWorkshops(next);
  };

  if (!activeStudent || !module2Analysis) {
    return (
      <AuthView
        existingStudents={students}
        careers={careers}
        skills={skills}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  return (
    <AppShell
      activePage={activePage}
      onNavigate={setActivePage}
      student={activeStudent}
      targetRole={targetRole}
      compatibilityPct={module2Analysis.compatibilityPercentage}
      onLogout={handleLogout}
    >
      {activePage === 'home' && (
        <HomePage
          student={activeStudent}
          careers={careers}
          graph={centralizedGraph}
          progressMap={progressMap}
          onSaveProfile={updateActiveStudent}
          onGenerateCareerPath={() => setActivePage('career-path')}
        />
      )}

      {activePage === 'career-path' && (
        <CareerPathPage
          student={activeStudent}
          targetRole={targetRole}
          careers={careers}
          skills={skills}
          graph={centralizedGraph}
          analysis={module2Analysis}
          prerequisites={prerequisites}
          manualRelated={manualRelated}
          threshold={threshold}
          progressMap={progressMap}
          onUpdateProgress={handleUpdateProgress}
          onSelectAlternativeRole={handleSelectAlternativeRole}
          onEditHomeSetup={() => setActivePage('home')}
          onThresholdChange={handleThresholdChange}
          onAddSkill={handleAddSkill}
          onUpdateSkill={handleUpdateSkill}
          onDeleteSkill={handleDeleteSkill}
          onAddEdge={handleAddEdge}
          onDeleteEdge={handleDeleteEdge}
          onResetGraph={handleResetGraphAndDatabase}
        />
      )}

      {activePage === 'learning-hub' && (
        <LearningHubPage
          graph={centralizedGraph}
          student={activeStudent}
          targetRole={targetRole}
          analysis={module2Analysis}
          progressMap={progressMap}
          onUpdateProgress={handleUpdateProgress}
        />
      )}

      {activePage === 'community' && (
        <CommunityPage
          student={activeStudent}
          skills={skills}
          listings={listings}
          bookings={bookings}
          peers={peers}
          messages={messages}
          posts={posts}
          workshops={workshops}
          onUpgradePlan={(plan) =>
            updateActiveStudent({ ...activeStudent, membershipPlan: plan })
          }
          onBookSession={handleBookSession}
          onAddListing={handleAddListing}
          onCompleteBooking={handleCompleteBooking}
          onToggleConnectPeer={handleToggleConnectPeer}
          onSendMessage={handleSendMessage}
          onAddPost={handleAddPost}
          onToggleLikePost={handleToggleLikePost}
          onToggleWorkshop={handleToggleWorkshop}
        />
      )}

      {activePage === 'profile' && (
        <ProfilePage
          student={activeStudent}
          graph={centralizedGraph}
          onSaveProfile={updateActiveStudent}
        />
      )}

      {activePage === 'membership' && (
        <MembershipPage
          student={activeStudent}
          onChangePlan={(plan) =>
            updateActiveStudent({ ...activeStudent, membershipPlan: plan })
          }
        />
      )}

      {activePage === 'admin' && (
        <AdminDatabasePage
          skills={skills}
          careers={careers}
          onAddSkill={handleAddSkill}
          onUpdateSkill={handleUpdateSkill}
          onDeleteSkill={handleDeleteSkill}
          onAddCareer={handleAddCareer}
          onUpdateCareer={handleUpdateCareer}
          onDeleteCareer={handleDeleteCareer}
          onResetDatabase={handleResetGraphAndDatabase}
        />
      )}
    </AppShell>
  );
}
