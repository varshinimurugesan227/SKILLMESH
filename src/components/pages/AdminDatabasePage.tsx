import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Database,
  Edit3,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { ALL_DOMAINS } from '../../data/initialData';
import {
  CareerResourceLink,
  CareerRole,
  CareerSkillRequirement,
  ProficiencyLevel,
  SkillDomain,
  SkillImportance,
  SkillNode,
} from '../../types/skillmesh';

interface AdminDatabasePageProps {
  skills: SkillNode[];
  careers: CareerRole[];
  onAddSkill: (skill: SkillNode) => void;
  onUpdateSkill: (skill: SkillNode) => void;
  onDeleteSkill: (skillId: string) => void;
  onAddCareer: (career: CareerRole) => void;
  onUpdateCareer: (career: CareerRole) => void;
  onDeleteCareer: (careerId: string) => void;
  onResetDatabase: () => void;
}

export function AdminDatabasePage({
  skills,
  careers,
  onAddSkill,
  onUpdateSkill,
  onDeleteSkill,
  onAddCareer,
  onUpdateCareer,
  onDeleteCareer,
  onResetDatabase,
}: AdminDatabasePageProps) {
  const [tab, setTab] = useState<'careers' | 'skills'>('careers');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  // ---------------- CAREER EDITOR STATE ----------------
  const [editingCareerId, setEditingCareerId] = useState<string | null>(careers[0]?.id || null);
  const [isCreatingCareer, setIsCreatingCareer] = useState(false);

  const activeCareer = useMemo(
    () => careers.find((c) => c.id === editingCareerId) || careers[0],
    [careers, editingCareerId]
  );

  const [cTitle, setCTitle] = useState(activeCareer?.title || '');
  const [cDomain, setCDomain] = useState<SkillDomain>(activeCareer?.domain || 'Data Science');
  const [cDesc, setCDesc] = useState(activeCareer?.description || '');
  const [cSalary, setCSalary] = useState(activeCareer?.avgSalaryRange || '$85k – $130k');
  const [cRequired, setCRequired] = useState<CareerSkillRequirement[]>(
    activeCareer?.requiredSkills || []
  );
  const [cPreferred, setCPreferred] = useState<CareerSkillRequirement[]>(
    activeCareer?.preferredSkills || []
  );
  const [cPrereqs, setCPrereqs] = useState<string[]>(activeCareer?.prerequisiteSkillIds || []);
  const [cRelatedCareers, setCRelatedCareers] = useState<string[]>(
    activeCareer?.relatedCareerIds || []
  );
  const [cResources, setCResources] = useState<CareerResourceLink[]>(
    activeCareer?.learningResources || []
  );

  // Add req skill controls
  const [reqSkillId, setReqSkillId] = useState(skills[0]?.id || 'python');
  const [reqImportance, setReqImportance] = useState<SkillImportance>('Critical');
  const [reqProficiency, setReqProficiency] = useState<ProficiencyLevel>('Intermediate');
  const [prefSkillId, setPrefSkillId] = useState(skills[1]?.id || 'sql');
  const [prefProficiency, setPrefProficiency] = useState<ProficiencyLevel>('Beginner');

  // Add career resource controls
  const [newResTitle, setNewResTitle] = useState('');
  const [newResUrl, setNewResUrl] = useState('');
  const [newResType, setNewResType] = useState<CareerResourceLink['type']>('Documentation');

  const loadCareerIntoForm = (career: CareerRole) => {
    setIsCreatingCareer(false);
    setEditingCareerId(career.id);
    setCTitle(career.title);
    setCDomain(career.domain);
    setCDesc(career.description);
    setCSalary(career.avgSalaryRange);
    setCRequired(career.requiredSkills);
    setCPreferred(career.preferredSkills);
    setCPrereqs(career.prerequisiteSkillIds);
    setCRelatedCareers(career.relatedCareerIds);
    setCResources(career.learningResources);
  };

  const startNewCareer = () => {
    setIsCreatingCareer(true);
    setEditingCareerId(null);
    setCTitle('');
    setCDomain('Data Science');
    setCDesc('');
    setCSalary('$90k – $130k');
    setCRequired([{ skillId: skills[0]?.id || 'python', importance: 'Critical', requiredProficiency: 'Intermediate' }]);
    setCPreferred([]);
    setCPrereqs([]);
    setCRelatedCareers([]);
    setCResources([]);
  };

  const handleSaveCareer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim() || !cDesc.trim()) return;

    if (isCreatingCareer) {
      const id =
        cTitle
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') +
        '-' +
        String(Date.now()).slice(-3);
      const created: CareerRole = {
        id,
        title: cTitle.trim(),
        domain: cDomain,
        description: cDesc.trim(),
        requiredSkills: cRequired,
        preferredSkills: cPreferred,
        prerequisiteSkillIds: cPrereqs,
        relatedCareerIds: cRelatedCareers,
        learningResources: cResources,
        avgSalaryRange: cSalary.trim() || '$80k – $120k',
      };
      onAddCareer(created);
      setIsCreatingCareer(false);
      setEditingCareerId(id);
      setToast(`Added career "${created.title}" to Career Database. Modules 2 & 3 updated.`);
    } else if (activeCareer) {
      const updated: CareerRole = {
        ...activeCareer,
        title: cTitle.trim(),
        domain: cDomain,
        description: cDesc.trim(),
        requiredSkills: cRequired,
        preferredSkills: cPreferred,
        prerequisiteSkillIds: cPrereqs,
        relatedCareerIds: cRelatedCareers,
        learningResources: cResources,
        avgSalaryRange: cSalary.trim(),
      };
      onUpdateCareer(updated);
      setToast(`Updated career "${updated.title}". Modules 2 & 3 recalculated automatically.`);
    }
  };

  // ---------------- SKILL EDITOR STATE ----------------
  const [editingSkillId, setEditingSkillId] = useState<string | null>(skills[0]?.id || null);
  const [isCreatingSkill, setIsCreatingSkill] = useState(false);

  const activeSkill = useMemo(
    () => skills.find((s) => s.id === editingSkillId) || skills[0],
    [skills, editingSkillId]
  );

  const [sName, setSName] = useState(activeSkill?.name || '');
  const [sDomain, setSDomain] = useState<SkillDomain>(activeSkill?.domain || 'Programming');
  const [sLevel, setSLevel] = useState<SkillNode['level']>(activeSkill?.level || 'Intermediate');
  const [sDesc, setSDesc] = useState(activeSkill?.description || '');
  const [sKeywords, setSKeywords] = useState((activeSkill?.keywords || []).join(', '));
  const [sPrereqs, setSPrereqs] = useState<string[]>(activeSkill?.prerequisiteSkillIds || []);
  const [sRelated, setSRelated] = useState<string[]>(activeSkill?.relatedSkillIds || []);
  const [sDocTitle, setSDocTitle] = useState(activeSkill?.resources.documentation.title || '');
  const [sDocUrl, setSDocUrl] = useState(activeSkill?.resources.documentation.url || '');
  const [sYtTitle, setSYtTitle] = useState(activeSkill?.resources.youtube.title || '');
  const [sYtUrl, setSYtUrl] = useState(activeSkill?.resources.youtube.url || '');
  const [sCourseTitle, setSCourseTitle] = useState(activeSkill?.resources.freeCourse.title || '');
  const [sCourseUrl, setSCourseUrl] = useState(activeSkill?.resources.freeCourse.url || '');
  const [sPracticeTitle, setSPracticeTitle] = useState(
    activeSkill?.resources.practiceSite.title || ''
  );
  const [sPracticeUrl, setSPracticeUrl] = useState(activeSkill?.resources.practiceSite.url || '');
  const [sProjectIdea, setSProjectIdea] = useState(activeSkill?.resources.projectIdea || '');

  const loadSkillIntoForm = (skill: SkillNode) => {
    setIsCreatingSkill(false);
    setEditingSkillId(skill.id);
    setSName(skill.name);
    setSDomain(skill.domain);
    setSLevel(skill.level);
    setSDesc(skill.description);
    setSKeywords(skill.keywords.join(', '));
    setSPrereqs(skill.prerequisiteSkillIds || []);
    setSRelated(skill.relatedSkillIds || []);
    setSDocTitle(skill.resources.documentation.title);
    setSDocUrl(skill.resources.documentation.url);
    setSYtTitle(skill.resources.youtube.title);
    setSYtUrl(skill.resources.youtube.url);
    setSCourseTitle(skill.resources.freeCourse.title);
    setSCourseUrl(skill.resources.freeCourse.url);
    setSPracticeTitle(skill.resources.practiceSite.title);
    setSPracticeUrl(skill.resources.practiceSite.url);
    setSProjectIdea(skill.resources.projectIdea);
  };

  const startNewSkill = () => {
    setIsCreatingSkill(true);
    setEditingSkillId(null);
    setSName('');
    setSDomain('Data Science');
    setSLevel('Intermediate');
    setSDesc('');
    setSKeywords('');
    setSPrereqs([]);
    setSRelated([]);
    setSDocTitle('Official Documentation');
    setSDocUrl('https://docs.python.org/3/');
    setSYtTitle('Video Tutorial');
    setSYtUrl('https://www.youtube.com/');
    setSCourseTitle('Free Online Course');
    setSCourseUrl('https://www.freecodecamp.org/');
    setSPracticeTitle('Practice Platform');
    setSPracticeUrl('https://exercism.org/');
    setSProjectIdea('');
  };

  const handleSaveSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim() || !sDesc.trim()) return;
    const kwList = sKeywords
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    const resources = {
      youtube: {
        title: sYtTitle.trim() || `${sName.trim()} Tutorial`,
        url: sYtUrl.trim() || 'https://www.youtube.com/',
        channel: 'Curated Video',
      },
      freeCourse: {
        title: sCourseTitle.trim() || `${sName.trim()} Free Course`,
        url: sCourseUrl.trim() || 'https://www.freecodecamp.org/',
        platform: 'Online Course',
      },
      documentation: {
        title: sDocTitle.trim() || `${sName.trim()} Documentation`,
        url: sDocUrl.trim() || 'https://developer.mozilla.org/',
      },
      practiceSite: {
        title: sPracticeTitle.trim() || `${sName.trim()} Practice`,
        url: sPracticeUrl.trim() || 'https://exercism.org/',
      },
      projectIdea:
        sProjectIdea.trim() || `Build an applied project demonstrating ${sName.trim()}.`,
    };

    if (isCreatingSkill) {
      const id =
        sName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') +
        '-' +
        String(Date.now()).slice(-3);

      // Avoid duplicates by name
      if (skills.some((s) => s.name.toLowerCase() === sName.trim().toLowerCase())) {
        setToast(`Skill "${sName.trim()}" already exists in the centralized Skill Database.`);
        return;
      }

      const created: SkillNode = {
        id,
        name: sName.trim(),
        domain: sDomain,
        level: sLevel,
        description: sDesc.trim(),
        keywords: kwList.length > 0 ? kwList : [sDomain.toLowerCase()],
        prerequisiteSkillIds: sPrereqs,
        relatedSkillIds: sRelated,
        position: {
          x: 200 + (skills.length % 6) * 210,
          y: 100 + Math.floor(skills.length / 6) * 130,
        },
        resources,
      };
      onAddSkill(created);
      setIsCreatingSkill(false);
      setEditingSkillId(id);
      setToast(`Added skill "${created.name}". Module 1 graph & Cosine vectors updated.`);
    } else if (activeSkill) {
      const updated: SkillNode = {
        ...activeSkill,
        name: sName.trim(),
        domain: sDomain,
        level: sLevel,
        description: sDesc.trim(),
        keywords: kwList.length > 0 ? kwList : [sDomain.toLowerCase()],
        prerequisiteSkillIds: sPrereqs,
        relatedSkillIds: sRelated,
        resources,
      };
      onUpdateSkill(updated);
      setToast(`Updated skill "${updated.name}" and recomputed Cosine Similarity edges.`);
    }
  };

  const filteredCareers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return careers.filter(
      (c) =>
        !q || c.title.toLowerCase().includes(q) || c.domain.toLowerCase().includes(q)
    );
  }, [careers, search]);

  const filteredSkills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return skills.filter(
      (s) =>
        !q || s.name.toLowerCase().includes(q) || s.domain.toLowerCase().includes(q)
    );
  }, [skills, search]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#6D4AFF]">
              Administrator Database Management · Live Sync Across Modules 1, 2 & 3
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#1A1625]">
              Centralized Career & Skill Database
            </h2>
            <p className="mt-1 text-sm text-[#5E5676]">
              Manage {careers.length} structured career roles and {skills.length} unique skills.
              Changes persist in LocalStorage and immediately update the skill graph, PPR rankings,
              and BFS traversal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-xl bg-[#F3F0FA] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setTab('careers');
                  setSearch('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition-colors ${
                  tab === 'careers' ? 'bg-white text-[#1A1625] shadow-sm' : 'text-[#5E5676]'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                Careers ({careers.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('skills');
                  setSearch('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition-colors ${
                  tab === 'skills' ? 'bg-white text-[#1A1625] shadow-sm' : 'text-[#5E5676]'
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                Skills ({skills.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onResetDatabase();
                setToast('Restored default 21 careers and 58 skills database.');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DED8EC] bg-white px-3 py-2 text-xs font-medium text-[#433C59] hover:bg-[#FAF9FD]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </button>
          </div>
        </div>
      </section>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-medium text-[#065F46]">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {tab === 'careers' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Career List */}
          <aside className="lg:col-span-4 rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#1A1625]">
                Career Roles ({filteredCareers.length})
              </h3>
              <button
                type="button"
                onClick={startNewCareer}
                className="inline-flex items-center gap-1 rounded-xl bg-[#6D4AFF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5B39E8]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Career
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E7699]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter careers..."
                className="w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#6D4AFF]"
              />
            </div>

            <div className="max-h-[560px] space-y-1.5 overflow-y-auto pr-1">
              {filteredCareers.map((career) => {
                const selected = !isCreatingCareer && activeCareer?.id === career.id;
                return (
                  <div
                    key={career.id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                      selected
                        ? 'border-[#6D4AFF] bg-[#F5F2FF]'
                        : 'border-[#EFEBF7] bg-[#FAF9FD] hover:border-[#DCD4F4]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => loadCareerIntoForm(career)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="font-semibold text-[#1A1625] truncate">{career.title}</div>
                      <div className="text-[11px] text-[#6B6482] truncate">
                        {career.domain} · {career.requiredSkills.length} req ·{' '}
                        {career.preferredSkills.length} pref
                      </div>
                    </button>
                    {careers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteCareer(career.id);
                          const next = careers.find((c) => c.id !== career.id);
                          if (next) loadCareerIntoForm(next);
                          setToast(`Deleted career "${career.title}".`);
                        }}
                        className="ml-2 rounded-lg p-1 text-[#9D174D] hover:bg-[#FCE7F3]"
                        title="Delete career"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Career Form */}
          <section className="lg:col-span-8 rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
            <form onSubmit={handleSaveCareer} className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEBF7] pb-3">
                <h3 className="font-display text-lg font-bold text-[#1A1625] flex items-center gap-2">
                  <Edit3 className="h-4 w-4 text-[#6D4AFF]" />
                  {isCreatingCareer ? 'Create New Career Role' : `Edit Career: ${activeCareer?.title}`}
                </h3>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4AFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B39E8]"
                >
                  <Save className="h-3.5 w-3.5" />
                  {isCreatingCareer ? 'Create Career Role' : 'Save Career Changes'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">Career Title *</label>
                  <input
                    type="text"
                    required
                    value={cTitle}
                    onChange={(e) => setCTitle(e.target.value)}
                    placeholder="e.g. Data Engineer"
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">Domain</label>
                  <select
                    value={cDomain}
                    onChange={(e) => setCDomain(e.target.value as SkillDomain)}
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
                  <label className="block text-xs font-semibold text-[#433C59]">Salary Range</label>
                  <input
                    type="text"
                    value={cSalary}
                    onChange={(e) => setCSalary(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#433C59]">
                  Career Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={cDesc}
                  onChange={(e) => setCDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                />
              </div>

              {/* Required Skills with Importance & Proficiency */}
              <div className="border-t border-[#EFEBF7] pt-4 space-y-3">
                <div className="text-xs font-semibold text-[#1A1625]">
                  Required Skills (Importance Level & Required Proficiency)
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={reqSkillId}
                    onChange={(e) => setReqSkillId(e.target.value)}
                    className="flex-1 min-w-[180px] rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs"
                  >
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.domain})
                      </option>
                    ))}
                  </select>
                  <select
                    value={reqImportance}
                    onChange={(e) => setReqImportance(e.target.value as SkillImportance)}
                    className="rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-2.5 py-2 text-xs"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                  <select
                    value={reqProficiency}
                    onChange={(e) => setReqProficiency(e.target.value as ProficiencyLevel)}
                    className="rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-2.5 py-2 text-xs"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!reqSkillId) return;
                      if (cRequired.some((r) => r.skillId === reqSkillId)) return;
                      setCRequired((prev) => [
                        ...prev,
                        {
                          skillId: reqSkillId,
                          importance: reqImportance,
                          requiredProficiency: reqProficiency,
                        },
                      ]);
                    }}
                    className="rounded-xl bg-[#F3EEFF] px-3 py-2 text-xs font-semibold text-[#4C1D95] hover:bg-[#E7DFFF]"
                  >
                    Add Required
                  </button>
                </div>

                <div className="space-y-1.5">
                  {cRequired.map((req) => {
                    const sk = skills.find((s) => s.id === req.skillId);
                    return (
                      <div
                        key={req.skillId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-3 py-2 text-xs"
                      >
                        <span className="font-semibold text-[#1A1625]">
                          {sk?.name || req.skillId}
                        </span>
                        <div className="flex items-center gap-2">
                          <select
                            value={req.importance}
                            onChange={(e) =>
                              setCRequired((prev) =>
                                prev.map((r) =>
                                  r.skillId === req.skillId
                                    ? { ...r, importance: e.target.value as SkillImportance }
                                    : r
                                )
                              )
                            }
                            className="rounded-lg border border-[#DED8EC] bg-white px-2 py-1 text-xs"
                          >
                            <option value="Critical">Critical</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                          </select>
                          <select
                            value={req.requiredProficiency}
                            onChange={(e) =>
                              setCRequired((prev) =>
                                prev.map((r) =>
                                  r.skillId === req.skillId
                                    ? {
                                        ...r,
                                        requiredProficiency: e.target.value as ProficiencyLevel,
                                      }
                                    : r
                                )
                              )
                            }
                            className="rounded-lg border border-[#DED8EC] bg-white px-2 py-1 text-xs"
                          >
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              setCRequired((prev) =>
                                prev.filter((r) => r.skillId !== req.skillId)
                              )
                            }
                            className="text-[#9D174D] hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Preferred Skills */}
              <div className="border-t border-[#EFEBF7] pt-4 space-y-2.5">
                <div className="text-xs font-semibold text-[#1A1625]">Preferred Skills</div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={prefSkillId}
                    onChange={(e) => setPrefSkillId(e.target.value)}
                    className="flex-1 min-w-[180px] rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  >
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={prefProficiency}
                    onChange={(e) => setPrefProficiency(e.target.value as ProficiencyLevel)}
                    className="rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-2.5 py-1.5 text-xs"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!prefSkillId) return;
                      if (cPreferred.some((p) => p.skillId === prefSkillId)) return;
                      setCPreferred((prev) => [
                        ...prev,
                        {
                          skillId: prefSkillId,
                          importance: 'Medium',
                          requiredProficiency: prefProficiency,
                        },
                      ]);
                    }}
                    className="rounded-xl border border-[#DCD4F4] bg-white px-3 py-1.5 text-xs font-semibold text-[#4C1D95]"
                  >
                    Add Preferred
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cPreferred.map((pref) => {
                    const sk = skills.find((s) => s.id === pref.skillId);
                    return (
                      <span
                        key={pref.skillId}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E1F2] bg-[#FAF9FD] px-2.5 py-1 text-xs"
                      >
                        <span>
                          {sk?.name || pref.skillId} ({pref.requiredProficiency})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCPreferred((prev) =>
                              prev.filter((p) => p.skillId !== pref.skillId)
                            )
                          }
                          className="text-[#9D174D]"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Career Resources */}
              <div className="border-t border-[#EFEBF7] pt-4 space-y-2.5">
                <div className="text-xs font-semibold text-[#1A1625]">
                  Career Learning Resources
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    value={newResTitle}
                    onChange={(e) => setNewResTitle(e.target.value)}
                    placeholder="Resource title"
                    className="sm:col-span-4 rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  />
                  <input
                    type="url"
                    value={newResUrl}
                    onChange={(e) => setNewResUrl(e.target.value)}
                    placeholder="https://..."
                    className="sm:col-span-4 rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  />
                  <select
                    value={newResType}
                    onChange={(e) => setNewResType(e.target.value as CareerResourceLink['type'])}
                    className="sm:col-span-2 rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-2 py-1.5 text-xs"
                  >
                    <option value="Documentation">Docs</option>
                    <option value="Course">Course</option>
                    <option value="Practice">Practice</option>
                    <option value="Roadmap">Roadmap</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newResTitle.trim() || !newResUrl.trim()) return;
                      setCResources((prev) => [
                        ...prev,
                        { title: newResTitle.trim(), url: newResUrl.trim(), type: newResType },
                      ]);
                      setNewResTitle('');
                      setNewResUrl('');
                    }}
                    className="sm:col-span-2 rounded-xl bg-[#EFEBF9] px-3 py-1.5 text-xs font-semibold text-[#4C1D95]"
                  >
                    Add Link
                  </button>
                </div>
                <div className="space-y-1">
                  {cResources.map((r, i) => (
                    <div
                      key={`${r.url}-${i}`}
                      className="flex items-center justify-between rounded-lg border border-[#EFEBF7] px-3 py-1.5 text-xs"
                    >
                      <span className="truncate">
                        <span className="font-semibold text-[#6D4AFF]">{r.type}:</span> {r.title}{' '}
                        <span className="text-[#6B6482]">({r.url})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCResources((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="text-[#9D174D]"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </form>
          </section>
        </div>
      ) : (
        /* SKILL DATABASE TAB */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-4 rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#1A1625]">
                Unique Skills ({filteredSkills.length})
              </h3>
              <button
                type="button"
                onClick={startNewSkill}
                className="inline-flex items-center gap-1 rounded-xl bg-[#6D4AFF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5B39E8]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Skill
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E7699]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search skill database..."
                className="w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#6D4AFF]"
              />
            </div>

            <div className="max-h-[560px] space-y-1.5 overflow-y-auto pr-1">
              {filteredSkills.map((skill) => {
                const selected = !isCreatingSkill && activeSkill?.id === skill.id;
                return (
                  <div
                    key={skill.id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition-colors ${
                      selected
                        ? 'border-[#6D4AFF] bg-[#F5F2FF]'
                        : 'border-[#EFEBF7] bg-[#FAF9FD] hover:border-[#DCD4F4]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => loadSkillIntoForm(skill)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="font-semibold text-[#1A1625] truncate">{skill.name}</div>
                      <div className="text-[11px] text-[#6B6482] truncate">
                        {skill.domain} · {skill.prerequisiteSkillIds.length} prereqs
                      </div>
                    </button>
                    {skills.length > 5 && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteSkill(skill.id);
                          const next = skills.find((s) => s.id !== skill.id);
                          if (next) loadSkillIntoForm(next);
                          setToast(`Removed skill "${skill.name}" from database.`);
                        }}
                        className="ml-2 rounded-lg p-1 text-[#9D174D] hover:bg-[#FCE7F3]"
                        title="Delete skill"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>

          <section className="lg:col-span-8 rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
            <form onSubmit={handleSaveSkill} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEBF7] pb-3">
                <h3 className="font-display text-lg font-bold text-[#1A1625]">
                  {isCreatingSkill ? 'Add New Skill to Database' : `Edit Skill: ${activeSkill?.name}`}
                </h3>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4AFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B39E8]"
                >
                  <Save className="h-3.5 w-3.5" />
                  {isCreatingSkill ? 'Add Skill & Update Graph' : 'Save Skill Changes'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">Skill Name *</label>
                  <input
                    type="text"
                    required
                    value={sName}
                    onChange={(e) => setSName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">Domain</label>
                  <select
                    value={sDomain}
                    onChange={(e) => setSDomain(e.target.value as SkillDomain)}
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
                  <label className="block text-xs font-semibold text-[#433C59]">Level</label>
                  <select
                    value={sLevel}
                    onChange={(e) => setSLevel(e.target.value as SkillNode['level'])}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                  >
                    <option value="Foundational">Foundational</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Specialized">Specialized</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#433C59]">
                  Description (Vectorized for Cosine Similarity) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={sDesc}
                  onChange={(e) => setSDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#433C59]">
                  Keywords (comma separated)
                </label>
                <input
                  type="text"
                  value={sKeywords}
                  onChange={(e) => setSKeywords(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
                />
              </div>

              {/* Prerequisites & Related Skills */}
              <div className="grid grid-cols-1 gap-4 border-t border-[#EFEBF7] pt-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">
                    Prerequisite Skills
                  </label>
                  <select
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val && val !== activeSkill?.id && !sPrereqs.includes(val)) {
                        setSPrereqs((prev) => [...prev, val]);
                      }
                      e.target.value = '';
                    }}
                    defaultValue=""
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  >
                    <option value="" disabled>
                      + Add prerequisite skill
                    </option>
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {sPrereqs.map((id) => (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F3EEFF] px-2.5 py-1 text-xs text-[#4C1D95]"
                      >
                        {skills.find((s) => s.id === id)?.name || id}
                        <button
                          type="button"
                          onClick={() => setSPrereqs((p) => p.filter((x) => x !== id))}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">
                    Explicit Related Skills
                  </label>
                  <select
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val && val !== activeSkill?.id && !sRelated.includes(val)) {
                        setSRelated((prev) => [...prev, val]);
                      }
                      e.target.value = '';
                    }}
                    defaultValue=""
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  >
                    <option value="" disabled>
                      + Add related skill
                    </option>
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {sRelated.map((id) => (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#EFF6FF] px-2.5 py-1 text-xs text-[#1E40AF]"
                      >
                        {skills.find((s) => s.id === id)?.name || id}
                        <button
                          type="button"
                          onClick={() => setSRelated((p) => p.filter((x) => x !== id))}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Learning Resources */}
              <div className="border-t border-[#EFEBF7] pt-4 space-y-3">
                <div className="text-xs font-semibold text-[#1A1625]">
                  Verified Learning Resources
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-semibold text-[#5E5676]">
                      Official Docs Title & URL
                    </label>
                    <input
                      type="text"
                      value={sDocTitle}
                      onChange={(e) => setSDocTitle(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                    />
                    <input
                      type="url"
                      value={sDocUrl}
                      onChange={(e) => setSDocUrl(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#5E5676]">
                      YouTube Tutorial Title & URL
                    </label>
                    <input
                      type="text"
                      value={sYtTitle}
                      onChange={(e) => setSYtTitle(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                    />
                    <input
                      type="url"
                      value={sYtUrl}
                      onChange={(e) => setSYtUrl(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#5E5676]">
                      Free Course Title & URL
                    </label>
                    <input
                      type="text"
                      value={sCourseTitle}
                      onChange={(e) => setSCourseTitle(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                    />
                    <input
                      type="url"
                      value={sCourseUrl}
                      onChange={(e) => setSCourseUrl(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#5E5676]">
                      Practice Website Title & URL
                    </label>
                    <input
                      type="text"
                      value={sPracticeTitle}
                      onChange={(e) => setSPracticeTitle(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                    />
                    <input
                      type="url"
                      value={sPracticeUrl}
                      onChange={(e) => setSPracticeUrl(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#5E5676]">
                    Project Suggestion
                  </label>
                  <input
                    type="text"
                    value={sProjectIdea}
                    onChange={(e) => setSProjectIdea(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
