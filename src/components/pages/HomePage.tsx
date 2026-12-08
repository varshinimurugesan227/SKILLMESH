import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  GitBranch,
  Layers,
  Network,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ALL_DOMAINS } from '../../data/initialData';
import { evaluateRoleAgainstStudent } from '../../engine/graphAlgorithms';
import {
  CareerRole,
  CentralizedSkillGraph,
  LearningStatus,
  ProficiencyLevel,
  SkillDomain,
  StudentProfile,
  StudentSkillEntry,
} from '../../types/skillmesh';

interface HomePageProps {
  student: StudentProfile;
  careers: CareerRole[];
  graph: CentralizedSkillGraph;
  progressMap: Record<string, LearningStatus>;
  onSaveProfile: (updated: StudentProfile) => void;
  onGenerateCareerPath: () => void;
}

export function HomePage({
  student,
  careers,
  graph,
  progressMap,
  onSaveProfile,
  onGenerateCareerPath,
}: HomePageProps) {
  const allSkills = useMemo(
    () => Object.values(graph.nodes).sort((a, b) => a.name.localeCompare(b.name)),
    [graph.nodes]
  );

  const [skillQuery, setSkillQuery] = useState('');
  const [selectedAddSkillId, setSelectedAddSkillId] = useState<string>(() => {
    const firstNotOwned = allSkills.find(
      (s) => !student.existingSkills.some((e) => e.skillId === s.id)
    );
    return firstNotOwned?.id || allSkills[0]?.id || 'python';
  });
  const [selectedAddProf, setSelectedAddProf] = useState<ProficiencyLevel>('Intermediate');

  const [domainFilter, setDomainFilter] = useState<'All' | SkillDomain>(student.targetDomain);

  const filteredAddSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    const owned = new Set(student.existingSkills.map((s) => s.skillId));
    return allSkills.filter((s) => {
      if (owned.has(s.id)) return false;
      return !q || s.name.toLowerCase().includes(q) || s.domain.toLowerCase().includes(q);
    });
  }, [allSkills, student.existingSkills, skillQuery]);

  const effectiveAddSkillId = useMemo(() => {
    if (filteredAddSkills.some((s) => s.id === selectedAddSkillId)) return selectedAddSkillId;
    return filteredAddSkills[0]?.id || '';
  }, [filteredAddSkills, selectedAddSkillId]);

  const domainRoles = useMemo(() => {
    if (domainFilter === 'All') return careers;
    const matches = careers.filter((c) => c.domain === domainFilter);
    return matches.length > 0 ? matches : careers;
  }, [careers, domainFilter]);

  const activeTargetRole = useMemo(
    () => careers.find((c) => c.id === student.desiredRoleId) || careers[0],
    [careers, student.desiredRoleId]
  );

  const liveEval = useMemo(() => {
    if (!activeTargetRole) return null;
    return evaluateRoleAgainstStudent(student, activeTargetRole, graph, progressMap);
  }, [student, activeTargetRole, graph, progressMap]);

  const handleAddSkill = () => {
    if (!effectiveAddSkillId) return;
    if (student.existingSkills.some((s) => s.skillId === effectiveAddSkillId)) return;
    const nextSkills: StudentSkillEntry[] = [
      ...student.existingSkills,
      { skillId: effectiveAddSkillId, proficiency: selectedAddProf },
    ];
    onSaveProfile({ ...student, existingSkills: nextSkills });
    setSkillQuery('');
  };

  const handleProficiencyChange = (skillId: string, proficiency: ProficiencyLevel) => {
    const nextSkills = student.existingSkills.map((s) =>
      s.skillId === skillId ? { ...s, proficiency } : s
    );
    onSaveProfile({ ...student, existingSkills: nextSkills });
  };

  const handleRemoveSkill = (skillId: string) => {
    const nextSkills = student.existingSkills.filter((s) => s.skillId !== skillId);
    onSaveProfile({ ...student, existingSkills: nextSkills });
  };

  const handleSelectDomain = (value: 'All' | SkillDomain) => {
    setDomainFilter(value);
    if (value !== 'All') {
      const firstRoleInDomain = careers.find((c) => c.domain === value);
      if (firstRoleInDomain && activeTargetRole?.domain !== value) {
        onSaveProfile({
          ...student,
          targetDomain: value,
          desiredRoleId: firstRoleInDomain.id,
        });
      }
    }
  };

  const handleSelectRole = (roleId: string) => {
    const role = careers.find((c) => c.id === roleId);
    if (!role) return;
    setDomainFilter(role.domain);
    onSaveProfile({
      ...student,
      targetDomain: role.domain,
      desiredRoleId: role.id,
    });
  };

  const handleApplyDataScientistPreset = () => {
    onSaveProfile({
      ...student,
      existingSkills: [
        { skillId: 'python', proficiency: 'Intermediate' },
        { skillId: 'sql', proficiency: 'Beginner' },
        { skillId: 'excel', proficiency: 'Advanced' },
      ],
      targetDomain: 'Data Science',
      desiredRoleId: 'data-scientist',
    });
    setDomainFilter('Data Science');
  };

  return (
    <div className="space-y-8">
      {/* Focused Student Welcome Header */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#6D4AFF]">
            Welcome, {student.fullName} · {student.collegeName}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#1A1625] sm:text-3xl [text-wrap:balance]">
            Tell us what you know and where you want to go.
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#5E5676]">
            Enter your existing skills with your current proficiency level, pick your target career
            role, and generate a step-by-step personalized career roadmap.
          </p>
        </div>

        <button
          type="button"
          onClick={handleApplyDataScientistPreset}
          className="self-start rounded-xl border border-[#DCD4F4] bg-white px-3.5 py-2 text-xs font-semibold text-[#4C1D95] transition-colors hover:bg-[#F3EEFF] whitespace-nowrap shrink-0"
        >
          Try Data Scientist Example
        </button>
      </section>

      {/* Main Two-Column Career Planning Setup */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Left: Existing Skills & Proficiency */}
        <div className="lg:col-span-6 rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#EFEBF7] pb-3.5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1A1625]">
                  1. Your Existing Skills
                </h2>
                <p className="mt-0.5 text-xs text-[#6B6482]">
                  Add every skill you already know so your roadmap starts from the right place.
                </p>
              </div>
              <span className="font-mono text-sm font-bold text-[#6D4AFF] tabular-nums">
                {student.existingSkills.length} added
              </span>
            </div>

            {/* Add Skill Controls */}
            <div className="mt-4 space-y-2.5 rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-3.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7E7699]" />
                <input
                  type="text"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder="Search skill to add (Python, SQL, Figma, React, Statistics...)"
                  className="w-full rounded-lg border border-[#DED8EC] bg-white py-2 pl-8 pr-3 text-xs text-[#1A1625] outline-none focus:border-[#6D4AFF]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  value={effectiveAddSkillId}
                  onChange={(e) => setSelectedAddSkillId(e.target.value)}
                  className="min-w-[180px] flex-1 rounded-lg border border-[#DED8EC] bg-white px-3 py-2 text-xs text-[#1A1625] outline-none focus:border-[#6D4AFF]"
                >
                  {filteredAddSkills.length === 0 ? (
                    <option value="">All matching skills already added</option>
                  ) : (
                    filteredAddSkills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.domain})
                      </option>
                    ))
                  )}
                </select>

                <select
                  value={selectedAddProf}
                  onChange={(e) => setSelectedAddProf(e.target.value as ProficiencyLevel)}
                  className="rounded-lg border border-[#DED8EC] bg-white px-3 py-2 text-xs text-[#1A1625] outline-none focus:border-[#6D4AFF]"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>

                <button
                  type="button"
                  disabled={!effectiveAddSkillId}
                  onClick={handleAddSkill}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5B39E8] disabled:opacity-45 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>

            {/* Existing Skills List */}
            <div className="mt-4 max-h-[310px] divide-y divide-[#F4F1FA] overflow-y-auto pr-1">
              {student.existingSkills.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#6B6482]">
                  No existing skills added yet. Add at least one skill above to build your starting
                  foundation.
                </p>
              ) : (
                student.existingSkills.map((entry) => {
                  const node = graph.nodes[entry.skillId];
                  if (!node) return null;
                  return (
                    <div
                      key={entry.skillId}
                      className="flex items-center justify-between gap-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1A1625] truncate">{node.name}</div>
                        <div className="text-[11px] text-[#6B6482] truncate">{node.domain}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label={`Proficiency for ${node.name}`}
                          value={entry.proficiency}
                          onChange={(e) =>
                            handleProficiencyChange(
                              entry.skillId,
                              e.target.value as ProficiencyLevel
                            )
                          }
                          className="rounded-lg border border-[#DED8EC] bg-[#FAF9FD] px-2.5 py-1.5 text-xs font-medium text-[#1A1625] outline-none focus:border-[#6D4AFF]"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(entry.skillId)}
                          className="rounded-lg p-1.5 text-[#9D174D] hover:bg-[#FDF2F8]"
                          aria-label={`Remove ${node.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-4 border-t border-[#EFEBF7] pt-3 text-xs text-[#5E5676]">
            Updating your skills or proficiency automatically recalculates your compatibility score,
            skill rankings, and learning sequence.
          </div>
        </div>

        {/* Right: Target Domain & Job Selection + Generate CTA */}
        <div className="lg:col-span-6 rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-[#EFEBF7] pb-3.5">
              <h2 className="font-display text-lg font-bold text-[#1A1625]">
                2. Target Domain & Job Role
              </h2>
              <p className="mt-0.5 text-xs text-[#6B6482]">
                Choose your career goal from {careers.length} structured roles across 10 domains.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#433C59]">
                  Target Domain
                </label>
                <select
                  value={domainFilter}
                  onChange={(e) => handleSelectDomain(e.target.value as 'All' | SkillDomain)}
                  className="mt-1.5 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2.5 text-sm text-[#1A1625] outline-none focus:border-[#6D4AFF]"
                >
                  <option value="All">All Domains ({careers.length} roles)</option>
                  {ALL_DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#433C59]">
                  Target Job Role
                </label>
                <select
                  value={activeTargetRole?.id || ''}
                  onChange={(e) => handleSelectRole(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2.5 text-sm text-[#1A1625] outline-none focus:border-[#6D4AFF]"
                >
                  {domainRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Selected Career Preview Card */}
            {activeTargetRole && liveEval && (
              <div className="rounded-xl border border-[#E6E1F2] bg-[#FAF9FD] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#6D4AFF]">
                      {activeTargetRole.domain} · {activeTargetRole.avgSalaryRange}
                    </div>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-[#1A1625]">
                      {activeTargetRole.title}
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-2xl font-bold text-[#059669] tabular-nums">
                      {liveEval.percentage}%
                    </div>
                    <div className="text-[11px] text-[#6B6482]">Current Match</div>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#524A6B]">
                  {activeTargetRole.description}
                </p>

                <div className="border-t border-[#EFEBF7] pt-3">
                  <div className="text-[11px] font-semibold text-[#433C59]">
                    Required Core Skills ({activeTargetRole.requiredSkills.length})
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                    {activeTargetRole.requiredSkills.map((req) => {
                      const node = graph.nodes[req.skillId];
                      if (!node) return null;
                      const isMet = liveEval.matchedSkills.some((m) => m.skill.id === req.skillId);
                      const needsImp = liveEval.improvementNeededSkills.some(
                        (i) => i.skill.id === req.skillId
                      );
                      return (
                        <span
                          key={req.skillId}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                            isMet
                              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                              : needsImp
                              ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                              : 'border-[#E6E1F2] bg-white text-[#433C59]'
                          }`}
                        >
                          {isMet && <CheckCircle2 className="h-3 w-3" />}
                          {node.name} ({req.requiredProficiency})
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-[#EFEBF7] pt-5">
            <button
              type="button"
              onClick={onGenerateCareerPath}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6D4AFF] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5B39E8]"
            >
              <Compass className="h-4 w-4" />
              Generate My Career Path
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Plain-Language Overview of the 3 Powering Graph Modules */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3EEFF] text-[#6D4AFF]">
              <Network className="h-4 w-4" />
            </div>
            <h3 className="font-display text-sm font-bold text-[#1A1625]">
              1. Skill Graph & Similarity
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#5E5676]">
            Connects {Object.keys(graph.nodes).length} skills across 10 domains using TF-IDF
            Cosine Similarity ({graph.edges.length} links) and prerequisite rules.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
              <Layers className="h-4 w-4" />
            </div>
            <h3 className="font-display text-sm font-bold text-[#1A1625]">
              2. Personalized Priority Ranking
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#5E5676]">
            Personalized PageRank evaluates your existing skills and proficiency gaps to prioritize
            what you should learn next.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#059669]">
              <GitBranch className="h-4 w-4" />
            </div>
            <h3 className="font-display text-sm font-bold text-[#1A1625]">
              3. BFS Learning Sequence
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#5E5676]">
            Queue-based Breadth-First Search finds valid, prerequisite-safe paths from your
            starting skills to your target career goal.
          </p>
        </div>
      </section>
    </div>
  );
}
