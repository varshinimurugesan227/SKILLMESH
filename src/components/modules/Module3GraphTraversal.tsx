import React, { useEffect, useMemo, useState } from 'react';
import {
  Background,
  Controls,
  Edge,
  MarkerType,
  Node,
  ReactFlow,
} from '@xyflow/react';
import {
  ArrowRight,
  GitBranch,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { runBFSExploration } from '../../engine/graphAlgorithms';
import { CareerRole, CentralizedSkillGraph, StudentProfile } from '../../types/skillmesh';
import { SkillFlowNode, SkillFlowNodeData } from '../graph/SkillFlowNode';

const nodeTypes = { skillNode: SkillFlowNode };

interface Module3GraphTraversalProps {
  graph: CentralizedSkillGraph;
  student: StudentProfile;
  targetRole: CareerRole;
  initialStartSkillId?: string;
  initialTargetSkillId?: string;
}

export function Module3GraphTraversal({
  graph,
  student,
  targetRole,
  initialStartSkillId,
  initialTargetSkillId,
}: Module3GraphTraversalProps) {
  const allSkills = useMemo(() => Object.values(graph.nodes), [graph.nodes]);

  const defaultStart =
    initialStartSkillId && graph.nodes[initialStartSkillId]
      ? initialStartSkillId
      : student.existingSkills[0]?.skillId && graph.nodes[student.existingSkills[0].skillId]
      ? student.existingSkills[0].skillId
      : allSkills[0]?.id || 'python';

  const firstMissingCareerSkill = targetRole.requiredSkills.find(
    (r) => graph.nodes[r.skillId] && !student.existingSkills.some((s) => s.skillId === r.skillId)
  )?.skillId;

  const defaultTarget =
    initialTargetSkillId && graph.nodes[initialTargetSkillId]
      ? initialTargetSkillId
      : firstMissingCareerSkill ||
        (graph.nodes['machine-learning']
          ? 'machine-learning'
          : allSkills[allSkills.length - 1]?.id || 'machine-learning');

  const [startSkillId, setStartSkillId] = useState<string>(defaultStart);
  const [targetSkillId, setTargetSkillId] = useState<string>(defaultTarget);
  const [traversalMode, setTraversalMode] = useState<'full-network' | 'prerequisite-directed'>(
    'full-network'
  );

  // Sync if user clicked "Explore Path in Module 3" from Module 2
  useEffect(() => {
    if (initialTargetSkillId && graph.nodes[initialTargetSkillId]) {
      setTargetSkillId(initialTargetSkillId);
    }
  }, [initialTargetSkillId, graph.nodes]);

  useEffect(() => {
    if (initialStartSkillId && graph.nodes[initialStartSkillId]) {
      setStartSkillId(initialStartSkillId);
    }
  }, [initialStartSkillId, graph.nodes]);

  const bfsResult = useMemo(() => {
    return runBFSExploration(graph, startSkillId, targetSkillId, traversalMode);
  }, [graph, startSkillId, targetSkillId, traversalMode]);

  const [activeStepIndex, setActiveStepIndex] = useState<number>(bfsResult.steps.length);
  const [isPlaying, setIsPlaying] = useState(false);

  // Reset to full view when inputs change
  useEffect(() => {
    setActiveStepIndex(bfsResult.steps.length);
    setIsPlaying(false);
  }, [bfsResult.steps.length, startSkillId, targetSkillId, traversalMode]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    if (activeStepIndex >= bfsResult.steps.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStepIndex((prev) => Math.min(bfsResult.steps.length, prev + 1));
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isPlaying, activeStepIndex, bfsResult.steps.length]);

  const isCompletedView = activeStepIndex >= bfsResult.steps.length;
  const currentStep =
    activeStepIndex > 0 && bfsResult.steps[activeStepIndex - 1]
      ? bfsResult.steps[activeStepIndex - 1]
      : null;

  const visitedUpToStep = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i < Math.min(activeStepIndex, bfsResult.steps.length); i++) {
      set.add(bfsResult.steps[i].currentSkillId);
    }
    return set;
  }, [activeStepIndex, bfsResult.steps]);

  const frontierSet = useMemo(() => {
    if (isCompletedView || !currentStep) return new Set<string>();
    return new Set(currentStep.queueSnapshot);
  }, [isCompletedView, currentStep]);

  const pathSet = useMemo(() => {
    if (!isCompletedView) return new Set<string>();
    return new Set(bfsResult.shortestPath);
  }, [isCompletedView, bfsResult.shortestPath]);

  const pathEdgePairs = useMemo(() => {
    const set = new Set<string>();
    if (!isCompletedView) return set;
    for (let i = 0; i < bfsResult.shortestPath.length - 1; i++) {
      const a = bfsResult.shortestPath[i];
      const b = bfsResult.shortestPath[i + 1];
      set.add([a, b].sort().join('--'));
    }
    return set;
  }, [isCompletedView, bfsResult.shortestPath]);

  const flowNodes: Node<SkillFlowNodeData>[] = useMemo(() => {
    return allSkills.map((skill) => {
      let highlightState: SkillFlowNodeData['highlightState'] = 'default';
      if (skill.id === startSkillId) {
        highlightState = 'start';
      } else if (skill.id === targetSkillId) {
        highlightState = 'target';
      } else if (pathSet.has(skill.id)) {
        highlightState = 'path';
      } else if (frontierSet.has(skill.id)) {
        highlightState = 'frontier';
      } else if (visitedUpToStep.has(skill.id)) {
        highlightState = 'visited';
      }

      return {
        id: skill.id,
        type: 'skillNode',
        position: skill.position,
        data: {
          label: skill.name,
          domain: skill.domain,
          level: skill.level,
          bfsDepth: bfsResult.levels[skill.id],
          highlightState,
        },
      };
    });
  }, [
    allSkills,
    startSkillId,
    targetSkillId,
    pathSet,
    frontierSet,
    visitedUpToStep,
    bfsResult.levels,
  ]);

  const flowEdges: Edge[] = useMemo(() => {
    return graph.edges.map((e) => {
      const pairKey = [e.source, e.target].sort().join('--');
      const isOnPath = pathEdgePairs.has(pairKey);
      const isPrereq = e.type === 'prerequisite';
      return {
        id: e.id,
        source: e.source,
        target: e.target,
        type: 'smoothstep',
        animated: isOnPath,
        label: isOnPath ? (isPrereq ? 'Prereq Step' : `Sim ${e.cosineSimilarity.toFixed(2)}`) : undefined,
        style: {
          stroke: isOnPath ? '#6D4AFF' : isPrereq ? '#C4B5FD' : '#E2DCF2',
          strokeWidth: isOnPath ? 3 : 1.2,
          strokeDasharray: isPrereq ? undefined : '5 4',
        },
        markerEnd: isPrereq
          ? {
              type: MarkerType.ArrowClosed,
              color: isOnPath ? '#6D4AFF' : '#C4B5FD',
            }
          : undefined,
      };
    });
  }, [graph.edges, pathEdgePairs]);

  const studentSkillIds = new Set(student.existingSkills.map((s) => s.skillId));
  const careerReqIds = new Set(targetRole.requiredSkills.map((r) => r.skillId));

  return (
    <div className="space-y-6">
      {/* Controls & Selection Bar */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#6D4AFF]">
              Module 3 · Queue-Based Breadth-First Search (BFS) on Shared Graph
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#1A1625]">
              Interactive Network Exploration Using Graph Traversal
            </h2>
            <p className="mt-1 text-sm text-[#5E5676]">
              Explore connected skills level by level using a FIFO queue from your existing skills
              to any required skill for <span className="font-semibold text-[#1A1625]">{targetRole.title}</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveStepIndex(1);
                setIsPlaying(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4AFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B39E8]"
            >
              <Play className="h-3.5 w-3.5" />
              Animate BFS
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DED8EC] bg-white px-3 py-2 text-xs font-medium text-[#433C59] hover:bg-[#F7F5FC]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause' : 'Resume'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveStepIndex((s) => Math.max(0, s - 1));
              }}
              className="rounded-xl border border-[#DED8EC] bg-white p-2 text-[#433C59] hover:bg-[#F7F5FC]"
              title="Step backward"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveStepIndex((s) => Math.min(bfsResult.steps.length, s + 1));
              }}
              className="rounded-xl border border-[#DED8EC] bg-white p-2 text-[#433C59] hover:bg-[#F7F5FC]"
              title="Step forward"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveStepIndex(bfsResult.steps.length);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DED8EC] bg-white px-3 py-2 text-xs font-medium text-[#433C59] hover:bg-[#F7F5FC]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Show Final Path
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#EFEBF7] pt-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#433C59]">
              Starting Skill (Your Foundation)
            </label>
            <select
              value={startSkillId}
              onChange={(e) => setStartSkillId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm text-[#1A1625]"
            >
              {allSkills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} {studentSkillIds.has(s.id) ? '(Your Existing Skill)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#433C59]">
              Target Skill ({targetRole.title} Requirements)
            </label>
            <select
              value={targetSkillId}
              onChange={(e) => setTargetSkillId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm text-[#1A1625]"
            >
              {allSkills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} {careerReqIds.has(s.id) ? `★ Required (${targetRole.title})` : `(${s.domain})`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#433C59]">
              Traversal Edge Policy
            </label>
            <select
              value={traversalMode}
              onChange={(e) =>
                setTraversalMode(e.target.value as 'full-network' | 'prerequisite-directed')
              }
              className="mt-1.5 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm text-[#1A1625]"
            >
              <option value="full-network">Full Skill Network (Prerequisites + Cosine)</option>
              <option value="prerequisite-directed">
                Forward Prerequisites + Related Connections
              </option>
            </select>
          </div>
        </div>
      </section>

      {/* Path & Graph View */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 rounded-2xl border border-[#E6E1F2] bg-white shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEBF7] px-5 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-4 font-medium">
              <span className="text-[#059669]">Start Skill</span>
              <span className="text-[#DB2777]">Target Skill</span>
              <span className="text-[#6D4AFF]">Selected Path</span>
              <span className="text-[#2563EB]">Queue Frontier</span>
              <span className="text-[#0284C7]">Explored</span>
            </div>
            <div className="font-mono text-[#5E5676]">
              Step {Math.min(activeStepIndex, bfsResult.steps.length)} / {bfsResult.steps.length}
            </div>
          </div>

          <div className="h-[540px] w-full bg-[#FAF9FD]">
            <ReactFlow
              nodes={flowNodes}
              edges={flowEdges}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.16 }}
              minZoom={0.25}
              maxZoom={1.8}
            >
              <Background color="#E2DCF2" gap={22} size={1} />
              <Controls />
            </ReactFlow>
          </div>
        </div>

        {/* Right Summary Panel */}
        <aside className="xl:col-span-4 space-y-5">
          {/* Identified Path Card */}
          <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
            <h3 className="font-display text-base font-bold text-[#1A1625] flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-[#6D4AFF]" />
              Identified Learning Path
            </h3>

            {bfsResult.found ? (
              <div className="mt-3 space-y-2">
                {bfsResult.shortestPath.map((skillId, idx) => {
                  const node = graph.nodes[skillId];
                  if (!node) return null;
                  return (
                    <div key={skillId} className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F3EEFF] font-mono text-xs font-bold text-[#4C1D95]">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1 rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-3 py-2">
                        <div className="text-xs font-semibold text-[#1A1625] truncate">
                          {node.name}
                        </div>
                        <div className="text-[11px] text-[#6B6482]">
                          Level {bfsResult.levels[skillId]} · {node.domain}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-[#FDF2F8] p-3 text-xs text-[#9D174D]">
                No connecting path found under current similarity threshold ({graph.similarityThreshold.toFixed(2)}).
                Lower the similarity threshold in Module 1 or add a relationship edge.
              </p>
            )}
          </div>

          {/* Prerequisites Along Selected Route */}
          <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
            <h3 className="font-display text-sm font-bold text-[#1A1625]">
              Prerequisite Skills Along Route
            </h3>
            {bfsResult.prerequisitesAlongPath.length === 0 ? (
              <p className="mt-2 text-xs text-[#6B6482]">
                No explicit prerequisite links along this direct route (connected via Cosine Similarity).
              </p>
            ) : (
              <ul className="mt-2.5 space-y-1.5">
                {bfsResult.prerequisitesAlongPath.map((pair, idx) => (
                  <li
                    key={`${pair.from}-${pair.to}-${idx}`}
                    className="flex items-center gap-2 rounded-lg border border-[#EFEBF7] bg-[#FAF9FD] px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-[#1A1625]">
                      {graph.nodes[pair.from]?.name || pair.from}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#6D4AFF]" />
                    <span className="font-semibold text-[#4C1D95]">
                      {graph.nodes[pair.to]?.name || pair.to}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* BFS Exploration Order */}
          <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#1A1625]">
                BFS Traversal Order
              </h3>
              <span className="font-mono text-xs text-[#6B6482]">
                {bfsResult.reachableSkillIds.length} reachable
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs">
              {bfsResult.traversalOrder.map((id, idx) => (
                <span
                  key={id}
                  className="rounded-lg border border-[#E6E1F2] bg-[#FAF9FD] px-2 py-1 text-[11px] text-[#1A1625]"
                >
                  <span className="font-mono text-[#6D4AFF]">{idx + 1}.</span>{' '}
                  {graph.nodes[id]?.name || id}{' '}
                  <span className="font-mono text-[#6B6482]">(L{bfsResult.levels[id]})</span>
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Queue Exploration Steps Table */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <h3 className="font-display text-base font-bold text-[#1A1625]">
          BFS Queue Exploration Steps (FIFO Queue Trace)
        </h3>
        <p className="mt-0.5 text-xs text-[#5E5676]">
          Step-by-step trace of nodes dequeued, depth levels, newly discovered neighbors, and the
          live queue contents.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#EFEBF7] font-semibold text-[#5E5676]">
                <th className="py-2 pr-3">Step</th>
                <th className="py-2 pr-4">Dequeued Skill</th>
                <th className="py-2 pr-4">Depth</th>
                <th className="py-2 pr-4">Newly Discovered</th>
                <th className="py-2">Queue Snapshot After Step</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1FA]">
              {bfsResult.steps.map((step) => {
                const isCurrent = currentStep?.stepIndex === step.stepIndex && !isCompletedView;
                return (
                  <tr
                    key={step.stepIndex}
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveStepIndex(step.stepIndex);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isCurrent ? 'bg-[#F3EEFF]' : 'hover:bg-[#FAF9FD]'
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-mono font-semibold text-[#6D4AFF]">
                      #{step.stepIndex}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-[#1A1625]">
                      {graph.nodes[step.currentSkillId]?.name || step.currentSkillId}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[#433C59]">
                      Level {step.depth}
                    </td>
                    <td className="py-2.5 pr-4 text-[#524A6B]">
                      {step.discoveredIds.length > 0
                        ? step.discoveredIds
                            .map((id) => graph.nodes[id]?.name || id)
                            .join(', ')
                        : '—'}
                    </td>
                    <td className="py-2.5 font-mono text-[11px] text-[#433C59]">
                      [
                      {step.queueSnapshot
                        .map((id) => graph.nodes[id]?.name || id)
                        .join(', ')}
                      ]
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
