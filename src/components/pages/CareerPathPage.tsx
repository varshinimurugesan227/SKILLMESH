import React, { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  Edge,
  MarkerType,
  Node,
  ReactFlow,
} from '@xyflow/react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  ExternalLink,
  GitBranch,
  GitCompare,
  GraduationCap,
  Layers,
  ListOrdered,
  Network,
  Sparkles,
  TrendingUp,
  X,
  Youtube,
} from 'lucide-react';
import {
  compareStudentAgainstCareers,
  generateCareerRoadmapBFS,
} from '../../engine/graphAlgorithms';
import {
  CareerRole,
  CentralizedSkillGraph,
  LearningStatus,
  Module2AnalysisResult,
  PrerequisitePair,
  RelationshipType,
  SkillNode,
  StudentProfile,
} from '../../types/skillmesh';
import { SkillFlowNode, SkillFlowNodeData } from '../graph/SkillFlowNode';
import { Module1SkillGraph } from '../modules/Module1SkillGraph';
import { Module2SkillRanking } from '../modules/Module2SkillRanking';
import { Module3GraphTraversal } from '../modules/Module3GraphTraversal';

const nodeTypes = { skillNode: SkillFlowNode };

const PRIORITY_STYLES: Record<
  'Critical' | 'High' | 'Medium' | 'Exploratory',
  { bg: string; text: string }
> = {
  Critical: { bg: '#FDF2F8', text: '#9D174D' },
  High: { bg: '#F3EEFF', text: '#5B21B6' },
  Medium: { bg: '#EFF6FF', text: '#1E40AF' },
  Exploratory: { bg: '#F4F4F6', text: '#4B5563' },
};

interface CareerPathPageProps {
  student: StudentProfile;
  targetRole: CareerRole;
  careers: CareerRole[];
  skills: SkillNode[];
  graph: CentralizedSkillGraph;
  analysis: Module2AnalysisResult;
  prerequisites: PrerequisitePair[];
  manualRelated: PrerequisitePair[];
  threshold: number;
  progressMap: Record<string, LearningStatus>;
  onUpdateProgress: (skillId: string, status: LearningStatus) => void;
  onSelectAlternativeRole: (role: CareerRole) => void;
  onEditHomeSetup: () => void;
  onThresholdChange: (val: number) => void;
  onAddSkill: (skill: SkillNode) => void;
  onUpdateSkill: (skill: SkillNode) => void;
  onDeleteSkill: (skillId: string) => void;
  onAddEdge: (source: string, target: string, type: RelationshipType) => void;
  onDeleteEdge: (source: string, target: string, type: RelationshipType) => void;
  onResetGraph: () => void;
}

export function CareerPathPage({
  student,
  targetRole,
  careers,
  skills,
  graph,
  analysis,
  prerequisites,
  manualRelated,
  threshold,
  progressMap,
  onUpdateProgress,
  onSelectAlternativeRole,
  onEditHomeSetup,
  onThresholdChange,
  onAddSkill,
  onUpdateSkill,
  onDeleteSkill,
  onAddEdge,
  onDeleteEdge,
  onResetGraph,
}: CareerPathPageProps) {
  const [roadmapView, setRoadmapView] = useState<'graph' | 'steps'>('graph');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(
    analysis.recommendations[0]?.skill.id ||
      targetRole.requiredSkills[0]?.skillId ||
      student.existingSkills[0]?.skillId ||
      'python'
  );
  const [showAllRecommendations, setShowAllRecommendations] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>(() => [
    targetRole.id,
    ...analysis.alternativeCareers.slice(0, 3).map((a) => a.role.id),
  ]);

  // Collapsible Under-the-Hood Graph Module Inspector (Modules 1, 2, 3)
  const [showModuleInspector, setShowModuleInspector] = useState(false);
  const [activeInspectorTab, setActiveInspectorTab] = useState<'m1' | 'm2' | 'm3'>('m1');
  const [bfsStartOverride, setBfsStartOverride] = useState<string | undefined>(undefined);
  const [bfsTargetOverride, setBfsTargetOverride] = useState<string | undefined>(undefined);

  // Module 3: Multi-Source Prerequisite-Aware BFS Roadmap
  const roadmapBFS = useMemo(() => {
    return generateCareerRoadmapBFS(
      graph,
      student,
      targetRole,
      analysis.recommendations,
      progressMap
    );
  }, [graph, student, targetRole, analysis.recommendations, progressMap]);

  // Build React Flow Nodes & Edges for Graph View
  const { flowNodes, flowEdges } = useMemo(() => {
    const acquiredSet = new Set(roadmapBFS.acquiredSkillIds);
    const improveSet = new Set(roadmapBFS.improveSkillIds);
    const sequenceMap = new Map(
      roadmapBFS.recommendedSequence.map((s) => [s.skill.id, s])
    );
    const unreachableSet = new Set(
      roadmapBFS.unreachableTargets.map((u) => u.skill.id)
    );
    const activePathEdgeSet = new Set(
      roadmapBFS.activePathEdges.map((e) => `${e.source}->${e.target}`)
    );

    const bucketCol: Record<'acquired' | 'improve' | 'learn' | 'unreachable', SkillNode[]> = {
      acquired: [],
      improve: [],
      learn: [],
      unreachable: [],
    };

    for (const id of roadmapBFS.includedSkillIds) {
      const node = graph.nodes[id];
      if (!node) continue;
      if (acquiredSet.has(id)) {
        bucketCol.acquired.push(node);
      } else if (improveSet.has(id)) {
        bucketCol.improve.push(node);
      } else if (unreachableSet.has(id)) {
        bucketCol.unreachable.push(node);
      } else {
        bucketCol.learn.push(node);
      }
    }

    // Order learn column by BFS recommended sequence order
    bucketCol.learn.sort((a, b) => {
      const sa = sequenceMap.get(a.id)?.stepNumber ?? 99;
      const sb = sequenceMap.get(b.id)?.stepNumber ?? 99;
      return sa - sb;
    });

    const nodes: Node<SkillFlowNodeData>[] = [];
    const colX = {
      acquired: 40,
      improve: 320,
      learn: 600,
      unreachable: 600,
      goal: 910,
    };

    bucketCol.acquired.forEach((skill, idx) => {
      nodes.push({
        id: skill.id,
        type: 'skillNode',
        position: { x: colX.acquired, y: 50 + idx * 125 },
        data: {
          label: skill.name,
          domain: skill.domain,
          level: skill.level,
          subtitle: 'Already Acquired',
          highlightState: 'completed',
        },
      });
    });

    bucketCol.improve.forEach((skill, idx) => {
      const seq = sequenceMap.get(skill.id);
      nodes.push({
        id: skill.id,
        type: 'skillNode',
        position: { x: colX.improve, y: 50 + idx * 135 },
        data: {
          label: skill.name,
          domain: skill.domain,
          level: skill.level,
          subtitle: seq?.currentProficiency
            ? `Improve: ${seq.currentProficiency} → ${seq.requiredProficiency}`
            : 'Improve Proficiency',
          highlightState: 'learning',
          pprBadge: seq ? `Step ${seq.stepNumber}` : undefined,
        },
      });
    });

    bucketCol.learn.forEach((skill, idx) => {
      const seq = sequenceMap.get(skill.id);
      const isSelected = skill.id === selectedSkillId;
      nodes.push({
        id: skill.id,
        type: 'skillNode',
        position: { x: colX.learn, y: 50 + idx * 130 },
        data: {
          label: skill.name,
          domain: skill.domain,
          level: skill.level,
          subtitle: seq ? `Step ${seq.stepNumber} · BFS Depth ${seq.bfsDepth}` : 'To Learn',
          highlightState: isSelected ? 'selected' : 'recommended',
          pprBadge: seq ? `${seq.relevanceScore}%` : undefined,
        },
      });
    });

    const learnBaseY = 50 + bucketCol.learn.length * 130;
    bucketCol.unreachable.forEach((skill, idx) => {
      nodes.push({
        id: skill.id,
        type: 'skillNode',
        position: { x: colX.unreachable, y: learnBaseY + 20 + idx * 130 },
        data: {
          label: skill.name,
          domain: skill.domain,
          level: skill.level,
          subtitle: 'Unreachable (Missing Graph Link)',
          highlightState: 'target',
        },
      });
    });

    const maxRows = Math.max(
      1,
      bucketCol.acquired.length,
      bucketCol.improve.length,
      bucketCol.learn.length + bucketCol.unreachable.length
    );

    nodes.push({
      id: `career-${targetRole.id}`,
      type: 'skillNode',
      position: { x: colX.goal, y: Math.max(120, (maxRows * 125) / 2 - 40) },
      data: {
        label: targetRole.title,
        domain: targetRole.domain,
        level: 'Final Goal',
        subtitle: `${analysis.compatibilityPercentage}% Match`,
        highlightState: 'career',
      },
    });

    const includedSet = new Set(roadmapBFS.includedSkillIds);
    const edges: Edge[] = [];

    for (const e of graph.edges) {
      if (!includedSet.has(e.source) || !includedSet.has(e.target)) continue;
      const isPrereq = e.type === 'prerequisite';
      const isBfsActive =
        activePathEdgeSet.has(`${e.source}->${e.target}`) ||
        (!isPrereq && activePathEdgeSet.has(`${e.target}->${e.source}`));

      if (!isPrereq && !isBfsActive && e.cosineSimilarity < Math.max(0.32, threshold)) {
        continue;
      }

      edges.push({
        id: `roadmap-${e.id}`,
        source: e.source,
        target: e.target,
        type: 'smoothstep',
        animated: isBfsActive,
        label: isPrereq
          ? 'Prerequisite'
          : isBfsActive
          ? `Related (${e.cosineSimilarity.toFixed(2)})`
          : undefined,
        labelStyle: {
          fontSize: 10,
          fontFamily: 'JetBrains Mono, monospace',
          fill: isPrereq ? '#4C1D95' : '#475569',
        },
        labelBgStyle: { fill: '#FFFFFF', fillOpacity: 0.9 },
        style: {
          stroke: isBfsActive ? '#6D4AFF' : isPrereq ? '#8B5CF6' : '#CBD5E1',
          strokeWidth: isBfsActive ? 2.4 : isPrereq ? 1.8 : 1.1,
          strokeDasharray: isPrereq ? undefined : '5 4',
        },
        markerEnd: isPrereq
          ? { type: MarkerType.ArrowClosed, color: isBfsActive ? '#6D4AFF' : '#8B5CF6' }
          : undefined,
      });
    }

    // Connect reachable required career skills to Final Career Goal node
    for (const req of targetRole.requiredSkills) {
      if (includedSet.has(req.skillId) && !unreachableSet.has(req.skillId)) {
        edges.push({
          id: `goal-edge-${req.skillId}`,
          source: req.skillId,
          target: `career-${targetRole.id}`,
          type: 'smoothstep',
          style: { stroke: '#4338CA', strokeWidth: 1.5, strokeDasharray: '4 3' },
          markerEnd: { type: MarkerType.ArrowClosed, color: '#4338CA' },
        });
      }
    }

    return { flowNodes: nodes, flowEdges: edges };
  }, [graph, roadmapBFS, targetRole, analysis.compatibilityPercentage, selectedSkillId, threshold]);

  const inspectedSkill = graph.nodes[selectedSkillId] || graph.nodes[targetRole.requiredSkills[0]?.skillId] || skills[0];
  const inspectedStatus: LearningStatus = inspectedSkill
    ? progressMap[inspectedSkill.id] ||
      (student.existingSkills.some((s) => s.skillId === inspectedSkill.id)
        ? 'Completed'
        : 'Not Started')
    : 'Not Started';

  const inspectedConnections = useMemo(() => {
    if (!inspectedSkill) return [];
    return (graph.adjacencyList[inspectedSkill.id] || []).slice(0, 6).map((edge) => {
      const otherId = edge.source === inspectedSkill.id ? edge.target : edge.source;
      return {
        edge,
        other: graph.nodes[otherId],
        relation:
          edge.type === 'prerequisite'
            ? edge.source === inspectedSkill.id
              ? 'Unlocks'
              : 'Requires'
            : `Similarity ${edge.cosineSimilarity.toFixed(2)}`,
      };
    });
  }, [graph, inspectedSkill]);

  const comparisonList = useMemo(() => {
    const selectedRoles = careers.filter((c) => compareIds.includes(c.id));
    return compareStudentAgainstCareers(
      student,
      selectedRoles.length > 0 ? selectedRoles : careers.slice(0, 4),
      graph,
      progressMap
    );
  }, [careers, compareIds, student, graph, progressMap]);

  const visibleRecs = showAllRecommendations
    ? analysis.recommendations.slice(0, 12)
    : analysis.recommendations.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* 1. Career Skill Match Banner */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6D4AFF]">
              <span>My Career Path</span>
              <span aria-hidden="true">·</span>
              <span>{targetRole.domain}</span>
              <span aria-hidden="true">·</span>
              <span>{targetRole.avgSalaryRange}</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#1A1625] sm:text-3xl">
              Target Role: {targetRole.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#5E5676]">
              {targetRole.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <div className="flex items-center gap-4 rounded-2xl border border-[#EFEBF7] bg-[#FAF9FD] px-5 py-3.5">
              <div>
                <div className="text-xs font-medium text-[#5E5676]">Skill Match</div>
                <div className="font-mono text-3xl font-bold text-[#059669] tabular-nums">
                  {analysis.compatibilityPercentage}%
                </div>
              </div>
              <svg viewBox="0 0 80 80" className="h-14 w-14 shrink-0">
                <circle cx="40" cy="40" r="32" fill="none" stroke="#EFEBF7" strokeWidth="8" />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke="#6D4AFF"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(analysis.compatibilityPercentage / 100) * 201} 201`}
                  transform="rotate(-90 40 40)"
                />
              </svg>
            </div>

            <button
              type="button"
              onClick={onEditHomeSetup}
              className="rounded-xl border border-[#DCD4F4] bg-white px-4 py-2.5 text-xs font-semibold text-[#4C1D95] hover:bg-[#F3EEFF] whitespace-nowrap"
            >
              Update Skills / Change Goal
            </button>
          </div>
        </div>

        {/* 3-Column Readiness Breakdown: Existing / Improve / Missing */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#EFEBF7] pt-5 md:grid-cols-3">
          {/* Existing Skills */}
          <div className="rounded-xl border border-[#D1FAE5] bg-[#F6FEF9] p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#065F46]">
                <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                Existing Skills
              </span>
              <span className="font-mono text-xs font-bold text-[#059669] tabular-nums">
                {analysis.existingMatchedSkills.length}
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#1A1625]">
              {analysis.existingMatchedSkills.length === 0 ? (
                <li className="text-[#6B6482]">No existing skills added yet.</li>
              ) : (
                analysis.existingMatchedSkills.map((item) => (
                  <li key={item.skill.id} className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{item.skill.name}</span>
                    <span className="font-mono text-[11px] text-[#059669] shrink-0">
                      {item.proficiency}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Skills Requiring Improvement */}
          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFDF5] p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
                <ArrowUpCircle className="h-4 w-4 text-[#D97706]" />
                Skills Requiring Improvement
              </span>
              <span className="font-mono text-xs font-bold text-[#D97706] tabular-nums">
                {analysis.skillsRequiringImprovement.length}
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#1A1625]">
              {analysis.skillsRequiringImprovement.length === 0 ? (
                <li className="text-[#5E5676]">
                  All your existing skills meet target proficiency levels.
                </li>
              ) : (
                analysis.skillsRequiringImprovement.map((item) => (
                  <li key={item.skill.id} className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{item.skill.name}</span>
                    <span className="font-mono text-[11px] text-[#B45309] shrink-0">
                      {item.currentProficiency} → {item.requiredProficiency}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Missing Skills */}
          <div className="rounded-xl border border-[#FBCFE8] bg-[#FFF8FB] p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#9D174D]">
                <AlertCircle className="h-4 w-4 text-[#DB2777]" />
                Missing Required Skills
              </span>
              <span className="font-mono text-xs font-bold text-[#9D174D] tabular-nums">
                {analysis.missingRequiredSkills.length}
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#1A1625]">
              {analysis.missingRequiredSkills.length === 0 ? (
                <li className="text-[#059669] font-medium">
                  You already cover every required skill for {targetRole.title}!
                </li>
              ) : (
                analysis.missingRequiredSkills.map((item) => (
                  <li key={item.skill.id} className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{item.skill.name}</span>
                    <span className="font-mono text-[11px] text-[#9D174D] shrink-0">
                      {item.importance} · {item.requiredProficiency}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Interactive Career Roadmap (Module 1 + Module 3) */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-[#EFEBF7] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#6D4AFF]">
              Interactive Career Roadmap · Prerequisite & Path Engine
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#1A1625]">
              Your Step-by-Step Path to {targetRole.title}
            </h2>
            <p className="mt-1 text-xs text-[#5E5676]">
              Generated directly from your existing skills using graph connections and
              prerequisite-ordered Breadth-First Search.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-[#F3F0FA] p-1 text-xs font-semibold shrink-0 self-start">
            <button
              type="button"
              onClick={() => setRoadmapView('graph')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 transition-colors whitespace-nowrap ${
                roadmapView === 'graph'
                  ? 'bg-white text-[#1A1625] shadow-sm'
                  : 'text-[#5E5676] hover:text-[#1A1625]'
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              Graph View
            </button>
            <button
              type="button"
              onClick={() => setRoadmapView('steps')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 transition-colors whitespace-nowrap ${
                roadmapView === 'steps'
                  ? 'bg-white text-[#1A1625] shadow-sm'
                  : 'text-[#5E5676] hover:text-[#1A1625]'
              }`}
            >
              <ListOrdered className="h-3.5 w-3.5" />
              Step-by-Step View
            </button>
          </div>
        </div>

        {/* Unreachable Target Diagnostic (never invent a fake path) */}
        {roadmapBFS.unreachableTargets.length > 0 && (
          <div className="rounded-xl border border-[#FBCFE8] bg-[#FDF2F8] p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#9D174D]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Unreachable Career Skill{roadmapBFS.unreachableTargets.length > 1 ? 's' : ''}{' '}
                Detected ({roadmapBFS.unreachableTargets.length}) — Missing Graph Connections
              </span>
            </div>
            <div className="space-y-2 text-xs text-[#831843]">
              {roadmapBFS.unreachableTargets.map((item) => (
                <div
                  key={item.skill.id}
                  className="rounded-lg border border-[#F9A8D4]/60 bg-white/80 p-3"
                >
                  <div className="font-semibold text-[#1A1625]">{item.skill.name}</div>
                  <p className="mt-0.5">{item.reason}</p>
                  {item.missingPrerequisites.length > 0 && (
                    <p className="mt-1 font-medium text-[#9D174D]">
                      Missing prerequisites to connect first:{' '}
                      {item.missingPrerequisites.map((p) => p.name).join(', ')}
                    </p>
                  )}
                  {item.closestGraphNeighbors.length > 0 && (
                    <p className="mt-1 text-[#5E5676]">
                      Related skills linked to {item.skill.name}:{' '}
                      {item.closestGraphNeighbors.map((n) => n.name).join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {roadmapView === 'graph' ? (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="xl:col-span-8 rounded-xl border border-[#E6E1F2] overflow-hidden bg-[#FAF9FD]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEBF7] bg-white px-4 py-2.5 text-xs text-[#5E5676]">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-medium text-[#065F46]">
                    Acquired ({roadmapBFS.acquiredSkillIds.length})
                  </span>
                  <span className="font-medium text-[#1E40AF]">
                    To Improve ({roadmapBFS.improveSkillIds.length})
                  </span>
                  <span className="font-medium text-[#5B21B6]">
                    Recommended Sequence ({roadmapBFS.recommendedSequence.length})
                  </span>
                  <span className="font-medium text-[#312E81]">Final Goal</span>
                </div>
                <span className="text-[11px]">Click any skill node to view resources</span>
              </div>

              <div className="h-[500px] w-full">
                <ReactFlow
                  nodes={flowNodes}
                  edges={flowEdges}
                  nodeTypes={nodeTypes}
                  onNodeClick={(_, node) => {
                    if (!node.id.startsWith('career-')) {
                      setSelectedSkillId(node.id);
                    }
                  }}
                  fitView
                  fitViewOptions={{ padding: 0.16 }}
                  minZoom={0.25}
                  maxZoom={1.7}
                >
                  <Background color="#E2DCF2" gap={22} size={1} />
                  <Controls />
                </ReactFlow>
              </div>
            </div>

            {/* Side Skill Inspector */}
            <aside className="xl:col-span-4 rounded-xl border border-[#E6E1F2] bg-[#FAF9FD] p-5 space-y-4">
              {inspectedSkill && (
                <>
                  <div className="border-b border-[#EFEBF7] pb-3">
                    <div className="text-xs font-semibold text-[#6D4AFF]">
                      {inspectedSkill.domain} · {inspectedSkill.level}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#1A1625]">
                      {inspectedSkill.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#524A6B]">
                      {inspectedSkill.description}
                    </p>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-[#433C59]">
                      Your Learning Progress
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {(['Not Started', 'Currently Learning', 'Completed'] as LearningStatus[]).map(
                        (status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => onUpdateProgress(inspectedSkill.id, status)}
                            className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                              inspectedStatus === status
                                ? 'border-[#6D4AFF] bg-[#F3EEFF] text-[#4C1D95]'
                                : 'border-[#E6E1F2] bg-white text-[#5E5676] hover:bg-[#FAF9FD]'
                            }`}
                          >
                            {status}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Connected Skills in Graph */}
                  <div className="border-t border-[#EFEBF7] pt-3">
                    <div className="text-xs font-semibold text-[#433C59]">
                      Connected Skills in Graph
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {inspectedConnections.length === 0 ? (
                        <p className="text-xs text-[#6B6482]">No direct connections above threshold.</p>
                      ) : (
                        inspectedConnections.map(({ edge, other, relation }) =>
                          other ? (
                            <button
                              key={edge.id}
                              type="button"
                              onClick={() => setSelectedSkillId(other.id)}
                              className="flex w-full items-center justify-between rounded-lg border border-[#EFEBF7] bg-white px-2.5 py-1.5 text-left text-xs hover:border-[#6D4AFF]"
                            >
                              <span className="font-medium text-[#1A1625] truncate pr-2">
                                {other.name}
                              </span>
                              <span className="font-mono text-[11px] text-[#6D4AFF] shrink-0">
                                {relation}
                              </span>
                            </button>
                          ) : null
                        )
                      )}
                    </div>
                  </div>

                  {/* Verified Resources */}
                  <div className="border-t border-[#EFEBF7] pt-3 space-y-2">
                    <div className="text-xs font-semibold text-[#433C59]">Learning Resources</div>
                    <a
                      href={inspectedSkill.resources.youtube.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-lg border border-[#EFEBF7] bg-white px-3 py-2 text-xs hover:border-[#6D4AFF]"
                    >
                      <span className="truncate pr-2 font-medium text-[#1A1625]">
                        Video: {inspectedSkill.resources.youtube.title}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6D4AFF]" />
                    </a>
                    <a
                      href={inspectedSkill.resources.freeCourse.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-lg border border-[#EFEBF7] bg-white px-3 py-2 text-xs hover:border-[#6D4AFF]"
                    >
                      <span className="truncate pr-2 font-medium text-[#1A1625]">
                        Course: {inspectedSkill.resources.freeCourse.title}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6D4AFF]" />
                    </a>
                    <a
                      href={inspectedSkill.resources.documentation.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-lg border border-[#EFEBF7] bg-white px-3 py-2 text-xs hover:border-[#6D4AFF]"
                    >
                      <span className="truncate pr-2 font-medium text-[#1A1625]">
                        Docs: {inspectedSkill.resources.documentation.title}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6D4AFF]" />
                    </a>
                  </div>
                </>
              )}
            </aside>
          </div>
        ) : (
          /* STEP-BY-STEP ROADMAP VIEW */
          <div className="space-y-6">
            {/* Stage 0: Already Acquired */}
            <div className="rounded-xl border border-[#D1FAE5] bg-[#F6FEF9] p-4">
              <div className="text-xs font-bold text-[#065F46]">
                Foundation · Skills Already Acquired ({roadmapBFS.acquiredSkillIds.length})
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {roadmapBFS.acquiredSkillIds.length === 0 ? (
                  <span className="text-xs text-[#5E5676]">
                    Add your current skills on Home to start from your existing foundation.
                  </span>
                ) : (
                  roadmapBFS.acquiredSkillIds.map((id) => (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7F3D0] bg-white px-3 py-1.5 text-xs font-semibold text-[#065F46]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {graph.nodes[id]?.name || id}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Ordered Learning Sequence (BFS + Prerequisite-Sorted) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#1A1625]">
                  Recommended Learning Sequence ({roadmapBFS.recommendedSequence.length} Steps)
                </h3>
                <span className="text-xs text-[#6B6482]">
                  Prerequisites always scheduled before dependent skills
                </span>
              </div>

              {roadmapBFS.recommendedSequence.length === 0 ? (
                <div className="rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-4 text-xs text-[#5E5676]">
                  {roadmapBFS.unreachableTargets.length === 0
                    ? `You have already mastered every reachable skill required for ${targetRole.title}!`
                    : 'Only unreachable skills remain — see the missing graph connections alert above.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {roadmapBFS.recommendedSequence.map((item) => {
                    const status = progressMap[item.skill.id] || 'Not Started';
                    return (
                      <div
                        key={item.skill.id}
                        className="rounded-xl border border-[#E6E1F2] bg-[#FAF9FD] p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#6D4AFF] font-mono text-xs font-bold text-white">
                            {item.stepNumber}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-display text-base font-bold text-[#1A1625]">
                                {item.skill.name}
                              </span>
                              <span className="text-[#6B6482]">· {item.skill.domain}</span>
                              {item.category === 'improve' && (
                                <span className="font-semibold text-[#B45309]">
                                  · Improve ({item.currentProficiency} → {item.requiredProficiency})
                                </span>
                              )}
                              {item.category === 'missing-required' && (
                                <span className="font-semibold text-[#9D174D]">
                                  · Missing Core Skill
                                </span>
                              )}
                              {item.category === 'bridge-prerequisite' && (
                                <span className="font-semibold text-[#4C1D95]">
                                  · Prerequisite Bridge
                                </span>
                              )}
                            </div>

                            {item.pathFromStart.length > 1 && (
                              <div className="mt-1 flex flex-wrap items-center gap-1 text-xs text-[#5E5676]">
                                <span className="font-semibold text-[#433C59]">Path:</span>
                                {item.pathFromStart.map((pid, idx) => (
                                  <React.Fragment key={pid}>
                                    <span>{graph.nodes[pid]?.name || pid}</span>
                                    {idx < item.pathFromStart.length - 1 && <span>→</span>}
                                  </React.Fragment>
                                ))}
                              </div>
                            )}

                            {item.prerequisiteIds.length > 0 && (
                              <div className="mt-1 text-xs text-[#6B6482]">
                                Prerequisites:{' '}
                                {item.prerequisiteIds
                                  .map((pid) => graph.nodes[pid]?.name || pid)
                                  .join(', ')}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <a
                            href={item.skill.resources.freeCourse.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#DED8EC] bg-white px-3 py-1.5 text-xs font-medium text-[#433C59] hover:border-[#6D4AFF]"
                          >
                            Course
                            <ExternalLink className="h-3 w-3 text-[#6D4AFF]" />
                          </a>
                          <select
                            aria-label={`Progress for ${item.skill.name}`}
                            value={status}
                            onChange={(e) =>
                              onUpdateProgress(item.skill.id, e.target.value as LearningStatus)
                            }
                            className="rounded-lg border border-[#DED8EC] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1A1625]"
                          >
                            <option value="Not Started">Not Started</option>
                            <option value="Currently Learning">Currently Learning</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Final Career Goal Milestone */}
            <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#4338CA]">Final Career Goal</div>
                <div className="font-display text-lg font-bold text-[#1A1625]">
                  {targetRole.title} ({targetRole.domain})
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-[#312E81]">
                {targetRole.avgSalaryRange}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 3. MODULE 2: "Skills You Should Learn Next" (Personalized PageRank Recommendations) */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#EFEBF7] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#6D4AFF]">
              Personalized Skill Ranking · Tailored to Your Profile
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#1A1625]">
              Skills You Should Learn Next
            </h2>
            <p className="mt-0.5 text-xs text-[#5E5676]">
              Ranked by Personalized PageRank relevance to your current skills and{' '}
              <span className="font-semibold text-[#1A1625]">{targetRole.title}</span> goals.
            </p>
          </div>
          {analysis.recommendations.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllRecommendations((v) => !v)}
              className="self-start text-xs font-semibold text-[#6D4AFF] hover:underline whitespace-nowrap"
            >
              {showAllRecommendations ? 'Show Top 6' : 'Show Top 12 Recommendations'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleRecs.map((rec, idx) => {
            const pStyle = PRIORITY_STYLES[rec.priority];
            const status = progressMap[rec.skill.id] || 'Not Started';
            return (
              <article
                key={rec.skill.id}
                className="rounded-xl border border-[#E6E1F2] bg-[#FAF9FD] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#5E5676]">
                        <span className="font-mono font-bold text-[#6D4AFF]">#{idx + 1}</span>
                        <span>{rec.skill.domain}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          style={{ backgroundColor: pStyle.bg, color: pStyle.text }}
                          className="rounded px-2 py-0.5 text-[11px] font-semibold"
                        >
                          {rec.priority} Priority
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#1A1625]">
                        {rec.skill.name}
                      </h3>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-lg font-bold text-[#4C1D95] tabular-nums">
                        {rec.normalizedScore}%
                      </div>
                      <div className="text-[11px] text-[#6B6482]">Relevance</div>
                    </div>
                  </div>

                  {/* Why Recommended */}
                  <div className="text-xs leading-relaxed text-[#433C59]">
                    <span className="font-semibold text-[#1A1625]">Why recommended: </span>
                    {rec.reason}
                  </div>

                  {/* Prerequisites */}
                  <div className="text-xs text-[#524A6B]">
                    <span className="font-semibold text-[#1A1625]">Prerequisites: </span>
                    {rec.allPrerequisites.length === 0 ? (
                      <span>None required — ready to begin immediately</span>
                    ) : (
                      <span>
                        {rec.allPrerequisites
                          .map((p) => `${p.skill.name} (${p.met ? 'Met' : 'Needed'})`)
                          .join(', ')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Learning Resources + Action */}
                <div className="border-t border-[#EFEBF7] pt-3 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <a
                      href={rec.skill.resources.youtube.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E6E1F2] bg-white px-2.5 py-1.5 font-medium text-[#1A1625] hover:border-[#6D4AFF]"
                    >
                      <Youtube className="h-3.5 w-3.5 text-[#DC2626]" />
                      Tutorial
                    </a>
                    <a
                      href={rec.skill.resources.freeCourse.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E6E1F2] bg-white px-2.5 py-1.5 font-medium text-[#1A1625] hover:border-[#6D4AFF]"
                    >
                      <GraduationCap className="h-3.5 w-3.5 text-[#2563EB]" />
                      Course
                    </a>
                    <a
                      href={rec.skill.resources.documentation.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E6E1F2] bg-white px-2.5 py-1.5 font-medium text-[#1A1625] hover:border-[#6D4AFF]"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-[#6D4AFF]" />
                      Docs
                    </a>
                    <a
                      href={rec.skill.resources.practiceSite.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E6E1F2] bg-white px-2.5 py-1.5 font-medium text-[#1A1625] hover:border-[#6D4AFF]"
                    >
                      <Code2 className="h-3.5 w-3.5 text-[#059669]" />
                      Practice
                    </a>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setBfsStartOverride(student.existingSkills[0]?.skillId || 'python');
                        setBfsTargetOverride(rec.skill.id);
                        setShowModuleInspector(true);
                        setActiveInspectorTab('m3');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D4AFF] hover:underline"
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      Trace BFS Route
                    </button>

                    <select
                      aria-label={`Learning status for ${rec.skill.name}`}
                      value={status}
                      onChange={(e) =>
                        onUpdateProgress(rec.skill.id, e.target.value as LearningStatus)
                      }
                      className="rounded-lg border border-[#DED8EC] bg-white px-2.5 py-1 text-xs font-semibold text-[#1A1625]"
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="Currently Learning">Currently Learning</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Alternative Career Suggestions */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#EFEBF7] pb-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1A1625] flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#2563EB]" />
              Alternative Career Suggestions
            </h2>
            <p className="mt-0.5 text-xs text-[#5E5676]">
              Related career paths matched against your existing skills across the Career Database.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#DCD4F4] bg-[#FAF9FD] px-3.5 py-2 text-xs font-semibold text-[#4C1D95] hover:bg-[#F3EEFF] whitespace-nowrap"
          >
            <GitCompare className="h-3.5 w-3.5" />
            Compare Careers Side-by-Side
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {analysis.alternativeCareers.slice(0, 6).map((alt) => (
            <div
              key={alt.role.id}
              className="rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-4 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#5E5676]">{alt.role.domain}</span>
                  <span className="font-mono font-bold text-[#2563EB] tabular-nums">
                    {alt.compatibilityPercentage}% Match
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#1A1625]">
                  {alt.role.title}
                </h3>

                <div className="text-xs text-[#524A6B]">
                  <span className="font-semibold text-[#065F46]">Matching skills: </span>
                  {alt.matchedSkills.length > 0
                    ? alt.matchedSkills.map((s) => s.name).join(', ')
                    : 'Foundational transferable skills'}
                </div>

                <div className="text-xs text-[#524A6B]">
                  <span className="font-semibold text-[#9D174D]">
                    Additional skills required:{' '}
                  </span>
                  {alt.additionalSkillsRequired.length > 0
                    ? alt.additionalSkillsRequired
                        .slice(0, 4)
                        .map(
                          (req) =>
                            `${req.skill.name}${req.status === 'improve' ? ' (upgrade)' : ''}`
                        )
                        .join(', ') +
                      (alt.additionalSkillsRequired.length > 4
                        ? ` +${alt.additionalSkillsRequired.length - 4} more`
                        : '')
                    : 'All required skills met!'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectAlternativeRole(alt.role);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white border border-[#DCD4F4] px-3 py-2 text-xs font-semibold text-[#4C1D95] transition-colors hover:bg-[#F3EEFF]"
              >
                <Compass className="h-3.5 w-3.5" />
                Select & Regenerate Roadmap
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Collapsible Core Graph Modules Workbench (Modules 1, 2, 3 Full Algorithm Inspector) */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setShowModuleInspector((v) => !v)}
          className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-[#FAF9FD] transition-colors"
        >
          <div>
            <div className="text-xs font-semibold text-[#6D4AFF]">
              Algorithmic Transparency · Shared Graph Engine
            </div>
            <div className="font-display text-base font-bold text-[#1A1625]">
              Inspect Core Graph Modules (Module 1: Skill Graph · Module 2: PPR · Module 3: BFS Traversal)
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD4F4] bg-[#F8F6FD] px-3 py-1.5 text-xs font-semibold text-[#4C1D95] shrink-0">
            {showModuleInspector ? (
              <>
                Hide Modules
                <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Open Modules
                <ChevronDown className="h-4 w-4" />
              </>
            )}
          </span>
        </button>

        {showModuleInspector && (
          <div className="border-t border-[#EFEBF7] p-6 space-y-6 bg-[#FCFBFE]">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveInspectorTab('m1')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  activeInspectorTab === 'm1'
                    ? 'bg-[#6D4AFF] text-white'
                    : 'border border-[#E6E1F2] bg-white text-[#433C59]'
                }`}
              >
                <Network className="h-3.5 w-3.5" />
                Module 1: Skill Graph & Cosine Similarity
              </button>
              <button
                type="button"
                onClick={() => setActiveInspectorTab('m2')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  activeInspectorTab === 'm2'
                    ? 'bg-[#6D4AFF] text-white'
                    : 'border border-[#E6E1F2] bg-white text-[#433C59]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Module 2: Personalized PageRank Details
              </button>
              <button
                type="button"
                onClick={() => setActiveInspectorTab('m3')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  activeInspectorTab === 'm3'
                    ? 'bg-[#6D4AFF] text-white'
                    : 'border border-[#E6E1F2] bg-white text-[#433C59]'
                }`}
              >
                <GitBranch className="h-3.5 w-3.5" />
                Module 3: BFS Queue Traversal Explorer
              </button>
            </div>

            {activeInspectorTab === 'm1' && (
              <Module1SkillGraph
                graph={graph}
                skills={skills}
                prerequisites={prerequisites}
                manualRelated={manualRelated}
                threshold={threshold}
                onThresholdChange={onThresholdChange}
                onAddSkill={onAddSkill}
                onUpdateSkill={onUpdateSkill}
                onDeleteSkill={onDeleteSkill}
                onAddEdge={onAddEdge}
                onDeleteEdge={onDeleteEdge}
                onResetGraph={onResetGraph}
              />
            )}

            {activeInspectorTab === 'm2' && (
              <Module2SkillRanking
                graph={graph}
                student={student}
                targetRole={targetRole}
                analysis={analysis}
                onExploreSkillInBFS={(skillId) => {
                  setBfsStartOverride(student.existingSkills[0]?.skillId || 'python');
                  setBfsTargetOverride(skillId);
                  setActiveInspectorTab('m3');
                }}
                onSelectAlternativeRole={onSelectAlternativeRole}
                onStartLearningSkill={(skillId) => onUpdateProgress(skillId, 'Currently Learning')}
              />
            )}

            {activeInspectorTab === 'm3' && (
              <Module3GraphTraversal
                graph={graph}
                student={student}
                targetRole={targetRole}
                initialStartSkillId={bfsStartOverride}
                initialTargetSkillId={bfsTargetOverride}
              />
            )}
          </div>
        )}
      </section>

      {/* Side-by-Side Career Comparison Modal */}
      {showCompareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1625]/45 p-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#EFEBF7] pb-3">
              <div>
                <div className="text-xs font-semibold text-[#6D4AFF]">Career Comparison</div>
                <h3 className="font-display text-lg font-bold text-[#1A1625]">
                  Compare Multiple Careers Against Your Skills
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="rounded-lg p-1.5 text-[#5E5676] hover:bg-[#F3F0FA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {careers.map((c) => {
                const selected = compareIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setCompareIds((prev) =>
                        prev.includes(c.id)
                          ? prev.length > 1
                            ? prev.filter((id) => id !== c.id)
                            : prev
                          : prev.length >= 4
                          ? [...prev.slice(1), c.id]
                          : [...prev, c.id]
                      )
                    }
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                      selected
                        ? 'border-[#6D4AFF] bg-[#F3EEFF] text-[#4C1D95]'
                        : 'border-[#E6E1F2] bg-white text-[#5E5676]'
                    }`}
                  >
                    {c.title}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {comparisonList.map((item) => (
                <div
                  key={item.role.id}
                  className="rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs text-[#6B6482]">{item.role.domain}</div>
                      <div className="font-display text-base font-bold text-[#1A1625]">
                        {item.role.title}
                      </div>
                    </div>
                    <div className="font-mono text-xl font-bold text-[#059669]">
                      {item.compatibilityPercentage}%
                    </div>
                  </div>
                  <div className="text-xs text-[#524A6B]">
                    <span className="font-semibold text-[#065F46]">Matched: </span>
                    {item.matchedSkills.length > 0
                      ? item.matchedSkills.map((m) => m.skill.name).join(', ')
                      : 'None'}
                  </div>
                  <div className="text-xs text-[#524A6B]">
                    <span className="font-semibold text-[#B45309]">Needs Upgrade: </span>
                    {item.improvementNeededSkills.length > 0
                      ? item.improvementNeededSkills
                          .map((i) => `${i.skill.name} (${i.currentProficiency}→${i.requiredProficiency})`)
                          .join(', ')
                      : 'None'}
                  </div>
                  <div className="text-xs text-[#524A6B]">
                    <span className="font-semibold text-[#9D174D]">Missing: </span>
                    {item.missingRequiredSkills.length > 0
                      ? item.missingRequiredSkills.map((m) => m.skill.name).join(', ')
                      : 'None'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectAlternativeRole(item.role);
                      setShowCompareModal(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#6D4AFF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5B39E8]"
                  >
                    Switch to {item.role.title}
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
