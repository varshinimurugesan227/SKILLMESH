import React, { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  Edge,
  MarkerType,
  MiniMap,
  Node,
  ReactFlow,
} from '@xyflow/react';
import {
  Calculator,
  Edit3,
  Link2,
  ListTree,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { ALL_DOMAINS, DOMAIN_STYLE_MAP } from '../../data/initialData';
import { inspectCosineSimilarityPair } from '../../engine/graphAlgorithms';
import {
  CentralizedSkillGraph,
  PrerequisitePair,
  RelationshipType,
  SkillDomain,
  SkillNode,
} from '../../types/skillmesh';
import { SkillFlowNode, SkillFlowNodeData } from '../graph/SkillFlowNode';

const nodeTypes = { skillNode: SkillFlowNode };

interface Module1SkillGraphProps {
  graph: CentralizedSkillGraph;
  skills: SkillNode[];
  prerequisites: PrerequisitePair[];
  manualRelated: PrerequisitePair[];
  threshold: number;
  onThresholdChange: (val: number) => void;
  onAddSkill: (skill: SkillNode) => void;
  onUpdateSkill: (skill: SkillNode) => void;
  onDeleteSkill: (skillId: string) => void;
  onAddEdge: (source: string, target: string, type: RelationshipType) => void;
  onDeleteEdge: (source: string, target: string, type: RelationshipType) => void;
  onResetGraph: () => void;
}

export function Module1SkillGraph({
  graph,
  skills,
  prerequisites,
  manualRelated,
  threshold,
  onThresholdChange,
  onAddSkill,
  onUpdateSkill,
  onDeleteSkill,
  onAddEdge,
  onDeleteEdge,
  onResetGraph,
}: Module1SkillGraphProps) {
  const [selectedDomain, setSelectedDomain] = useState<'All' | SkillDomain>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(skills[0]?.id || 'python');
  const [activeTab, setActiveTab] = useState<'inspector' | 'cosine' | 'adjacency' | 'manage'>('inspector');

  // Cosine pair comparison state
  const [compareA, setCompareA] = useState<string>(skills[0]?.id || 'python');
  const [compareB, setCompareB] = useState<string>('machine-learning');

  // Add/Edit skill form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMode, setEditingMode] = useState(false);
  const [formName, setFormName] = useState('');
  const [formDomain, setFormDomain] = useState<SkillDomain>('Artificial Intelligence');
  const [formLevel, setFormLevel] = useState<SkillNode['level']>('Intermediate');
  const [formDesc, setFormDesc] = useState('');
  const [formKeywords, setFormKeywords] = useState('');

  // Add edge form state
  const [edgeSource, setEdgeSource] = useState<string>(skills[0]?.id || 'python');
  const [edgeTarget, setEdgeTarget] = useState<string>(skills[1]?.id || 'dsa');
  const [edgeType, setEdgeType] = useState<RelationshipType>('prerequisite');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const filteredSkillIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return new Set(
      skills
        .filter((s) => {
          const domainMatch = selectedDomain === 'All' || s.domain === selectedDomain;
          const queryMatch =
            !q ||
            s.name.toLowerCase().includes(q) ||
            s.domain.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.keywords.some((k) => k.toLowerCase().includes(q));
          return domainMatch && queryMatch;
        })
        .map((s) => s.id)
    );
  }, [skills, selectedDomain, searchQuery]);

  const flowNodes: Node<SkillFlowNodeData>[] = useMemo(() => {
    return skills
      .filter((s) => filteredSkillIds.has(s.id))
      .map((s) => ({
        id: s.id,
        type: 'skillNode',
        position: s.position,
        data: {
          label: s.name,
          domain: s.domain,
          level: s.level,
          subtitle: `${(graph.adjacencyList[s.id] || []).length} connections`,
          highlightState: s.id === selectedSkillId ? 'selected' : 'default',
        },
      }));
  }, [skills, filteredSkillIds, graph.adjacencyList, selectedSkillId]);

  const flowEdges: Edge[] = useMemo(() => {
    return graph.edges
      .filter((e) => filteredSkillIds.has(e.source) && filteredSkillIds.has(e.target))
      .map((e) => {
        const isPrereq = e.type === 'prerequisite';
        const isSelectedIncident = e.source === selectedSkillId || e.target === selectedSkillId;
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          type: 'smoothstep',
          animated: isPrereq && isSelectedIncident,
          label: isPrereq ? `Prereq · ${e.cosineSimilarity.toFixed(2)}` : `${e.cosineSimilarity.toFixed(2)}`,
          labelStyle: {
            fontSize: 10,
            fontFamily: 'JetBrains Mono, monospace',
            fill: isPrereq ? '#4C1D95' : '#6B6482',
            fontWeight: isSelectedIncident ? 600 : 400,
          },
          labelBgStyle: {
            fill: '#FFFFFF',
            fillOpacity: 0.88,
          },
          style: {
            stroke: isPrereq ? '#6D4AFF' : isSelectedIncident ? '#2563EB' : '#B8AFD8',
            strokeWidth: isSelectedIncident ? 2.2 : isPrereq ? 1.8 : 1.2,
            strokeDasharray: isPrereq ? undefined : '5 4',
          },
          markerEnd: isPrereq
            ? {
                type: MarkerType.ArrowClosed,
                color: '#6D4AFF',
                width: 16,
                height: 16,
              }
            : undefined,
        };
      });
  }, [graph.edges, filteredSkillIds, selectedSkillId]);

  const selectedSkill = graph.nodes[selectedSkillId] || skills[0];
  const selectedNeighbors = useMemo(() => {
    if (!selectedSkill) return [];
    return (graph.adjacencyList[selectedSkill.id] || []).map((edge) => {
      const otherId = edge.source === selectedSkill.id ? edge.target : edge.source;
      const direction =
        edge.type === 'prerequisite'
          ? edge.source === selectedSkill.id
            ? 'Unlocks'
            : 'Prerequisite'
          : 'Related';
      return {
        edge,
        otherSkill: graph.nodes[otherId],
        direction,
      };
    });
  }, [graph, selectedSkill]);

  const cosineDetail = useMemo(() => {
    return inspectCosineSimilarityPair(compareA, compareB, graph);
  }, [compareA, compareB, graph]);

  const prereqCount = graph.edges.filter((e) => e.type === 'prerequisite').length;
  const relatedCount = graph.edges.filter((e) => e.type === 'related').length;

  const openCreateSkill = () => {
    setEditingMode(false);
    setFormName('');
    setFormDomain(selectedDomain === 'All' ? 'Artificial Intelligence' : selectedDomain);
    setFormLevel('Intermediate');
    setFormDesc('');
    setFormKeywords('');
    setShowAddForm(true);
    setActiveTab('manage');
  };

  const openEditSelected = () => {
    if (!selectedSkill) return;
    setEditingMode(true);
    setFormName(selectedSkill.name);
    setFormDomain(selectedSkill.domain);
    setFormLevel(selectedSkill.level);
    setFormDesc(selectedSkill.description);
    setFormKeywords(selectedSkill.keywords.join(', '));
    setShowAddForm(true);
    setActiveTab('manage');
  };

  const handleSaveSkillForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formDesc.trim()) return;
    const kwList = formKeywords
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    if (editingMode && selectedSkill) {
      onUpdateSkill({
        ...selectedSkill,
        name: formName.trim(),
        domain: formDomain,
        level: formLevel,
        description: formDesc.trim(),
        keywords: kwList.length > 0 ? kwList : [formDomain.toLowerCase()],
      });
      setFeedbackMsg(`Updated "${formName.trim()}" and recomputed TF-IDF Cosine Similarity edges.`);
    } else {
      const id =
        formName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') +
        '-' +
        String(Date.now()).slice(-4);
      const newNode: SkillNode = {
        id,
        name: formName.trim(),
        domain: formDomain,
        level: formLevel,
        description: formDesc.trim(),
        keywords: kwList.length > 0 ? kwList : [formDomain.toLowerCase()],
        prerequisiteSkillIds: [],
        relatedSkillIds: [],
        position: {
          x: 240 + (skills.length % 5) * 210,
          y: 120 + Math.floor(skills.length / 5) * 140,
        },
        resources: {
          youtube: {
            title: `${formName.trim()} Complete Tutorial Search`,
            url: `https://www.youtube.com/results?search_query=${encodeURIComponent(formName.trim() + ' tutorial')}`,
            channel: 'YouTube Learning',
          },
          freeCourse: {
            title: `${formDomain} Open Courses`,
            url: 'https://www.freecodecamp.org/',
            platform: 'freeCodeCamp / Coursera',
          },
          documentation: {
            title: `${formName.trim()} Reference Guide`,
            url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(formName.trim())}`,
          },
          practiceSite: {
            title: 'Exercism Interactive Coding',
            url: 'https://exercism.org/',
          },
          projectIdea: `Create a portfolio project demonstrating ${formName.trim()} in ${formDomain}.`,
        },
      };
      onAddSkill(newNode);
      setSelectedSkillId(id);
      setFeedbackMsg(`Added "${newNode.name}" to the centralized skill graph.`);
    }
    setShowAddForm(false);
  };

  const handleAddEdgeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!edgeSource || !edgeTarget || edgeSource === edgeTarget) {
      setFeedbackMsg('Please choose two distinct skills to connect.');
      return;
    }
    onAddEdge(edgeSource, edgeTarget, edgeType);
    setFeedbackMsg(
      `Connected ${graph.nodes[edgeSource]?.name} → ${graph.nodes[edgeTarget]?.name} (${edgeType}).`
    );
  };

  return (
    <div className="space-y-6">
      {/* Module Title & Stats Strip */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#6D4AFF]">
              Module 1 · Centralized Adjacency-List Graph & Cosine Similarity
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#1A1625]">
              Skill Graph Construction and Relationship Mapping
            </h2>
            <p className="mt-1 text-sm text-[#5E5676]">
              Skill descriptions are vectorized using TF-IDF weights. Cosine Similarity connects
              related skills above the threshold alongside explicit prerequisite edges.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 border-t border-[#EFEBF7] pt-3 lg:border-t-0 lg:pt-0">
            <div>
              <div className="text-xs text-[#6B6482]">Skill Nodes</div>
              <div className="font-mono text-lg font-bold text-[#1A1625]">
                {Object.keys(graph.nodes).length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B6482]">Prerequisites</div>
              <div className="font-mono text-lg font-bold text-[#6D4AFF]">{prereqCount}</div>
            </div>
            <div>
              <div className="text-xs text-[#6B6482]">Similarity Edges</div>
              <div className="font-mono text-lg font-bold text-[#2563EB]">{relatedCount}</div>
            </div>
            <div>
              <div className="text-xs text-[#6B6482]">Vocabulary Terms</div>
              <div className="font-mono text-lg font-bold text-[#1A1625]">
                {graph.vocabulary.length}
              </div>
            </div>
          </div>
        </div>

        {/* Filter, Search & Threshold Controls */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#EFEBF7] pt-4 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E7699]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills, keywords, or domains..."
              className="w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#6D4AFF]"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value as 'All' | SkillDomain)}
              className="w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm text-[#1A1625] outline-none focus:border-[#6D4AFF]"
            >
              <option value="All">All 10 Domains ({skills.length} skills)</option>
              {ALL_DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3 flex items-center gap-3 rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-3.5 py-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#433C59]">Similarity Threshold</span>
                <span className="font-mono font-semibold text-[#6D4AFF]">
                  {threshold.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.12}
                max={0.75}
                step={0.02}
                value={threshold}
                onChange={(e) => onThresholdChange(Number(e.target.value))}
                className="mt-1 w-full accent-[#6D4AFF]"
              />
            </div>
          </div>

          <div className="lg:col-span-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={openCreateSkill}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4AFF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5B39E8] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Skill
            </button>
            <button
              type="button"
              onClick={onResetGraph}
              title="Reset graph to default dataset"
              className="rounded-xl border border-[#DED8EC] bg-white p-2 text-[#5E5676] hover:bg-[#F7F5FC]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {feedbackMsg && (
        <div className="flex items-center justify-between rounded-xl border border-[#DDD4F6] bg-[#F5F2FF] px-4 py-2.5 text-xs font-medium text-[#4C1D95]">
          <span>{feedbackMsg}</span>
          <button type="button" onClick={() => setFeedbackMsg('')} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Split Stage: Interactive React Flow Canvas + Inspector/Algorithm Panel */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 rounded-2xl border border-[#E6E1F2] bg-white shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEBF7] px-5 py-3 text-xs text-[#5E5676]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#1A1625]">
                <span className="inline-block h-0.5 w-5 bg-[#6D4AFF]" />
                Prerequisite Edge (Directed)
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#1A1625]">
                <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[#2563EB]" />
                Cosine Similarity Edge (Weight 0–1)
              </span>
            </div>
            <span>Click any node to inspect vectors & connections</span>
          </div>

          <div className="h-[580px] w-full bg-[#FAF9FD]">
            <ReactFlow
              nodes={flowNodes}
              edges={flowEdges}
              nodeTypes={nodeTypes}
              onNodeClick={(_, node) => setSelectedSkillId(node.id)}
              fitView
              fitViewOptions={{ padding: 0.16 }}
              minZoom={0.25}
              maxZoom={1.8}
            >
              <Background color="#E2DCF2" gap={22} size={1} />
              <Controls />
              <MiniMap
                nodeColor={(n) => {
                  const d = (n.data as SkillFlowNodeData)?.domain;
                  return DOMAIN_STYLE_MAP[d]?.accent || '#6D4AFF';
                }}
              />
            </ReactFlow>
          </div>
        </div>

        {/* Right Panel */}
        <aside className="xl:col-span-4 rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm flex flex-col">
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#F3F0FA] p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('inspector')}
              className={`rounded-lg py-1.5 transition-colors ${
                activeTab === 'inspector' ? 'bg-white text-[#1A1625] shadow-sm' : 'text-[#5E5676]'
              }`}
            >
              Inspector
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cosine')}
              className={`rounded-lg py-1.5 transition-colors ${
                activeTab === 'cosine' ? 'bg-white text-[#1A1625] shadow-sm' : 'text-[#5E5676]'
              }`}
            >
              Cosine
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('adjacency')}
              className={`rounded-lg py-1.5 transition-colors ${
                activeTab === 'adjacency' ? 'bg-white text-[#1A1625] shadow-sm' : 'text-[#5E5676]'
              }`}
            >
              Adj. List
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manage')}
              className={`rounded-lg py-1.5 transition-colors ${
                activeTab === 'manage' ? 'bg-white text-[#1A1625] shadow-sm' : 'text-[#5E5676]'
              }`}
            >
              Edit Graph
            </button>
          </div>

          {activeTab === 'inspector' && selectedSkill && (
            <div className="mt-4 space-y-4 overflow-y-auto max-h-[520px] pr-1">
              <div className="border-b border-[#EFEBF7] pb-3">
                <div className="text-xs font-semibold text-[#6D4AFF]">
                  {selectedSkill.domain} · {selectedSkill.level}
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-[#1A1625]">
                  {selectedSkill.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#524A6B]">
                  {selectedSkill.description}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={openEditSelected}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DED8EC] px-2.5 py-1.5 text-xs font-medium text-[#433C59] hover:bg-[#F7F5FC]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit Skill
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (skills.length <= 3) {
                        setFeedbackMsg('Keep at least 3 skills in the network.');
                        return;
                      }
                      const nextId = skills.find((s) => s.id !== selectedSkill.id)?.id || '';
                      onDeleteSkill(selectedSkill.id);
                      setSelectedSkillId(nextId);
                      setFeedbackMsg(`Removed "${selectedSkill.name}" from graph.`);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#FBCFE8] bg-[#FDF2F8] px-2.5 py-1.5 text-xs font-medium text-[#9D174D] hover:bg-[#FCE7F3]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#433C59]">
                  <span>Connected Skills ({selectedNeighbors.length})</span>
                  <span className="text-[#6B6482]">Weight</span>
                </div>
                <ul className="mt-2 space-y-2">
                  {selectedNeighbors.length === 0 && (
                    <li className="text-xs text-[#6B6482]">
                      No edges above threshold {threshold.toFixed(2)}. Lower threshold or add a link.
                    </li>
                  )}
                  {selectedNeighbors.map(({ edge, otherSkill, direction }) => {
                    if (!otherSkill) return null;
                    return (
                      <li
                        key={edge.id}
                        className="flex items-center justify-between rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-3 py-2 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedSkillId(otherSkill.id)}
                          className="min-w-0 text-left hover:text-[#6D4AFF]"
                        >
                          <div className="font-semibold text-[#1A1625] truncate">
                            {otherSkill.name}
                          </div>
                          <div className="text-[11px] text-[#6B6482]">
                            {direction} · {otherSkill.domain}
                          </div>
                        </button>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-semibold text-[#4C1D95]">
                            {edge.cosineSimilarity.toFixed(2)}
                          </span>
                          {edge.isManual && (
                            <button
                              type="button"
                              onClick={() => onDeleteEdge(edge.source, edge.target, edge.type)}
                              className="text-[#9D174D] hover:underline"
                              title="Remove manual relationship"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'cosine' && (
            <div className="mt-4 space-y-4 overflow-y-auto max-h-[520px] pr-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1625]">
                <Calculator className="h-4 w-4 text-[#6D4AFF]" />
                Cosine Similarity Vector Calculator
              </div>
              <p className="text-xs text-[#5E5676]">
                Inspect the real TF-IDF numerical vectors and Cosine Similarity score between any
                two skills in the centralized graph.
              </p>
              <div className="space-y-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#433C59]">Skill Vector A</label>
                  <select
                    value={compareA}
                    onChange={(e) => setCompareA(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs"
                  >
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#433C59]">Skill Vector B</label>
                  <select
                    value={compareB}
                    onChange={(e) => setCompareB(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs"
                  >
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-[#E6E1F2] bg-[#FAF9FD] p-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-[#5E5676]">Cosine Similarity</span>
                  <span className="font-mono text-2xl font-bold text-[#6D4AFF]">
                    {cosineDetail.similarity.toFixed(4)}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 border-t border-[#EFEBF7] pt-2 text-[11px]">
                  <div>
                    <div className="text-[#6B6482]">Dot (A·B)</div>
                    <div className="font-mono font-semibold text-[#1A1625]">
                      {cosineDetail.dotProduct}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#6B6482]">||A||</div>
                    <div className="font-mono font-semibold text-[#1A1625]">
                      {cosineDetail.normA}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#6B6482]">||B||</div>
                    <div className="font-mono font-semibold text-[#1A1625]">
                      {cosineDetail.normB}
                    </div>
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-[#5E5676]">
                  Threshold check ({threshold.toFixed(2)}):{' '}
                  <span className="font-semibold text-[#1A1625]">
                    {cosineDetail.similarity >= threshold ? 'Connected edge' : 'Below threshold'}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[#433C59]">
                  Top Overlapping Vocabulary Features
                </div>
                {cosineDetail.sharedTerms.length === 0 ? (
                  <p className="mt-1.5 text-xs text-[#6B6482]">
                    No overlapping TF-IDF tokens between these two descriptions.
                  </p>
                ) : (
                  <div className="mt-2 space-y-1.5">
                    {cosineDetail.sharedTerms.map((item) => (
                      <div
                        key={item.term}
                        className="flex items-center justify-between rounded-lg border border-[#EFEBF7] px-2.5 py-1.5 text-xs"
                      >
                        <span className="font-mono text-[#1A1625]">{item.term}</span>
                        <span className="font-mono text-[11px] text-[#5E5676]">
                          wA: {item.weightA} · wB: {item.weightB}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'adjacency' && (
            <div className="mt-4 space-y-3 overflow-y-auto max-h-[520px] pr-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1625]">
                <ListTree className="h-4 w-4 text-[#6D4AFF]" />
                Adjacency-List Graph Representation
              </div>
              <p className="text-xs text-[#5E5676]">
                Live centralized adjacency list shared by Modules 1, 2, and 3.
              </p>
              <div className="space-y-2">
                {skills.filter((s) => filteredSkillIds.has(s.id)).map((skill) => {
                  const adj = graph.adjacencyList[skill.id] || [];
                  return (
                    <div
                      key={skill.id}
                      className="rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-2.5 text-xs"
                    >
                      <div className="font-semibold text-[#1A1625]">
                        {skill.name}{' '}
                        <span className="font-mono text-[11px] font-normal text-[#6B6482]">
                          [{adj.length}]
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1 font-mono text-[11px] text-[#524A6B]">
                        {adj.length === 0 ? (
                          <span>∅</span>
                        ) : (
                          adj.map((e) => {
                            const other = e.source === skill.id ? e.target : e.source;
                            return (
                              <span key={e.id}>
                                → {other} ({e.type === 'prerequisite' ? 'P' : 'S'}:
                                {e.cosineSimilarity.toFixed(2)})
                              </span>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'manage' && (
            <div className="mt-4 space-y-5 overflow-y-auto max-h-[520px] pr-1">
              {/* Add / Edit Skill Form */}
              <form onSubmit={handleSaveSkillForm} className="space-y-3 border-b border-[#EFEBF7] pb-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[#1A1625]">
                    {editingMode ? `Edit Skill: ${selectedSkill?.name}` : 'Add New Skill Node'}
                  </h3>
                  {!showAddForm && (
                    <button
                      type="button"
                      onClick={openCreateSkill}
                      className="text-xs font-semibold text-[#6D4AFF] hover:underline"
                    >
                      New Skill
                    </button>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#433C59]">Skill Name</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Kubernetes Orchestration"
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-[#433C59]">Domain</label>
                    <select
                      value={formDomain}
                      onChange={(e) => setFormDomain(e.target.value as SkillDomain)}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-2 py-1.5 text-xs"
                    >
                      {ALL_DOMAINS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#433C59]">Level</label>
                    <select
                      value={formLevel}
                      onChange={(e) => setFormLevel(e.target.value as SkillNode['level'])}
                      className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-2 py-1.5 text-xs"
                    >
                      <option value="Foundational">Foundational</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Specialized">Specialized</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#433C59]">
                    Description (Vectorized for Cosine Similarity)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Describe concepts, tools, and applications..."
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#433C59]">
                    Keywords (comma separated)
                  </label>
                  <input
                    type="text"
                    value={formKeywords}
                    onChange={(e) => setFormKeywords(e.target.value)}
                    placeholder="cloud, containers, deployment, scaling"
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#6D4AFF] py-2 text-xs font-semibold text-white hover:bg-[#5B39E8]"
                >
                  {editingMode ? 'Save Skill Changes' : 'Add Skill & Recompute Graph'}
                </button>
              </form>

              {/* Add Relationship Form */}
              <form onSubmit={handleAddEdgeSubmit} className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1625]">
                  <Link2 className="h-3.5 w-3.5 text-[#6D4AFF]" />
                  Add Skill Relationship
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#433C59]">Source Skill</label>
                  <select
                    value={edgeSource}
                    onChange={(e) => setEdgeSource(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  >
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#433C59]">Target Skill</label>
                  <select
                    value={edgeTarget}
                    onChange={(e) => setEdgeTarget(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  >
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#433C59]">
                    Relationship Type
                  </label>
                  <select
                    value={edgeType}
                    onChange={(e) => setEdgeType(e.target.value as RelationshipType)}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-1.5 text-xs"
                  >
                    <option value="prerequisite">Prerequisite (Source unlocks Target)</option>
                    <option value="related">Related Skill (Bidirectional)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl border border-[#6D4AFF] bg-[#F5F2FF] py-2 text-xs font-semibold text-[#4C1D95] hover:bg-[#EAE3FF]"
                >
                  Create Relationship Edge
                </button>
              </form>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
