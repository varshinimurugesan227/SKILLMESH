import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  GitBranch,
  GraduationCap,
  Layers,
  Network,
  Plus,
  Trash2,
} from 'lucide-react';
import { ALL_DOMAINS } from '../../data/initialData';
import {
  CareerRole,
  ProficiencyLevel,
  SkillDomain,
  SkillNode,
  StudentProfile,
  StudentSkillEntry,
} from '../../types/skillmesh';

interface AuthViewProps {
  existingStudents: StudentProfile[];
  careers: CareerRole[];
  skills: SkillNode[];
  onLogin: (student: StudentProfile) => void;
  onRegister: (newStudent: StudentProfile) => void;
}

export function AuthView({
  existingStudents,
  careers,
  skills,
  onLogin,
  onRegister,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login state
  const [loginEmail, setLoginEmail] = useState('aarav.sharma@university.edu');
  const [loginPassword, setLoginPassword] = useState('demo1234');
  const [loginError, setLoginError] = useState('');

  // Registration state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [academicYear, setAcademicYear] = useState('3rd Year');
  const [projectsAndCertifications, setProjectsAndCertifications] = useState('');
  const [targetDomain, setTargetDomain] = useState<SkillDomain>('Artificial Intelligence');
  const [desiredRoleId, setDesiredRoleId] = useState('ai-engineer');
  const [interests, setInterests] = useState<SkillDomain[]>(['Artificial Intelligence', 'Data Science']);
  const [existingSkills, setExistingSkills] = useState<StudentSkillEntry[]>([
    { skillId: 'python', proficiency: 'Intermediate' },
    { skillId: 'sql', proficiency: 'Beginner' },
  ]);
  const [skillToAdd, setSkillToAdd] = useState('statistics');
  const [profToAdd, setProfToAdd] = useState<ProficiencyLevel>('Beginner');
  const [regError, setRegError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const matched = existingStudents.find(
      (s) => s.email.trim().toLowerCase() === loginEmail.trim().toLowerCase() && s.password === loginPassword
    );
    if (!matched) {
      setLoginError('Invalid email or password. Try the demo student credentials below or register a new account.');
      return;
    }
    onLogin(matched);
  };

  const handleQuickDemo = () => {
    const demo = existingStudents[0];
    if (demo) onLogin(demo);
  };

  const toggleInterest = (domain: SkillDomain) => {
    setInterests((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]
    );
  };

  const handleAddSkill = () => {
    if (!skillToAdd) return;
    if (existingSkills.some((s) => s.skillId === skillToAdd)) return;
    setExistingSkills((prev) => [...prev, { skillId: skillToAdd, proficiency: profToAdd }]);
  };

  const handleRemoveSkill = (skillId: string) => {
    setExistingSkills((prev) => prev.filter((s) => s.skillId !== skillId));
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    if (!fullName.trim() || !email.trim() || !password.trim() || !collegeName.trim()) {
      setRegError('Please complete your full name, email, password, and college name.');
      return;
    }
    if (existingStudents.some((s) => s.email.toLowerCase() === email.trim().toLowerCase())) {
      setRegError('An account with this email already exists. Please sign in instead.');
      return;
    }
    if (existingSkills.length === 0) {
      setRegError('Please add at least one existing skill so the graph algorithms can rank your path.');
      return;
    }

    const newStudent: StudentProfile = {
      id: `student-${Date.now()}`,
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      collegeName: collegeName.trim(),
      department: department.trim() || 'Engineering',
      academicYear,
      existingSkills,
      interests: interests.length > 0 ? interests : [targetDomain],
      projectsAndCertifications: projectsAndCertifications.trim(),
      targetDomain,
      desiredRoleId,
      additionalCareerInterests: [],
      membershipPlan: 'FREE',
    };

    onRegister(newStudent);
  };

  return (
    <div className="min-h-screen bg-[#F7F6FB] text-[#1A1625] flex flex-col">
      {/* Top Minimal Header */}
      <header className="border-b border-[#E7E2F3] bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D4AFF] text-white">
              <Network className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[#1A1625]">
              SKILLMESH
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5B5373]">
            <span className="whitespace-nowrap">Cosine Similarity Graph</span>
            <span className="whitespace-nowrap">Personalized PageRank</span>
            <span className="whitespace-nowrap">BFS Path Traversal</span>
            <span className="whitespace-nowrap">Peer Marketplace</span>
          </nav>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleQuickDemo}
              className="rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5B39E8] whitespace-nowrap shrink-0"
            >
              Demo Student Login
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-10 px-6 py-10 lg:grid-cols-12 lg:items-start">
        {/* Left Presentation Column */}
        <section className="lg:col-span-5 space-y-6 pt-2">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#6D4AFF]">
              Multidomain Skill Networking Using Graph-Based Algorithms
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-[#1A1625] sm:text-4xl [text-wrap:balance]">
              Map your existing skills to your target career path.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#524A6B]">
              SKILLMESH models cross-domain skills as an interactive weighted network. Enter your
              current competencies and desired role to compute similarity links, personalized rankings,
              and shortest learning routes.
            </p>
          </div>

          <div className="space-y-3 border-t border-[#E6E1F2] pt-6">
            <div className="rounded-xl border border-[#E6E1F2] bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F3EFFF] text-[#6D4AFF]">
                  <Network className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#1A1625]">
                    Module 1: Skill Graph Construction & Relationship Mapping
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E5676]">
                    Vectorizes skills across 10 domains and connects related skills using real
                    TF-IDF Cosine Similarity alongside explicit prerequisite edges.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E6E1F2] bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#1A1625]">
                    Module 2: Personalized Skill Ranking & Prioritization
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E5676]">
                    Runs Personalized PageRank (PPR) seeded by your proficiency profile and career
                    goal to prioritize missing skills and discover alternative roles.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E6E1F2] bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#059669]">
                  <GitBranch className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#1A1625]">
                    Module 3: Interactive Network Exploration Using BFS
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E5676]">
                    Executes queue-based Breadth-First Search level by level to reveal reachable
                    skills, queue steps, and optimal learning paths.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="lg:col-span-7">
          <div className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between gap-4 border-b border-[#EFEBF7] pb-4">
              <div className="flex items-center gap-1 rounded-lg bg-[#F3F0FA] p-1">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    mode === 'login'
                      ? 'bg-white text-[#1A1625] shadow-sm'
                      : 'text-[#5E5676] hover:text-[#1A1625]'
                  }`}
                >
                  Student Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    mode === 'register'
                      ? 'bg-white text-[#1A1625] shadow-sm'
                      : 'text-[#5E5676] hover:text-[#1A1625]'
                  }`}
                >
                  New Student Registration
                </button>
              </div>
              <span className="hidden sm:inline text-xs text-[#6B6482]">
                LocalStorage Session
              </span>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">
                    University Email
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3.5 py-2.5 text-sm text-[#1A1625] outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/15"
                    placeholder="student@university.edu"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3.5 py-2.5 text-sm text-[#1A1625] outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/15"
                    placeholder="Enter password"
                  />
                </div>

                {loginError && (
                  <p className="rounded-lg bg-[#FDF2F8] px-3.5 py-2.5 text-xs font-medium text-[#9D174D]">
                    {loginError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#6D4AFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B39E8]"
                  >
                    Sign In to Workspace
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickDemo}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DCD5EE] bg-[#F8F6FD] px-4 py-2.5 text-sm font-medium text-[#433C59] transition-colors hover:bg-[#EFEBF9]"
                  >
                    <GraduationCap className="h-4 w-4 text-[#6D4AFF]" />
                    Enter as Demo Student
                  </button>
                </div>

                <div className="rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-4 text-xs text-[#5E5676]">
                  <p className="font-semibold text-[#1A1625]">Pre-loaded Presentation Account</p>
                  <p className="mt-1">
                    Email: <span className="font-mono text-[#1A1625]">aarav.sharma@university.edu</span>{' '}
                    · Password: <span className="font-mono text-[#1A1625]">demo1234</span> · Skills:
                    Python (Int), SQL (Beg), Excel (Adv) → Goal: Data Scientist
                  </p>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#433C59]">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm outline-none focus:border-[#6D4AFF]"
                      placeholder="e.g. Ananya Iyer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#433C59]">Email *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm outline-none focus:border-[#6D4AFF]"
                      placeholder="ananya@college.edu"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#433C59]">Password *</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm outline-none focus:border-[#6D4AFF]"
                      placeholder="Create a password"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#433C59]">College Name *</label>
                    <input
                      type="text"
                      required
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm outline-none focus:border-[#6D4AFF]"
                      placeholder="e.g. Anna University"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#433C59]">Department</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm outline-none focus:border-[#6D4AFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#433C59]">Academic Year</label>
                    <select
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm outline-none focus:border-[#6D4AFF]"
                    >
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                      <option>Postgraduate</option>
                    </select>
                  </div>
                </div>

                {/* Existing Skills + Proficiency */}
                <div className="border-t border-[#EFEBF7] pt-4">
                  <label className="block text-xs font-semibold text-[#433C59]">
                    Existing Skills & Proficiency Levels
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <select
                      value={skillToAdd}
                      onChange={(e) => setSkillToAdd(e.target.value)}
                      className="flex-1 min-w-[180px] rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                    >
                      {skills.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.domain})
                        </option>
                      ))}
                    </select>
                    <select
                      value={profToAdd}
                      onChange={(e) => setProfToAdd(e.target.value as ProficiencyLevel)}
                      className="rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFEBF9] px-3.5 py-2 text-xs font-semibold text-[#4C1D95] hover:bg-[#E4DCF7]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Skill
                    </button>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    {existingSkills.map((entry) => {
                      const info = skills.find((s) => s.id === entry.skillId);
                      return (
                        <div
                          key={entry.skillId}
                          className="flex items-center justify-between rounded-lg border border-[#EFEBF7] bg-[#FAF9FD] px-3 py-1.5 text-xs"
                        >
                          <span className="font-medium text-[#1A1625]">
                            {info?.name || entry.skillId}{' '}
                            <span className="text-[#6B6482]">· {entry.proficiency}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(entry.skillId)}
                            className="text-[#9D174D] hover:underline"
                            aria-label="Remove skill"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Career Goal & Interests */}
                <div className="grid grid-cols-1 gap-4 border-t border-[#EFEBF7] pt-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#433C59]">Target Domain</label>
                    <select
                      value={targetDomain}
                      onChange={(e) => setTargetDomain(e.target.value as SkillDomain)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                    >
                      {ALL_DOMAINS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#433C59]">Desired Job Role</label>
                    <select
                      value={desiredRoleId}
                      onChange={(e) => setDesiredRoleId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                    >
                      {careers.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">
                    Areas of Interest
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {ALL_DOMAINS.map((domain) => {
                      const active = interests.includes(domain);
                      return (
                        <button
                          key={domain}
                          type="button"
                          onClick={() => toggleInterest(domain)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#6D4AFF] bg-[#F3EEFF] text-[#4C1D95]'
                              : 'border-[#E6E1F2] bg-white text-[#5E5676] hover:bg-[#FAF9FD]'
                          }`}
                        >
                          {active && <CheckCircle2 className="mr-1 inline h-3 w-3" />}
                          {domain}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">
                    Previous Projects & Certifications (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={projectsAndCertifications}
                    onChange={(e) => setProjectsAndCertifications(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm outline-none focus:border-[#6D4AFF]"
                    placeholder="e.g. Coursera Data Analytics Certificate, College Hackathon Web App"
                  />
                </div>

                {regError && (
                  <p className="rounded-lg bg-[#FDF2F8] px-3.5 py-2.5 text-xs font-medium text-[#9D174D]">
                    {regError}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6D4AFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B39E8]"
                >
                  <Compass className="h-4 w-4" />
                  Create Student Profile & Launch Graph
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
