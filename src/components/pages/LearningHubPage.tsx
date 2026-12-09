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
  Search,
  Youtube,
} from 'lucide-react';
import { ALL_DOMAINS, LEARNING_PLATFORMS } from '../../data/initialData';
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

type ResourceTypeFilter = 'All' | 'Course' | 'Video' | 'Docs' | 'Practice' | 'Platform';
type PricingFilter = 'All' | 'Free' | 'Paid' | 'Freemium';

interface CompactResourceCardItem {
  id: string;
  skillId?: string;
  skillName: string;
  platformName: string;
  resourceTitle: string;
  pricing: 'Free' | 'Paid' | 'Freemium';
  url: string;
  kind: Exclude<ResourceTypeFilter, 'All'>;
  domain?: SkillDomain;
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
  const [resourceType, setResourceType] = useState<ResourceTypeFilter>('All');
  const [pricingFilter, setPricingFilter] = useState<PricingFilter>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | LearningStatus>('All');
  const [showAllCards, setShowAllCards] = useState(false);

  const allSkills = useMemo(() => Object.values(graph.nodes), [graph.nodes]);

  const getEffectiveStatus = (skillId: string): LearningStatus => {
    if (progressMap[skillId]) return progressMap[skillId];
    if (student.existingSkills.some((s) => s.skillId === skillId)) return 'Completed';
    return 'Not Started';
  };

  const recommendedIds = useMemo(
    () => new Set(analysis.recommendations.slice(0, 8).map((r) => r.skill.id)),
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
    return { completed, learning, notStarted, completionPct, learningPct };
  }, [allSkills, progressMap, student.existingSkills]);

  const roleProgress = useMemo(() => {
    const reqList = targetRole.requiredSkills.filter((r) => graph.nodes[r.skillId]);
    const done = reqList.filter((r) => getEffectiveStatus(r.skillId) === 'Completed').length;
    const pct = reqList.length > 0 ? Math.round((done / reqList.length) * 100) : 0;
    return { done, total: reqList.length, pct };
  }, [targetRole, graph.nodes, progressMap, student.existingSkills]);

  const resourceItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const items: CompactResourceCardItem[] = [];

    // 1. Skill-specific resources
    if (resourceType !== 'Platform') {
      const matchingSkills = allSkills.filter((skill) => {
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
        return statusOk && scopeOk;
      });

      for (const skill of matchingSkills) {
        const skillCards: CompactResourceCardItem[] = [
          {
            id: `${skill.id}-course`,
            skillId: skill.id,
            skillName: skill.name,
            platformName: skill.resources.freeCourse.platform,
            resourceTitle: skill.resources.freeCourse.title,
            pricing: 'Free',
            url: skill.resources.freeCourse.url,
            kind: 'Course',
            domain: skill.domain,
          },
          {
            id: `${skill.id}-video`,
            skillId: skill.id,
            skillName: skill.name,
            platformName: `YouTube · ${skill.resources.youtube.channel}`,
            resourceTitle: skill.resources.youtube.title,
            pricing: 'Free',
            url: skill.resources.youtube.url,
            kind: 'Video',
            domain: skill.domain,
          },
          {
            id: `${skill.id}-docs`,
            skillId: skill.id,
            skillName: skill.name,
            platformName: 'Official Docs',
            resourceTitle: skill.resources.documentation.title,
            pricing: 'Free',
            url: skill.resources.documentation.url,
            kind: 'Docs',
            domain: skill.domain,
          },
          {
            id: `${skill.id}-practice`,
            skillId: skill.id,
            skillName: skill.name,
            platformName: 'Practice Lab',
            resourceTitle: skill.resources.practiceSite.title,
            pricing: 'Free',
            url: skill.resources.practiceSite.url,
            kind: 'Practice',
            domain: skill.domain,
          },
        ];

        for (const card of skillCards) {
          if (resourceType !== 'All' && card.kind !== resourceType) continue;
          if (pricingFilter !== 'All' && card.pricing !== pricingFilter) continue;
          if (
            q &&
            !card.skillName.toLowerCase().includes(q) &&
            !card.platformName.toLowerCase().includes(q) &&
            !card.resourceTitle.toLowerCase().includes(q)
          ) {
            continue;
          }
          items.push(card);
        }
      }
    }

    // 2. General Learning Platforms (Free, Freemium, Paid)
    if ((resourceType === 'All' || resourceType === 'Platform') && statusFilter === 'All') {
      for (const plat of LEARNING_PLATFORMS) {
        if (pricingFilter !== 'All' && plat.pricing !== pricingFilter) continue;
        if (
          q &&
          !plat.name.toLowerCase().includes(q) &&
          !plat.category.toLowerCase().includes(q) &&
          !plat.description.toLowerCase().includes(q)
        ) {
          continue;
        }
        items.push({
          id: plat.id,
          skillName: plat.category,
          platformName: plat.name,
          resourceTitle: plat.description,
          pricing: plat.pricing,
          url: plat.url,
          kind: 'Platform',
        });
      }
    }

    return items;
  }, [
    allSkills,
    search,
    filterScope,
    resourceType,
    pricingFilter,
    statusFilter,
    recommendedIds,
    careerSkillIds,
    progressMap,
    student.existingSkills,
  ]);

  const visibleItems = showAllCards ? resourceItems : resourceItems.slice(0, 18);

  const renderKindIcon = (kind: CompactResourceCardItem['kind']) => {
    switch (kind) {
      case 'Video':
        return <Youtube className="h-3.5 w-3.5 text-[#DC2626]" />;
      case 'Course':
        return <GraduationCap className="h-3.5 w-3.5 text-[#2563EB]" />;
      case 'Docs':
        return <BookOpen className="h-3.5 w-3.5 text-[#6D4AFF]" />;
      case 'Practice':
        return <Code2 className="h-3.5 w-3.5 text-[#059669]" />;
      case 'Platform':
        return <Globe className="h-3.5 w-3.5 text-[#6D4AFF]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact Header & Progress Strip */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1A1625]">Learning Hub</h1>
          <p className="mt-0.5 text-sm text-[#5E5676]">
            Curated courses, videos, practice labs, and platforms for {targetRole.title}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 shrink-0">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 80 80" className="h-12 w-12 shrink-0">
              <circle cx="40" cy="40" r="32" fill="none" stroke="#EFEBF7" strokeWidth="8" />
              <circle
                cx="40"
                cy="40"
                r="32"
                fill="none"
                stroke="#10B981"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(roleProgress.pct / 100) * 201} 201`}
                transform="rotate(-90 40 40)"
              />
              <text
                x="40"
                y="44"
                textAnchor="middle"
                className="fill-[#1A1625] font-mono text-xs font-bold"
              >
                {roleProgress.pct}%
              </text>
            </svg>
            <div className="text-xs space-y-0.5">
              <div className="font-semibold text-[#1A1625]">
                {roleProgress.done}/{roleProgress.total} Goal Skills
              </div>
              <div className="flex items-center gap-3 text-[#5E5676]">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-[#10B981]" />
                  {progressStats.completed} Done
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3 text-[#2563EB]" />
                  {progressStats.learning} Learning
                </span>
                <span className="inline-flex items-center gap-1">
                  <CircleDashed className="h-3 w-3 text-[#9E95B8]" />
                  {progressStats.notStarted} Left
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E7699]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills or platforms..."
              className="w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#6D4AFF]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={filterScope}
              onChange={(e) =>
                setFilterScope(e.target.value as 'Recommended' | 'Career' | 'All' | SkillDomain)
              }
              className="w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm outline-none focus:border-[#6D4AFF]"
            >
              <option value="Recommended">Recommended Skills</option>
              <option value="Career">{targetRole.title} Skills</option>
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
              className="w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm outline-none focus:border-[#6D4AFF]"
            >
              <option value="All">All Progress</option>
              <option value="Not Started">Not Started</option>
              <option value="Currently Learning">Learning</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex flex-wrap gap-1 rounded-xl bg-[#F3F0FA] p-1 text-xs font-semibold">
            {(['All', 'Course', 'Video', 'Docs', 'Practice', 'Platform'] as ResourceTypeFilter[]).map(
              (type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setResourceType(type)}
                  className={`rounded-lg px-3 py-1 transition-colors whitespace-nowrap ${
                    resourceType === type
                      ? 'bg-white text-[#1A1625] shadow-sm'
                      : 'text-[#5E5676] hover:text-[#1A1625]'
                  }`}
                >
                  {type === 'All' ? 'All Types' : type === 'Platform' ? 'Platforms' : `${type}s`}
                </button>
              )
            )}
          </div>

          <div className="inline-flex rounded-xl bg-[#F3F0FA] p-1 text-xs font-semibold">
            {(['All', 'Free', 'Freemium', 'Paid'] as PricingFilter[]).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setPricingFilter(tier)}
                className={`rounded-lg px-3 py-1 transition-colors whitespace-nowrap ${
                  pricingFilter === tier
                    ? 'bg-white text-[#1A1625] shadow-sm'
                    : 'text-[#5E5676] hover:text-[#1A1625]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Compact Resource Cards */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const status = item.skillId ? getEffectiveStatus(item.skillId) : null;
            return (
              <article
                key={item.id}
                className="rounded-xl border border-[#E6E1F2] bg-white p-4 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D4AFF] truncate">
                      {renderKindIcon(item.kind)}
                      <span className="truncate">{item.skillName}</span>
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-semibold shrink-0 ${
                        item.pricing === 'Free'
                          ? 'bg-[#ECFDF5] text-[#065F46]'
                          : item.pricing === 'Paid'
                          ? 'bg-[#FDF2F8] text-[#9D174D]'
                          : 'bg-[#EFF6FF] text-[#1E40AF]'
                      }`}
                    >
                      {item.pricing}
                    </span>
                  </div>

                  <div className="text-xs font-medium text-[#6B6482] truncate">
                    {item.platformName}
                  </div>

                  <h3 className="line-clamp-2 font-display text-sm font-bold text-[#1A1625] leading-snug">
                    {item.resourceTitle}
                  </h3>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#EFEBF7] pt-2.5">
                  {item.skillId && status ? (
                    <select
                      aria-label={`Progress for ${item.skillName}`}
                      value={status}
                      onChange={(e) =>
                        onUpdateProgress(item.skillId!, e.target.value as LearningStatus)
                      }
                      className="rounded-lg border border-[#DED8EC] bg-[#FAF9FD] px-2 py-1 text-[11px] font-semibold text-[#1A1625]"
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="Currently Learning">Learning</option>
                      <option value="Completed">Completed</option>
                    </select>
                  ) : (
                    <span className="text-[11px] text-[#6B6482]">Learning Platform</span>
                  )}

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#6D4AFF] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5B39E8] shrink-0"
                  >
                    Visit
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {resourceItems.length === 0 && (
          <div className="rounded-2xl border border-[#E6E1F2] bg-white p-8 text-center text-sm text-[#6B6482]">
            No learning resources match your current filters.
          </div>
        )}

        {resourceItems.length > 18 && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllCards((v) => !v)}
              className="rounded-xl border border-[#DCD4F4] bg-white px-4 py-2 text-xs font-semibold text-[#4C1D95] hover:bg-[#F3EEFF]"
            >
              {showAllCards
                ? 'Show Fewer Resources'
                : `Show All ${resourceItems.length} Resources`}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
