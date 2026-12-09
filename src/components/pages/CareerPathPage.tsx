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
          subtitle: 'Your Skills',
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
            ? `${seq.currentProficiency} → ${seq.requiredProficiency}`
            : 'Skills to Improve',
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
          subtitle: seq ? `Step ${seq.stepNumber}` : 'Skills to Learn',
          highlightState: isSelected ? 'selected' : 'recommended',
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
          subtitle: 'Missing Link',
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
    <div className="space-y-6">
      {/* 1. Career Skill Match Banner */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-semibold text-[#6D4AFF]">{targetRole.domain}</span>
            <h1 className="mt-0.5 font-display text-2xl font-bold text-[#1A1625]">
              {targetRole.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="flex items-center gap-3 rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-4 py-2.5">
              <div>
                <div className="text-xs text-[#5E5676]">Skill Match</div>
                <div className="font-mono text-2xl font-bold text-[#059669] tabular-nums">
                  {analysis.compatibilityPercentage}%
                </div>
              </div>
              <svg viewBox="0 0 80 80" className="h-12 w-12 shrink-0">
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
              Edit Skills
            </button>
          </div>
        </div>

        {/* 3-Column Breakdown */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#EFEBF7] pt-4 md:grid-cols-3">
          {/* Your Skills */}
          <div className="rounded-xl border border-[#D1FAE5] bg-[#F6FEF9] p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#065F46]">
                <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                Your Skills
              </span>
              <span className="font-mono text-xs font-bold text-[#059669] tabular-nums">
                {analysis.existingMatchedSkills.length}
              </span>
            </div>
            <ul className="mt-2 space-y-1 text-xs text-[#1A1625]">
              {analysis.existingMatchedSkills.length === 0 ? (
                <li className="text-[#6B6482]">None added yet</li>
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

          {/* Skills to Improve */}
          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFDF5] p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
                <ArrowUpCircle className="h-4 w-4 text-[#D97706]" />
                Skills to Improve
              </span>
              <span className="font-mono text-xs font-bold text-[#D97706] tabular-nums">
                {analysis.skillsRequiringImprovement.length}
              </span>
            </div>
            <ul className="mt-2 space-y-1 text-xs text-[#1A1625]">
              {analysis.skillsRequiringImprovement.length === 0 ? (
                <li className="text-[#5E5676]">All levels on track</li>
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

          {/* Skills to Learn */}
          <div className="rounded-xl border border-[#FBCFE8] bg-[#FFF8FB] p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#9D174D]">
                <AlertCircle className="h-4 w-4 text-[#DB2777]" />
                Skills to Learn
              </span>
              <span className="font-mono text-xs font-bold text-[#9D174D] tabular-nums">
                {analysis.missingRequiredSkills.length}
              </span>
            </div>
            <ul className="mt-2 space-y-1 text-xs text-[#1A1625]">
              {analysis.missingRequiredSkills.length === 0 ? (
                <li className="text-[#059669] font-medium">All required skills covered</li>
              ) : (
                analysis.missingRequiredSkills.map((item) => (
                  <li key={item.skill.id} className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{item.skill.name}</span>
                    <span className="font-mono text-[11px] text-[#9D174D] shrink-0">
                      {item.requiredProficiency}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Career Roadmap (Module 1 + Module 3) */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#EFEBF7] pb-3.5">
          <h2 className="font-display text-lg font-bold text-[#1A1625]">Career Roadmap</h2>

          <div className="inline-flex rounded-xl bg-[#F3F0FA] p-1 text-xs font-semibold shrink-0 self-start">
            <button
              type="button"
              onClick={() => setRoadmapView('graph')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 transition-colors whitespace-nowrap ${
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
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 transition-colors whitespace-nowrap ${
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

        {/* Unreachable Target Diagnostic */}
        {roadmapBFS.unreachableTargets.length > 0 && (
          <div className="rounded-xl border border-[#FBCFE8] bg-[#FDF2F8] p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#9D174D]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Missing connections for {roadmapBFS.unreachableTargets.length} skill
                {roadmapBFS.unreachableTargets.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-[#831843]">
              {roadmapBFS.unreachableTargets.map((item) => (
                <div
                  key={item.skill.id}
                  className="rounded-lg border border-[#F9A8D4]/60 bg-white/80 px-3 py-2"
                >
                  <span className="font-semibold text-[#1A1625]">{item.skill.name}: </span>
                  <span>{item.reason}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {roadmapView === 'graph' ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="xl:col-span-8 rounded-xl border border-[#E6E1F2] overflow-hidden bg-[#FAF9FD]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEBF7] bg-white px-4 py-2 text-xs text-[#5E5676]">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-semibold text-[#065F46]">
                    Your Skills ({roadmapBFS.acquiredSkillIds.length})
                  </span>
                  <span className="font-semibold text-[#1E40AF]">
                    Skills to Improve ({roadmapBFS.improveSkillIds.length})
                  </span>
                  <span className="font-semibold text-[#5B21B6]">
                    Skills to Learn ({roadmapBFS.recommendedSequence.length})
                  </span>
                  <span className="font-semibold text-[#312E81]">Your Career Goal</span>
                </div>
                <span className="text-[11px]">Click a node for details</span>
              </div>

              <div className="h-[460px] w-full">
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

            {/* Compact Side Inspector */}
            <aside className="xl:col-span-4 rounded-xl border border-[#E6E1F2] bg-[#FAF9FD] p-4 space-y-3.5">
              {inspectedSkill && (
                <>
                  <div className="border-b border-[#EFEBF7] pb-2.5">
                    <div className="text-xs font-semibold text-[#6D4AFF]">
                      {inspectedSkill.domain}
                    </div>
                    <h3 className="mt-0.5 font-display text-base font-bold text-[#1A1625]">
                      {inspectedSkill.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[#524A6B]">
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
          <div className="space-y-5">
            {/* Your Skills */}
            <div className="rounded-xl border border-[#D1FAE5] bg-[#F6FEF9] p-4">
              <div className="text-xs font-bold text-[#065F46]">
                Your Skills ({roadmapBFS.acquiredSkillIds.length})
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {roadmapBFS.acquiredSkillIds.length === 0 ? (
                  <span className="text-xs text-[#5E5676]">No existing skills added yet.</span>
                ) : (
                  roadmapBFS.acquiredSkillIds.map((id) => (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7F3D0] bg-white px-3 py-1 text-xs font-semibold text-[#065F46]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {graph.nodes[id]?.name || id}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Skills to Learn / Improve */}
            <div className="space-y-2.5">
              <h3 className="font-display text-base font-bold text-[#1A1625]">
                Skills to Learn ({roadmapBFS.recommendedSequence.length})
              </h3>

              {roadmapBFS.recommendedSequence.length === 0 ? (
                <div className="rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-4 text-xs text-[#5E5676]">
                  {roadmapBFS.unreachableTargets.length === 0
                    ? `You have all skills required for ${targetRole.title}.`
                    : 'Only unlinked skills remain — see notice above.'}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {roadmapBFS.recommendedSequence.map((item) => {
                    const status = progressMap[item.skill.id] || 'Not Started';
                    return (
                      <div
                        key={item.skill.id}
                        className="rounded-xl border border-[#E6E1F2] bg-[#FAF9FD] p-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#6D4AFF] font-mono text-xs font-bold text-white">
                            {item.stepNumber}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-display text-sm font-bold text-[#1A1625]">
                                {item.skill.name}
                              </span>
                              {item.category === 'improve' && (
                                <span className="font-semibold text-[#B45309]">
                                  · Skills to Improve ({item.currentProficiency} →{' '}
                                  {item.requiredProficiency})
                                </span>
                              )}
                            </div>

                            {item.pathFromStart.length > 1 && (
                              <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] text-[#5E5676]">
                                {item.pathFromStart.map((pid, idx) => (
                                  <React.Fragment key={pid}>
                                    <span>{graph.nodes[pid]?.name || pid}</span>
                                    {idx < item.pathFromStart.length - 1 && <span>→</span>}
                                  </React.Fragment>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={item.skill.resources.freeCourse.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#DED8EC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#433C59] hover:border-[#6D4AFF]"
                          >
                            Learn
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
                            <option value="Currently Learning">Learning</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Your Career Goal */}
            <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#4338CA]">Your Career Goal</div>
                <div className="font-display text-base font-bold text-[#1A1625]">
                  {targetRole.title}
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-[#312E81]">
                {targetRole.domain}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 3. MODULE 2: Skills You Should Learn Next */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-[#EFEBF7] pb-3">
          <h2 className="font-display text-lg font-bold text-[#1A1625]">
            Skills You Should Learn Next
          </h2>
          {analysis.recommendations.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllRecommendations((v) => !v)}
              className="text-xs font-semibold text-[#6D4AFF] hover:underline whitespace-nowrap"
            >
              {showAllRecommendations ? 'Show Less' : 'Show More'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleRecs.map((rec) => {
            const pStyle = PRIORITY_STYLES[rec.priority];
            const oneLineReason = rec.needsImprovement
              ? `Upgrade ${rec.currentProficiency} → ${rec.requiredProficiency} for ${targetRole.title}`
              : rec.isRequiredMissing
              ? `Core skill needed for ${targetRole.title}`
              : rec.reason.split(' · ')[0];
            return (
              <article
                key={rec.skill.id}
                className="rounded-xl border border-[#E6E1F2] bg-[#FAF9FD] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#1A1625] leading-snug">
                      {rec.skill.name}
                    </h3>
                    <span
                      style={{ backgroundColor: pStyle.bg, color: pStyle.text }}
                      className="rounded px-2 py-0.5 text-[11px] font-semibold shrink-0"
                    >
                      {rec.priority}
                    </span>
                  </div>
                  <p className="line-clamp-1 text-xs text-[#524A6B]">{oneLineReason}</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-[#EFEBF7] pt-2.5 text-xs">
                  <a
                    href={rec.skill.resources.youtube.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E6E1F2] bg-white px-2.5 py-1 font-medium text-[#1A1625] hover:border-[#6D4AFF]"
                  >
                    <Youtube className="h-3 w-3 text-[#DC2626]" />
                    Video
                  </a>
                  <a
                    href={rec.skill.resources.freeCourse.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E6E1F2] bg-white px-2.5 py-1 font-medium text-[#1A1625] hover:border-[#6D4AFF]"
                  >
                    <GraduationCap className="h-3 w-3 text-[#2563EB]" />
                    Course
                  </a>
                  <a
                    href={rec.skill.resources.documentation.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E6E1F2] bg-white px-2.5 py-1 font-medium text-[#1A1625] hover:border-[#6D4AFF]"
                  >
                    <BookOpen className="h-3 w-3 text-[#6D4AFF]" />
                    Docs
                  </a>
                  <a
                    href={rec.skill.resources.practiceSite.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E6E1F2] bg-white px-2.5 py-1 font-medium text-[#1A1625] hover:border-[#6D4AFF]"
                  >
                    <Code2 className="h-3 w-3 text-[#059669]" />
                    Practice
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Alternative Careers */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-[#EFEBF7] pb-3">
          <h2 className="font-display text-lg font-bold text-[#1A1625] flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#2563EB]" />
            Alternative Careers
          </h2>
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD4F4] bg-[#FAF9FD] px-3 py-1.5 text-xs font-semibold text-[#4C1D95] hover:bg-[#F3EEFF] whitespace-nowrap"
          >
            <GitCompare className="h-3.5 w-3.5" />
            Compare Careers
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {analysis.alternativeCareers.slice(0, 6).map((alt) => (
            <div
              key={alt.role.id}
              className="rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[#1A1625] truncate">
                    {alt.role.title}
                  </h3>
                  <span className="font-mono text-xs font-bold text-[#2563EB] tabular-nums shrink-0">
                    {alt.compatibilityPercentage}% Match
                  </span>
                </div>

                <p className="line-clamp-2 text-xs text-[#524A6B]">
                  <span className="font-semibold text-[#9D174D]">Missing skills: </span>
                  {alt.additionalSkillsRequired.length > 0
                    ? alt.additionalSkillsRequired
                        .slice(0, 3)
                        .map((req) => req.skill.name)
                        .join(', ') +
                      (alt.additionalSkillsRequired.length > 3
                        ? ` +${alt.additionalSkillsRequired.length - 3}`
                        : '')
                    : 'None'}
                </p>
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
                Explore
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Collapsible Graph Modules Inspector (Modules 1, 2, 3) */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setShowModuleInspector((v) => !v)}
          className="flex w-full items-center justify-between gap-4 px-6 py-3.5 text-left hover:bg-[#FAF9FD] transition-colors"
        >
          <div className="font-display text-sm font-bold text-[#1A1625]">
            Graph Algorithm Modules{' '}
            <span className="font-normal text-xs text-[#5E5676]">
              (Module 1: Skill Graph · Module 2: PageRank · Module 3: BFS)
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD4F4] bg-[#F8F6FD] px-3 py-1 text-xs font-semibold text-[#4C1D95] shrink-0">
            {showModuleInspector ? (
              <>
                Hide
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Inspect
                <ChevronDown className="h-3.5 w-3.5" />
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
                Module 1: Skill Graph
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
                Module 2: Skill Ranking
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
                Module 3: BFS Traversal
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
