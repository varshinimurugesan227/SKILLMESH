import React, { useState } from 'react';
import { CheckCircle2, Plus, Save, Trash2 } from 'lucide-react';
import { ALL_DOMAINS } from '../../data/initialData';
import {
  CentralizedSkillGraph,
  ProficiencyLevel,
  SkillDomain,
  StudentProfile,
  StudentSkillEntry,
} from '../../types/skillmesh';

interface ProfilePageProps {
  student: StudentProfile;
  graph: CentralizedSkillGraph;
  onSaveProfile: (updated: StudentProfile) => void;
}

export function ProfilePage({ student, graph, onSaveProfile }: ProfilePageProps) {
  const allSkills = Object.values(graph.nodes);

  const [fullName, setFullName] = useState(student.fullName);
  const [collegeName, setCollegeName] = useState(student.collegeName);
  const [department, setDepartment] = useState(student.department);
  const [academicYear, setAcademicYear] = useState(student.academicYear);
  const [projects, setProjects] = useState(student.projectsAndCertifications);
  const [interests, setInterests] = useState<SkillDomain[]>(student.interests);
  const [skills, setSkills] = useState<StudentSkillEntry[]>(student.existingSkills);

  const [addSkillId, setAddSkillId] = useState(allSkills[0]?.id || 'python');
  const [addProf, setAddProf] = useState<ProficiencyLevel>('Intermediate');
  const [savedToast, setSavedToast] = useState(false);

  const toggleInterest = (d: SkillDomain) => {
    setInterests((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const handleAddSkill = () => {
    if (!addSkillId) return;
    if (skills.some((s) => s.skillId === addSkillId)) return;
    setSkills((prev) => [...prev, { skillId: addSkillId, proficiency: addProf }]);
  };

  const handleChangeProficiency = (skillId: string, prof: ProficiencyLevel) => {
    setSkills((prev) =>
      prev.map((s) => (s.skillId === skillId ? { ...s, proficiency: prof } : s))
    );
  };

  const handleRemoveSkill = (skillId: string) => {
    setSkills((prev) => prev.filter((s) => s.skillId !== skillId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...student,
      fullName: fullName.trim() || student.fullName,
      collegeName: collegeName.trim() || student.collegeName,
      department: department.trim() || student.department,
      academicYear,
      projectsAndCertifications: projects.trim(),
      interests,
      existingSkills: skills,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 3000);
  };

  const applyValidationPreset = () => {
    const presetSkills: StudentSkillEntry[] = [
      { skillId: 'python', proficiency: 'Intermediate' },
      { skillId: 'sql', proficiency: 'Beginner' },
      { skillId: 'excel', proficiency: 'Advanced' },
    ];
    setSkills(presetSkills);
    onSaveProfile({
      ...student,
      fullName: fullName.trim() || student.fullName,
      collegeName: collegeName.trim() || student.collegeName,
      department: department.trim() || student.department,
      academicYear,
      projectsAndCertifications: projects.trim(),
      interests: ['Data Science', 'Artificial Intelligence'],
      existingSkills: presetSkills,
      targetDomain: 'Data Science',
      desiredRoleId: 'data-scientist',
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 3500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEBF7] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#6D4AFF]">Student Profile & Competencies</p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#1A1625]">
              Update Academic Details & Existing Skills
            </h2>
            <p className="mt-1 text-sm text-[#5E5676]">
              Any changes saved here immediately recalculate Personalized PageRank in Module 2,
              BFS starting points in Module 3, and your Career Roadmap.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={applyValidationPreset}
              className="rounded-xl border border-[#DCD4F4] bg-[#F5F2FF] px-3.5 py-2.5 text-xs font-semibold text-[#4C1D95] hover:bg-[#EAE3FF]"
            >
              Load Data Scientist Test Profile
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#6D4AFF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B39E8]"
            >
              <Save className="h-4 w-4" />
              Save Profile Changes
            </button>
          </div>
        </div>

        {savedToast && (
          <div className="mt-4 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-medium text-[#065F46]">
            Profile updated! Graph rankings, compatibility percentages, and roadmaps have been
            recomputed.
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#433C59]">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#433C59]">Email</label>
            <input
              type="email"
              disabled
              value={student.email}
              className="mt-1 w-full rounded-xl border border-[#EFEBF7] bg-[#F5F4F8] px-3 py-2 text-sm text-[#6B6482]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#433C59]">College Name</label>
            <input
              type="text"
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#433C59]">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#433C59]">Academic Year</label>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
            >
              <option>1st Year</option>
              <option>2nd Year</option>
              <option>3rd Year (B.Tech)</option>
              <option>4th Year</option>
              <option>Postgraduate</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#433C59]">
              Previous Projects & Certifications
            </label>
            <input
              type="text"
              value={projects}
              onChange={(e) => setProjects(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Existing Skills & Proficiencies */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm space-y-4">
        <h3 className="font-display text-base font-bold text-[#1A1625]">
          Existing Skills & Proficiency Levels ({skills.length})
        </h3>

        <div className="flex flex-wrap gap-2">
          <select
            value={addSkillId}
            onChange={(e) => setAddSkillId(e.target.value)}
            className="flex-1 min-w-[200px] rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
          >
            {allSkills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.domain})
              </option>
            ))}
          </select>
          <select
            value={addProf}
            onChange={(e) => setAddProf(e.target.value as ProficiencyLevel)}
            className="rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <button
            type="button"
            onClick={handleAddSkill}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3EEFF] px-4 py-2 text-xs font-semibold text-[#4C1D95] hover:bg-[#E7DFFF]"
          >
            <Plus className="h-4 w-4" />
            Add Skill
          </button>
        </div>

        <div className="divide-y divide-[#F4F1FA]">
          {skills.map((entry) => {
            const node = graph.nodes[entry.skillId];
            return (
              <div
                key={entry.skillId}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm"
              >
                <div>
                  <div className="font-semibold text-[#1A1625]">
                    {node?.name || entry.skillId}
                  </div>
                  <div className="text-xs text-[#6B6482]">{node?.domain}</div>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={entry.proficiency}
                    onChange={(e) =>
                      handleChangeProficiency(
                        entry.skillId,
                        e.target.value as ProficiencyLevel
                      )
                    }
                    className="rounded-lg border border-[#DED8EC] bg-[#FCFBFE] px-2.5 py-1 text-xs"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(entry.skillId)}
                    className="rounded-lg p-1.5 text-[#9D174D] hover:bg-[#FDF2F8]"
                    aria-label="Remove skill"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Areas of Interest */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <h3 className="font-display text-base font-bold text-[#1A1625]">Areas of Interest</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {ALL_DOMAINS.map((domain) => {
            const active = interests.includes(domain);
            return (
              <button
                key={domain}
                type="button"
                onClick={() => toggleInterest(domain)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#6D4AFF] bg-[#F3EEFF] text-[#4C1D95]'
                    : 'border-[#E6E1F2] bg-white text-[#5E5676] hover:bg-[#FAF9FD]'
                }`}
              >
                {active && <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />}
                {domain}
              </button>
            );
          })}
        </div>
      </section>
    </form>
  );
}
