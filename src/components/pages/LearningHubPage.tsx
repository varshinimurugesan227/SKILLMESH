import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  CircleDashed,
  Clock,
  Code2,
  ExternalLink,
  Globe,
  GraduationCap,
  Lightbulb,
  Search,
  Youtube,
} from 'lucide-react';
import { ALL_DOMAINS, DOMAIN_STYLE_MAP, LEARNING_PLATFORMS } from '../../data/initialData';
import {
  CareerRole,
  CentralizedSkillGraph,
  LearningStatus,
  Module2AnalysisResult,
  SkillDomain,
  StudentProfile,
} from '../../types/skillmesh';

interface LearningHubPageProps {
  graph: CentralizedSkillGraph;
  student: StudentProfile;
  targetRole: CareerRole;
  analysis: Module2AnalysisResult;
  progressMap: Record<string, LearningStatus>;
  onUpdateProgress: (skillId: string, status: LearningStatus) => void;
}

export function LearningHubPage({
  graph,
  student,
  targetRole,
  analysis,
  progressMap,
  onUpdateProgress,
}: LearningHubPageProps) {
  const [search, setSearch] = useState('');
  const [filterScope, setFilterScope] = useState<'Recommended' | 'Career' | 'All' | SkillDomain>(
    'Recommended'
  );
  const [statusFilter, setStatusFilter] = useState<'All' | LearningStatus>('All');
  const [platformPricing, setPlatformPricing] = useState<'All' | 'Free' | 'Paid' | 'Freemium'>('All');

  const allSkills = useMemo(() => Object.values(graph.nodes), [graph.nodes]);

  const getEffectiveStatus = (skillId: string): LearningStatus => {
    if (progressMap[skillId]) return progressMap[skillId];
    if (student.existingSkills.some((s) => s.skillId === skillId)) return 'Completed';
    return 'Not Started';
  };

  const recommendedIds = useMemo(
    () => new Set(analysis.recommendations.slice(0, 10).map((r) => r.skill.id)),
    [analysis.recommendations]
  );

  const careerSkillIds = useMemo(
    () =>
      new Set([
        ...targetRole.requiredSkills.map((r) => r.skillId),
        ...targetRole.preferredSkills.map((p) => p.skillId),
      ]),
    [targetRole]
  );

  const progressStats = useMemo(() => {
    let completed = 0;
    let learning = 0;
    let notStarted = 0;
    for (const s of allSkills) {
      const st = getEffectiveStatus(s.id);
      if (st === 'Completed') completed++;
      else if (st === 'Currently Learning') learning++;
      else notStarted++;
    }
    const completionPct = allSkills.length > 0 ? Math.round((completed / allSkills.length) * 100) : 0;
    const learningPct = allSkills.length > 0 ? Math.round((learning / allSkills.length) * 100) : 0;
    return { completed, learning, notStarted, total: allSkills.length, completionPct, learningPct };
  }, [allSkills, progressMap, student.existingSkills]);

  const roleProgress = useMemo(() => {
    const reqList = targetRole.requiredSkills.filter((r) => graph.nodes[r.skillId]);
    const done = reqList.filter((r) => getEffectiveStatus(r.skillId) === 'Completed').length;
    const pct = reqList.length > 0 ? Math.round((done / reqList.length) * 100) : 0;
    return { done, total: reqList.length, pct };
  }, [targetRole, graph.nodes, progressMap, student.existingSkills]);

  const filteredSkills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allSkills.filter((skill) => {
      const st = getEffectiveStatus(skill.id);
      const statusOk = statusFilter === 'All' || st === statusFilter;
      const scopeOk =
        filterScope === 'All'
          ? true
          : filterScope === 'Recommended'
          ? recommendedIds.has(skill.id) || careerSkillIds.has(skill.id)
          : filterScope === 'Career'
          ? careerSkillIds.has(skill.id)
          : skill.domain === filterScope;
      const qOk =
        !q ||
        skill.name.toLowerCase().includes(q) ||
        skill.domain.toLowerCase().includes(q) ||
        skill.resources.projectIdea.toLowerCase().includes(q);
      return statusOk && scopeOk && qOk;
    });
  }, [
    allSkills,
    search,
    filterScope,
    statusFilter,
    recommendedIds,
    careerSkillIds,
    progressMap,
    student.existingSkills,
  ]);

  const filteredPlatforms = useMemo(() => {
    if (platformPricing === 'All') return LEARNING_PLATFORMS;
    return LEARNING_PLATFORMS.filter((p) => p.pricing === platformPricing);
  }, [platformPricing]);

  return (
    <div className="space-y-8">
      {/* Top Row: Learning Hub Intro + Live Progress Summary */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-[#6D4AFF]">
              Learning Hub · Resources, Projects & Progress
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#1A1625]">
              Learn Skills & Track Your Progress
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5E5676]">
              Access curated video tutorials, free and paid learning platforms, official
              documentation, coding practice sites, and hands-on projects linked to your{' '}
              <span className="font-semibold text-[#1A1625]">{targetRole.title}</span> roadmap.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-4 border-t border-[#EFEBF7] pt-4">
            <div>
              <div className="text-xs text-[#6B6482]">Goal Skills Done</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-[#059669] tabular-nums">
                {roleProgress.done}/{roleProgress.total}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B6482]">In Progress</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
                {progressStats.learning}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B6482]">Total Mastered</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-[#6D4AFF] tabular-nums">
                {progressStats.completed}
              </div>
            </div>
          </div>
        </div>

        {/* Visual Progress Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm flex items-center gap-6">
          <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0">
            <circle cx="60" cy="60" r="46" fill="none" stroke="#EFEBF7" strokeWidth="13" />
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="13"
              strokeDasharray={`${
                ((progressStats.completionPct + progressStats.learningPct) / 100) * 289
              } 289`}
              transform="rotate(-90 60 60)"
            />
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="#10B981"
              strokeWidth="13"
              strokeDasharray={`${(progressStats.completionPct / 100) * 289} 289`}
              transform="rotate(-90 60 60)"
            />
            <text
              x="60"
              y="58"
              textAnchor="middle"
              className="fill-[#1A1625] font-mono text-lg font-bold"
            >
              {roleProgress.pct}%
            </text>
            <text x="60" y="74" textAnchor="middle" className="fill-[#6B6482] text-[10px]">
              Role Ready
            </text>
          </svg>

          <div className="space-y-2 text-xs flex-1">
            <div className="font-display text-sm font-bold text-[#1A1625]">
              Learning Progress
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#065F46]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                Completed
              </span>
              <span className="font-mono font-bold tabular-nums">{progressStats.completed}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#1E40AF]">
                <Clock className="h-3.5 w-3.5 text-[#3B82F6]" />
                Currently Learning
              </span>
              <span className="font-mono font-bold tabular-nums">{progressStats.learning}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#5E5676]">
                <CircleDashed className="h-3.5 w-3.5 text-[#9E95B8]" />
                Not Started
              </span>
              <span className="font-mono font-bold tabular-nums">{progressStats.notStarted}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Free & Paid Verified Learning Platforms */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#EFEBF7] pb-3.5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1625] flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#6D4AFF]" />
              Verified Learning Platforms (Free & Paid)
            </h2>
            <p className="mt-0.5 text-xs text-[#5E5676]">
              Trusted external platforms for guided courses, certificates, and interactive coding.
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-[#F3F0FA] p-1 text-xs font-semibold shrink-0 self-start">
            {(['All', 'Free', 'Freemium', 'Paid'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setPlatformPricing(tier)}
                className={`rounded-lg px-3 py-1.5 transition-colors whitespace-nowrap ${
                  platformPricing === tier
                    ? 'bg-white text-[#1A1625] shadow-sm'
                    : 'text-[#5E5676]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filteredPlatforms.map((plat) => (
            <a
              key={plat.id}
              href={plat.url}
              target="_blank"
              rel="noreferrer"
              className="group rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-4 flex flex-col justify-between hover:border-[#6D4AFF] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-[#6D4AFF]">{plat.pricing}</span>
                  <span className="text-[#6B6482] truncate">{plat.category}</span>
                </div>
                <div className="mt-1 font-display text-base font-bold text-[#1A1625] flex items-center justify-between">
                  <span>{plat.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#7E7699] group-hover:text-[#6D4AFF]" />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#524A6B]">{plat.description}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Skill Learning Cards & Progress Controls */}
      <section className="space-y-4">
        <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E7699]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tutorials, skills, or project ideas..."
              className="w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#6D4AFF]"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={filterScope}
              onChange={(e) =>
                setFilterScope(e.target.value as 'Recommended' | 'Career' | 'All' | SkillDomain)
              }
              className="w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2.5 text-sm outline-none focus:border-[#6D4AFF]"
            >
              <option value="Recommended">Recommended & Career Roadmap Skills</option>
              <option value="Career">Required & Preferred for {targetRole.title}</option>
              <option value="All">All Skills ({allSkills.length})</option>
              {ALL_DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | LearningStatus)}
              className="w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2.5 text-sm outline-none focus:border-[#6D4AFF]"
            >
              <option value="All">All Progress Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="Currently Learning">Currently Learning</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredSkills.map((skill) => {
            const currentStatus = getEffectiveStatus(skill.id);
            const domainStyle = DOMAIN_STYLE_MAP[skill.domain];
            return (
              <article
                key={skill.id}
                className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEBF7] pb-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold" style={{ color: domainStyle.text }}>
                        {skill.domain}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#6B6482]">{skill.level}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#1A1625]">
                      {skill.name}
                    </h3>
                  </div>

                  {/* Inline Learning Progress Toggle */}
                  <div className="inline-flex rounded-xl bg-[#F3F0FA] p-1 text-[11px] font-semibold shrink-0">
                    {(['Not Started', 'Currently Learning', 'Completed'] as LearningStatus[]).map(
                      (st) => {
                        const active = currentStatus === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => onUpdateProgress(skill.id, st)}
                            className={`rounded-lg px-2.5 py-1 transition-colors whitespace-nowrap ${
                              active
                                ? st === 'Completed'
                                  ? 'bg-[#059669] text-white shadow-sm'
                                  : st === 'Currently Learning'
                                  ? 'bg-[#2563EB] text-white shadow-sm'
                                  : 'bg-white text-[#1A1625] shadow-sm'
                                : 'text-[#5E5676] hover:text-[#1A1625]'
                            }`}
                          >
                            {st === 'Currently Learning' ? 'Learning' : st}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#524A6B]">{skill.description}</p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                  <a
                    href={skill.resources.youtube.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-3 py-2.5 hover:border-[#6D4AFF]"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 font-semibold text-[#1A1625]">
                        <Youtube className="h-3.5 w-3.5 text-[#DC2626]" />
                        Video Tutorial
                      </div>
                      <div className="mt-0.5 truncate text-[#5E5676]">
                        {skill.resources.youtube.title}
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6D4AFF]" />
                  </a>

                  <a
                    href={skill.resources.freeCourse.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-3 py-2.5 hover:border-[#6D4AFF]"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 font-semibold text-[#1A1625]">
                        <GraduationCap className="h-3.5 w-3.5 text-[#2563EB]" />
                        Course ({skill.resources.freeCourse.platform})
                      </div>
                      <div className="mt-0.5 truncate text-[#5E5676]">
                        {skill.resources.freeCourse.title}
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6D4AFF]" />
                  </a>

                  <a
                    href={skill.resources.documentation.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-3 py-2.5 hover:border-[#6D4AFF]"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 font-semibold text-[#1A1625]">
                        <BookOpen className="h-3.5 w-3.5 text-[#6D4AFF]" />
                        Documentation
                      </div>
                      <div className="mt-0.5 truncate text-[#5E5676]">
                        {skill.resources.documentation.title}
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6D4AFF]" />
                  </a>

                  <a
                    href={skill.resources.practiceSite.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-3 py-2.5 hover:border-[#6D4AFF]"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 font-semibold text-[#1A1625]">
                        <Code2 className="h-3.5 w-3.5 text-[#059669]" />
                        Practice Site
                      </div>
                      <div className="mt-0.5 truncate text-[#5E5676]">
                        {skill.resources.practiceSite.title}
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6D4AFF]" />
                  </a>
                </div>

                <div className="flex items-start gap-2 rounded-xl bg-[#F5F2FF] px-3.5 py-2.5 text-xs text-[#4C1D95]">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#6D4AFF]" />
                  <div>
                    <span className="font-semibold">Project Recommendation: </span>
                    {skill.resources.projectIdea}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
