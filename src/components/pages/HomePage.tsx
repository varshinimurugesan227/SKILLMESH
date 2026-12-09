import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Plus,
  Search,
  Sparkles,
  Target,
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

  const firstName = student.fullName.split(' ')[0] || student.fullName;

  return (
    <div className="space-y-6">
      {/* Welcome Row */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A1625]">
            Welcome, {firstName}
          </h1>
          <p className="mt-1 text-sm text-[#5E5676]">
            Add your skills and pick a target career to build your roadmap.
          </p>
        </div>

        <button
          type="button"
          onClick={handleApplyDataScientistPreset}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#DCD4F4] bg-white px-3.5 py-2 text-xs font-semibold text-[#4C1D95] transition-colors hover:bg-[#F3EEFF] whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#6D4AFF]" />
          Load Data Scientist Example
        </button>
      </section>

      {/* Essential Dashboard Grid: Current Skills + Target Career & Match */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Current Skills */}
        <div className="lg:col-span-6 rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-[#EFEBF7] pb-3">
            <h2 className="font-display text-base font-bold text-[#1A1625]">Current Skills</h2>
            <span className="font-mono text-xs font-semibold text-[#6D4AFF] tabular-nums">
              {student.existingSkills.length} added
            </span>
          </div>

          <div className="mt-4 space-y-2 rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7E7699]" />
              <input
                type="text"
                value={skillQuery}
                onChange={(e) => setSkillQuery(e.target.value)}
                placeholder="Search skills..."
                className="w-full rounded-lg border border-[#DED8EC] bg-white py-2 pl-8 pr-3 text-xs text-[#1A1625] outline-none focus:border-[#6D4AFF]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={effectiveAddSkillId}
                onChange={(e) => setSelectedAddSkillId(e.target.value)}
                className="min-w-[170px] flex-1 rounded-lg border border-[#DED8EC] bg-white px-3 py-2 text-xs text-[#1A1625] outline-none focus:border-[#6D4AFF]"
              >
                {filteredAddSkills.length === 0 ? (
                  <option value="">All matching skills added</option>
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
                className="inline-flex items-center gap-1 rounded-lg bg-[#6D4AFF] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5B39E8] disabled:opacity-45 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          <div className="mt-3 max-h-[280px] divide-y divide-[#F4F1FA] overflow-y-auto pr-1">
            {student.existingSkills.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#6B6482]">
                Add a skill above to get started.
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
                    <span className="font-semibold text-[#1A1625] truncate">{node.name}</span>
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
                        className="rounded-lg border border-[#DED8EC] bg-[#FAF9FD] px-2.5 py-1 text-xs font-medium text-[#1A1625] outline-none focus:border-[#6D4AFF]"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(entry.skillId)}
                        className="rounded-lg p-1 text-[#9D174D] hover:bg-[#FDF2F8]"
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

        {/* Target Career + Skill Match + Primary CTA */}
        <div className="lg:col-span-6 rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFEBF7] pb-3">
              <h2 className="font-display text-base font-bold text-[#1A1625] flex items-center gap-2">
                <Target className="h-4 w-4 text-[#6D4AFF]" />
                Target Career
              </h2>
              {activeTargetRole && (
                <span className="text-xs font-medium text-[#6B6482]">
                  {activeTargetRole.domain}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#433C59]">Domain</label>
                <select
                  value={domainFilter}
                  onChange={(e) => handleSelectDomain(e.target.value as 'All' | SkillDomain)}
                  className="mt-1.5 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm text-[#1A1625] outline-none focus:border-[#6D4AFF]"
                >
                  <option value="All">All Domains</option>
                  {ALL_DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#433C59]">Job Role</label>
                <select
                  value={activeTargetRole?.id || ''}
                  onChange={(e) => handleSelectRole(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm text-[#1A1625] outline-none focus:border-[#6D4AFF]"
                >
                  {domainRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activeTargetRole && liveEval && (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-5">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#6D4AFF]">Selected Goal</div>
                  <div className="mt-0.5 font-display text-xl font-bold text-[#1A1625] truncate">
                    {activeTargetRole.title}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-3xl font-bold text-[#059669] tabular-nums">
                    {liveEval.percentage}%
                  </div>
                  <div className="text-xs font-medium text-[#5E5676]">Skill Match</div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onGenerateCareerPath}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6D4AFF] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5B39E8]"
          >
            <Compass className="h-4 w-4" />
            Generate Career Path
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
