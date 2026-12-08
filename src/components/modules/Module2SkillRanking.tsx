import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpCircle,
  CheckCircle2,
  Compass,
  GitBranch,
  Layers,
  TrendingUp,
} from 'lucide-react';
import {
  CareerRole,
  CentralizedSkillGraph,
  Module2AnalysisResult,
  StudentProfile,
} from '../../types/skillmesh';

interface Module2SkillRankingProps {
  graph: CentralizedSkillGraph;
  student: StudentProfile;
  targetRole: CareerRole;
  analysis: Module2AnalysisResult;
  onExploreSkillInBFS: (skillId: string) => void;
  onSelectAlternativeRole: (role: CareerRole) => void;
  onStartLearningSkill: (skillId: string) => void;
}

const PRIORITY_STYLES: Record<
  'Critical' | 'High' | 'Medium' | 'Exploratory',
  { bg: string; text: string }
> = {
  Critical: { bg: '#FDF2F8', text: '#9D174D' },
  High: { bg: '#F3EEFF', text: '#5B21B6' },
  Medium: { bg: '#EFF6FF', text: '#1E40AF' },
  Exploratory: { bg: '#F4F4F6', text: '#4B5563' },
};

export function Module2SkillRanking({
  graph,
  student,
  targetRole,
  analysis,
  onExploreSkillInBFS,
  onSelectAlternativeRole,
  onStartLearningSkill,
}: Module2SkillRankingProps) {
  const {
    compatibilityPercentage,
    existingMatchedSkills,
    skillsRequiringImprovement,
    missingRequiredSkills,
    recommendations,
    alternativeCareers,
  } = analysis;

  return (
    <div className="space-y-6">
      {/* Header & Compatibility Summary */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold text-[#6D4AFF]">
            Module 2 · Personalized PageRank (PPR) & Career Database Requirements
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-[#1A1625]">
            Personalized Skill Ranking and Prioritization
          </h2>
          <p className="mt-1.5 text-sm text-[#5E5676]">
            Comparing <span className="font-semibold text-[#1A1625]">{student.fullName}</span>’s
            profile against <span className="font-semibold text-[#1A1625]">{targetRole.title}</span>{' '}
            requirements from the Career Database using Personalized PageRank (
            <span className="font-mono">d = 0.85</span>) over {Object.keys(graph.nodes).length}{' '}
            nodes and {graph.edges.length} edges from Module 1.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#EFEBF7] pt-4 sm:grid-cols-4">
            <div>
              <div className="text-xs text-[#6B6482]">Existing Skills</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-[#059669]">
                {existingMatchedSkills.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B6482]">Needs Improvement</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-[#D97706]">
                {skillsRequiringImprovement.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B6482]">Missing Core Skills</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-[#BE185D]">
                {missingRequiredSkills.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B6482]">Ranked Candidates</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-[#6D4AFF]">
                {recommendations.length}
              </div>
            </div>
          </div>
        </div>

        {/* Compatibility Percentage Card */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#5E5676]">Skill Compatibility</div>
            <div className="mt-1 font-display text-4xl font-bold tabular-nums text-[#1A1625]">
              {compatibilityPercentage}%
            </div>
            <p className="mt-1.5 text-xs text-[#5E5676]">
              Role: <span className="font-semibold text-[#1A1625]">{targetRole.title}</span>
              <br />
              Domain: {targetRole.domain}
            </p>
          </div>
          <svg viewBox="0 0 100 100" className="h-24 w-24 shrink-0">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#EFEBF8" strokeWidth="10" />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#6D4AFF"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(compatibilityPercentage / 100) * 251.2} 251.2`}
              transform="rotate(-90 50 50)"
            />
          </svg>
        </div>
      </section>

      {/* Target Career Requirements Summary from Career Database */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEBF7] pb-3">
          <h3 className="font-display text-base font-bold text-[#1A1625]">
            Target Career Requirements: {targetRole.title}
          </h3>
          <span className="text-xs text-[#6B6482]">
            {targetRole.requiredSkills.length} Required · {targetRole.preferredSkills.length}{' '}
            Preferred
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {targetRole.requiredSkills.map((req) => {
            const node = graph.nodes[req.skillId];
            if (!node) return null;
            const existing = student.existingSkills.find((s) => s.skillId === req.skillId);
            const imp = skillsRequiringImprovement.find((i) => i.skill.id === req.skillId);
            const statusText = imp
              ? `Upgrade: ${imp.currentProficiency} → ${imp.requiredProficiency}`
              : existing
              ? `Met (${existing.proficiency})`
              : `Missing (Need ${req.requiredProficiency})`;
            const statusColor = imp
              ? 'text-[#B45309]'
              : existing
              ? 'text-[#059669]'
              : 'text-[#BE185D]';
            return (
              <div
                key={req.skillId}
                className="flex items-center justify-between rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-3 py-2 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <div className="font-semibold text-[#1A1625] truncate">{node.name}</div>
                  <div className="text-[11px] text-[#6B6482]">
                    Importance: {req.importance} · Target: {req.requiredProficiency}
                  </div>
                </div>
                <span className={`font-semibold shrink-0 ${statusColor}`}>{statusText}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Existing, Improvement Needed, and Missing Skills */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Existing Skills */}
        <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#EFEBF7] pb-3">
            <h3 className="font-display text-base font-bold text-[#1A1625] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#059669]" />
              Existing Skills
            </h3>
            <span className="text-xs text-[#6B6482]">{existingMatchedSkills.length}</span>
          </div>
          <div className="mt-3 divide-y divide-[#F3EFFA]">
            {existingMatchedSkills.map(
              ({ skill, proficiency, isRequired, meetsRequirement }) => (
                <div
                  key={skill.id}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#1A1625]">{skill.name}</div>
                    <div className="text-[#6B6482]">
                      {isRequired
                        ? meetsRequirement
                          ? 'Meets role requirement'
                          : 'Below target proficiency'
                        : 'Transferable skill'}
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-[#059669]">{proficiency}</span>
                </div>
              )
            )}
          </div>
        </div>

        {/* Skills Requiring Improvement */}
        <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#EFEBF7] pb-3">
            <h3 className="font-display text-base font-bold text-[#1A1625] flex items-center gap-2">
              <ArrowUpCircle className="h-4 w-4 text-[#D97706]" />
              Requiring Improvement
            </h3>
            <span className="text-xs text-[#6B6482]">
              {skillsRequiringImprovement.length}
            </span>
          </div>
          {skillsRequiringImprovement.length === 0 ? (
            <p className="mt-4 text-xs text-[#5E5676]">
              All of your existing skills already meet or exceed target proficiency levels.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#F3EFFA]">
              {skillsRequiringImprovement.map((item) => (
                <div
                  key={item.skill.id}
                  className="flex items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#1A1625]">{item.skill.name}</div>
                    <div className="text-[#B45309]">
                      Current: {item.currentProficiency} → Required: {item.requiredProficiency}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartLearningSkill(item.skill.id)}
                    className="rounded-lg bg-[#FEF3C7] px-2.5 py-1 font-semibold text-[#92400E] hover:bg-[#FDE68A] shrink-0"
                  >
                    Practice
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Missing Required Skills */}
        <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#EFEBF7] pb-3">
            <h3 className="font-display text-base font-bold text-[#1A1625] flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-[#BE185D]" />
              Missing Core Skills
            </h3>
            <span className="text-xs text-[#6B6482]">{missingRequiredSkills.length}</span>
          </div>
          {missingRequiredSkills.length === 0 ? (
            <p className="mt-4 text-xs font-medium text-[#059669]">
              You have acquired every required core skill for {targetRole.title}.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#F3EFFA]">
              {missingRequiredSkills.map((item) => (
                <div
                  key={item.skill.id}
                  className="flex items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#1A1625]">{item.skill.name}</div>
                    <div className="text-[#6B6482]">
                      {item.importance} · Target: {item.requiredProficiency}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onExploreSkillInBFS(item.skill.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#FDF2F8] px-2.5 py-1 font-semibold text-[#9D174D] hover:bg-[#FCE7F3] shrink-0"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    BFS Path
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Personalized PageRank Ranked Recommendations */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 border-b border-[#EFEBF7] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1A1625] flex items-center gap-2">
              <Layers className="h-5 w-5 text-[#6D4AFF]" />
              Ranked Skill Recommendations (Descending PPR Relevance)
            </h3>
            <p className="mt-0.5 text-xs text-[#5E5676]">
              Prioritizes missing required skills and proficiency upgrades supporting{' '}
              {targetRole.title}, ranked by Personalized PageRank on the shared graph.
            </p>
          </div>
          <div className="font-mono text-xs text-[#5E5676]">
            Showing top {Math.min(14, recommendations.length)} of {recommendations.length}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF7] text-xs font-semibold text-[#5E5676]">
                <th className="py-2.5 pr-3">Rank</th>
                <th className="py-2.5 pr-4">Recommended Skill</th>
                <th className="py-2.5 pr-4">Priority</th>
                <th className="py-2.5 pr-4 text-right">PPR Score</th>
                <th className="py-2.5 pr-4 text-right">Rec. Score</th>
                <th className="py-2.5 pr-4">Why Recommended</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1FA]">
              {recommendations.slice(0, 14).map((rec, idx) => {
                const pStyle = PRIORITY_STYLES[rec.priority];
                return (
                  <tr key={rec.skill.id} className="hover:bg-[#FAF9FD]">
                    <td className="py-3 pr-3 font-mono text-xs font-semibold text-[#6B6482]">
                      #{idx + 1}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#1A1625]">{rec.skill.name}</div>
                      <div className="text-xs text-[#6B6482]">
                        {rec.skill.domain}
                        {rec.needsImprovement ? ' · Proficiency Upgrade' : ''}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        style={{ backgroundColor: pStyle.bg, color: pStyle.text }}
                        className="inline-block rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap"
                      >
                        {rec.priority}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-xs text-[#1A1625]">
                      {rec.pprScore.toFixed(5)}
                    </td>
                    <td className="py-3 pr-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#EFEBF7]">
                          <div
                            className="h-full bg-[#6D4AFF]"
                            style={{ width: `${rec.normalizedScore}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#4C1D95] w-8 text-right">
                          {rec.normalizedScore}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs leading-relaxed text-[#524A6B] max-w-md">
                      {rec.reason}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onStartLearningSkill(rec.skill.id)}
                          className="rounded-lg border border-[#DED8EC] bg-white px-2.5 py-1 text-xs font-medium text-[#433C59] hover:bg-[#F7F5FC] whitespace-nowrap"
                        >
                          Learn
                        </button>
                        <button
                          type="button"
                          onClick={() => onExploreSkillInBFS(rec.skill.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#F3EEFF] px-2.5 py-1 text-xs font-semibold text-[#4C1D95] hover:bg-[#E7DFFF] whitespace-nowrap"
                        >
                          BFS Path
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Alternative Career Suggestions */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#EFEBF7] pb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1A1625] flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#2563EB]" />
              Alternative Domains & Career Opportunities
            </h3>
            <p className="mt-0.5 text-xs text-[#5E5676]">
              Evaluated across all {alternativeCareers.length + 1} roles in the Career Database.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {alternativeCareers.slice(0, 6).map((alt) => (
            <div
              key={alt.role.id}
              className="flex flex-col justify-between rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#5E5676]">{alt.role.domain}</span>
                  <span className="font-mono font-bold text-[#2563EB]">
                    {alt.compatibilityPercentage}% Match
                  </span>
                </div>
                <h4 className="mt-1 font-display text-base font-bold text-[#1A1625]">
                  {alt.role.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#524A6B]">
                  {alt.role.description}
                </p>
                <div className="mt-3 text-xs text-[#5E5676]">
                  Matching skills:{' '}
                  <span className="font-medium text-[#1A1625]">
                    {alt.matchedSkills.length > 0
                      ? alt.matchedSkills.map((s) => s.name).join(', ')
                      : 'Foundational overlap'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectAlternativeRole(alt.role)}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DCD4F4] bg-white px-3 py-1.5 text-xs font-semibold text-[#4C1D95] hover:bg-[#F3EEFF]"
              >
                <Compass className="h-3.5 w-3.5" />
                Set as Target Goal
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
