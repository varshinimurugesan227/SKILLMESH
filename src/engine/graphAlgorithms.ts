import {
  AlternativeCareerMatch,
  BFSExplorationResult,
  BFSStep,
  CareerComparisonItem,
  CareerRoadmapBFSResult,
  CareerRoadmapSequenceItem,
  CareerRole,
  CentralizedSkillGraph,
  GraphEdge,
  ImprovementSkillItem,
  LearningStatus,
  Module2AnalysisResult,
  PrerequisitePair,
  ProficiencyLevel,
  SkillImportance,
  SkillNode,
  SkillRecommendation,
  StudentProfile,
  UnreachableTargetInfo,
} from '../types/skillmesh';

const STOP_WORDS = new Set([
  'and',
  'the',
  'for',
  'with',
  'into',
  'from',
  'that',
  'this',
  'using',
  'based',
  'over',
  'their',
  'such',
  'including',
  'core',
  'modern',
  'building',
  'clear',
]);

const PROFICIENCY_RANK: Record<ProficiencyLevel, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

const PROFICIENCY_WEIGHT: Record<ProficiencyLevel, number> = {
  Beginner: 0.55,
  Intermediate: 0.82,
  Advanced: 1.0,
};

const IMPORTANCE_WEIGHT: Record<SkillImportance, number> = {
  Critical: 1.45,
  High: 1.15,
  Medium: 0.85,
  Low: 0.6,
};

function tokenizeSkill(node: SkillNode): string[] {
  const raw = [
    node.name,
    node.domain,
    node.description,
    ...node.keywords,
    ...node.keywords,
    node.domain,
  ]
    .join(' ')
    .toLowerCase();

  return raw
    .replace(/[^a-z0-9+\s-]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

export function computeCosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length || vecA.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) return 0;
  const raw = dot / denom;
  return Math.max(0, Math.min(1, Number(raw.toFixed(4))));
}

/**
 * MODULE 1: Construct centralized skill graph from the Skill Database
 * using TF-IDF vectors, Cosine Similarity, explicit prerequisites, and adjacency-list representation.
 */
export function constructSkillGraph(
  skillList: SkillNode[],
  prerequisites: PrerequisitePair[],
  manualRelatedPairs: PrerequisitePair[],
  similarityThreshold: number
): CentralizedSkillGraph {
  const nodes: Record<string, SkillNode> = {};
  for (const s of skillList) {
    nodes[s.id] = s;
  }

  // 1. Build corpus vocabulary & document frequency
  const tokenizedById: Record<string, string[]> = {};
  const docFreq: Record<string, number> = {};

  for (const skill of skillList) {
    const tokens = tokenizeSkill(skill);
    tokenizedById[skill.id] = tokens;
    const unique = new Set(tokens);
    for (const term of unique) {
      docFreq[term] = (docFreq[term] || 0) + 1;
    }
  }

  const vocabulary = Object.keys(docFreq).sort();
  const totalDocs = Math.max(1, skillList.length);
  const idfMap: Record<string, number> = {};
  for (const term of vocabulary) {
    idfMap[term] = Math.log((totalDocs + 1) / (docFreq[term] + 1)) + 1;
  }

  // 2. Convert every skill description into a numerical TF-IDF vector
  const vectors: Record<string, number[]> = {};
  for (const skill of skillList) {
    const tokens = tokenizedById[skill.id];
    const tf: Record<string, number> = {};
    for (const t of tokens) {
      tf[t] = (tf[t] || 0) + 1;
    }
    const len = Math.max(1, tokens.length);
    vectors[skill.id] = vocabulary.map((term) => ((tf[term] || 0) / len) * idfMap[term]);
  }

  // 3. Build edges & adjacency list
  const edges: GraphEdge[] = [];
  const adjacencyList: Record<string, GraphEdge[]> = {};
  for (const skill of skillList) {
    adjacencyList[skill.id] = [];
  }

  const prereqSet = new Set<string>();
  const undirectedEdgeSet = new Set<string>();

  // Combine Skill DB prerequisiteSkillIds + explicit prerequisite pairs
  const allPrereqPairs: PrerequisitePair[] = [...prerequisites];
  for (const s of skillList) {
    for (const prereqId of s.prerequisiteSkillIds || []) {
      allPrereqPairs.push({ source: prereqId, target: s.id });
    }
  }

  for (const pair of allPrereqPairs) {
    if (!nodes[pair.source] || !nodes[pair.target] || pair.source === pair.target) continue;
    const key = `${pair.source}->${pair.target}`;
    if (prereqSet.has(key)) continue;
    prereqSet.add(key);

    const cosSim = computeCosineSimilarity(vectors[pair.source], vectors[pair.target]);
    const weight = Number(Math.max(0.45, cosSim).toFixed(2));
    const edge: GraphEdge = {
      id: `prereq-${pair.source}-${pair.target}`,
      source: pair.source,
      target: pair.target,
      type: 'prerequisite',
      weight,
      cosineSimilarity: Number(cosSim.toFixed(2)),
      isManual: true,
    };
    edges.push(edge);
    adjacencyList[pair.source].push(edge);
    adjacencyList[pair.target].push(edge);
    undirectedEdgeSet.add([pair.source, pair.target].sort().join('--'));
  }

  // Combine Skill DB relatedSkillIds + manual related pairs
  const allRelatedPairs: PrerequisitePair[] = [...manualRelatedPairs];
  for (const s of skillList) {
    for (const relId of s.relatedSkillIds || []) {
      allRelatedPairs.push({ source: s.id, target: relId });
    }
  }

  for (const pair of allRelatedPairs) {
    if (!nodes[pair.source] || !nodes[pair.target] || pair.source === pair.target) continue;
    const pairKey = [pair.source, pair.target].sort().join('--');
    if (undirectedEdgeSet.has(pairKey)) continue;
    undirectedEdgeSet.add(pairKey);

    const cosSim = computeCosineSimilarity(vectors[pair.source], vectors[pair.target]);
    const edge: GraphEdge = {
      id: `rel-db-${pair.source}-${pair.target}`,
      source: pair.source,
      target: pair.target,
      type: 'related',
      weight: Number(Math.max(0.28, cosSim).toFixed(2)),
      cosineSimilarity: Number(cosSim.toFixed(2)),
      isManual: true,
    };
    edges.push(edge);
    adjacencyList[pair.source].push(edge);
    adjacencyList[pair.target].push(edge);
  }

  // 4. Compute pairwise Cosine Similarity and connect related skills above threshold
  for (let i = 0; i < skillList.length; i++) {
    for (let j = i + 1; j < skillList.length; j++) {
      const a = skillList[i];
      const b = skillList[j];
      const pairKey = [a.id, b.id].sort().join('--');
      if (undirectedEdgeSet.has(pairKey)) continue;

      const sim = computeCosineSimilarity(vectors[a.id], vectors[b.id]);
      if (sim >= similarityThreshold) {
        undirectedEdgeSet.add(pairKey);
        const edge: GraphEdge = {
          id: `sim-${a.id}-${b.id}`,
          source: a.id,
          target: b.id,
          type: 'related',
          weight: Number(sim.toFixed(2)),
          cosineSimilarity: Number(sim.toFixed(2)),
          isManual: false,
        };
        edges.push(edge);
        adjacencyList[a.id].push(edge);
        adjacencyList[b.id].push(edge);
      }
    }
  }

  return {
    nodes,
    edges,
    adjacencyList,
    vocabulary,
    vectors,
    similarityThreshold,
  };
}

export function inspectCosineSimilarityPair(
  skillIdA: string,
  skillIdB: string,
  graph: CentralizedSkillGraph
): {
  similarity: number;
  sharedTerms: { term: string; weightA: number; weightB: number }[];
  normA: number;
  normB: number;
  dotProduct: number;
} {
  const vecA = graph.vectors[skillIdA] || [];
  const vecB = graph.vectors[skillIdB] || [];
  if (vecA.length === 0 || vecB.length === 0) {
    return { similarity: 0, sharedTerms: [], normA: 0, normB: 0, dotProduct: 0 };
  }

  let dot = 0;
  let sqA = 0;
  let sqB = 0;
  const sharedTerms: { term: string; weightA: number; weightB: number }[] = [];

  for (let i = 0; i < graph.vocabulary.length; i++) {
    const a = vecA[i];
    const b = vecB[i];
    dot += a * b;
    sqA += a * a;
    sqB += b * b;
    if (a > 0 && b > 0) {
      sharedTerms.push({
        term: graph.vocabulary[i],
        weightA: Number(a.toFixed(3)),
        weightB: Number(b.toFixed(3)),
      });
    }
  }

  sharedTerms.sort((x, y) => y.weightA * y.weightB - x.weightA * x.weightB);
  const normA = Math.sqrt(sqA);
  const normB = Math.sqrt(sqB);
  const similarity = normA > 0 && normB > 0 ? dot / (normA * normB) : 0;

  return {
    similarity: Number(Math.max(0, Math.min(1, similarity)).toFixed(4)),
    sharedTerms: sharedTerms.slice(0, 8),
    normA: Number(normA.toFixed(3)),
    normB: Number(normB.toFixed(3)),
    dotProduct: Number(dot.toFixed(4)),
  };
}

function getEffectiveStudentProficiencyMap(
  student: StudentProfile,
  progressMap: Record<string, LearningStatus>
): Record<string, ProficiencyLevel> {
  const existingMap: Record<string, ProficiencyLevel> = {};
  for (const s of student.existingSkills) {
    existingMap[s.skillId] = s.proficiency;
  }
  for (const [skillId, status] of Object.entries(progressMap)) {
    if (status === 'Completed' && !existingMap[skillId]) {
      existingMap[skillId] = 'Intermediate';
    }
  }
  return existingMap;
}

/**
 * MODULE 2: Personalized PageRank (PPR) on the shared centralized skill graph.
 */
export function computePersonalizedPageRank(
  graph: CentralizedSkillGraph,
  student: StudentProfile,
  targetRole: CareerRole,
  progressMap: Record<string, LearningStatus> = {},
  dampingFactor = 0.85,
  iterations = 40
): Record<string, number> {
  const nodeIds = Object.keys(graph.nodes);
  const n = nodeIds.length;
  if (n === 0) return {};

  const indexMap: Record<string, number> = {};
  nodeIds.forEach((id, idx) => {
    indexMap[id] = idx;
  });

  const personalization = new Array<number>(n).fill(0.015);
  const effectiveSkills = getEffectiveStudentProficiencyMap(student, progressMap);

  // Student existing skills seed (including completed learning progress)
  for (const [skillId, proficiency] of Object.entries(effectiveSkills)) {
    const idx = indexMap[skillId];
    if (idx !== undefined) {
      personalization[idx] += 0.9 * PROFICIENCY_WEIGHT[proficiency];
    }
  }

  // Career Database required skills seed weighted by importance
  for (const req of targetRole.requiredSkills) {
    const idx = indexMap[req.skillId];
    if (idx !== undefined) {
      personalization[idx] += 1.35 * IMPORTANCE_WEIGHT[req.importance];
    }
  }

  // Career Database preferred skills seed
  for (const pref of targetRole.preferredSkills) {
    const idx = indexMap[pref.skillId];
    if (idx !== undefined) {
      personalization[idx] += 0.65 * IMPORTANCE_WEIGHT[pref.importance];
    }
  }

  // Career prerequisites seed
  for (const preId of targetRole.prerequisiteSkillIds) {
    const idx = indexMap[preId];
    if (idx !== undefined) {
      personalization[idx] += 0.5;
    }
  }

  for (let i = 0; i < n; i++) {
    const node = graph.nodes[nodeIds[i]];
    if (student.interests.includes(node.domain) || node.domain === targetRole.domain) {
      personalization[i] += 0.28;
    }
  }

  const pSum = personalization.reduce((acc, v) => acc + v, 0) || 1;
  for (let i = 0; i < n; i++) {
    personalization[i] /= pSum;
  }

  // Build weighted transition matrix from centralized adjacency list
  const outgoing: { toIdx: number; prob: number }[][] = Array.from({ length: n }, () => []);

  for (let uIdx = 0; uIdx < n; uIdx++) {
    const uId = nodeIds[uIdx];
    const incidentEdges = graph.adjacencyList[uId] || [];
    const rawTargets: { toIdx: number; weight: number }[] = [];

    for (const edge of incidentEdges) {
      const otherId = edge.source === uId ? edge.target : edge.source;
      const vIdx = indexMap[otherId];
      if (vIdx === undefined) continue;

      let transitionWeight = edge.weight;
      if (edge.type === 'prerequisite') {
        transitionWeight =
          edge.source === uId ? Math.max(0.78, edge.weight) : Math.max(0.35, edge.weight * 0.6);
      }
      rawTargets.push({ toIdx: vIdx, weight: transitionWeight });
    }

    const totalOutWeight = rawTargets.reduce((sum, item) => sum + item.weight, 0);
    if (totalOutWeight > 0) {
      for (const item of rawTargets) {
        outgoing[uIdx].push({ toIdx: item.toIdx, prob: item.weight / totalOutWeight });
      }
    }
  }

  let rank = [...personalization];
  const alpha = 1 - dampingFactor;

  for (let iter = 0; iter < iterations; iter++) {
    const nextRank = new Array<number>(n).fill(0);
    let danglingMass = 0;

    for (let u = 0; u < n; u++) {
      const out = outgoing[u];
      if (out.length === 0) {
        danglingMass += rank[u];
      } else {
        for (const edge of out) {
          nextRank[edge.toIdx] += dampingFactor * rank[u] * edge.prob;
        }
      }
    }

    for (let i = 0; i < n; i++) {
      nextRank[i] += (alpha + dampingFactor * danglingMass) * personalization[i];
    }

    rank = nextRank;
  }

  const scores: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    scores[nodeIds[i]] = Number(rank[i].toFixed(5));
  }
  return scores;
}

export function evaluateRoleAgainstStudent(
  student: StudentProfile,
  role: CareerRole,
  graph: CentralizedSkillGraph,
  progressMap: Record<string, LearningStatus>
): {
  percentage: number;
  matchedSkills: { skill: SkillNode; proficiency: ProficiencyLevel; requiredProficiency: ProficiencyLevel }[];
  improvementNeededSkills: ImprovementSkillItem[];
  missingRequiredSkills: { skill: SkillNode; importance: SkillImportance; requiredProficiency: ProficiencyLevel }[];
} {
  const existingMap = getEffectiveStudentProficiencyMap(student, progressMap);

  const validRequired = role.requiredSkills.filter((r) => graph.nodes[r.skillId]);
  const validPreferred = role.preferredSkills.filter((p) => graph.nodes[p.skillId]);

  if (validRequired.length === 0) {
    return {
      percentage: 0,
      matchedSkills: [],
      improvementNeededSkills: [],
      missingRequiredSkills: [],
    };
  }

  let earnedPoints = 0;
  let maxPoints = 0;

  const matchedSkills: {
    skill: SkillNode;
    proficiency: ProficiencyLevel;
    requiredProficiency: ProficiencyLevel;
  }[] = [];
  const improvementNeededSkills: ImprovementSkillItem[] = [];
  const missingRequiredSkills: {
    skill: SkillNode;
    importance: SkillImportance;
    requiredProficiency: ProficiencyLevel;
  }[] = [];

  for (const req of validRequired) {
    const node = graph.nodes[req.skillId];
    const impWeight = IMPORTANCE_WEIGHT[req.importance];
    maxPoints += impWeight;

    const studentProf = existingMap[req.skillId];
    if (studentProf) {
      if (PROFICIENCY_RANK[studentProf] >= PROFICIENCY_RANK[req.requiredProficiency]) {
        earnedPoints += impWeight;
        matchedSkills.push({
          skill: node,
          proficiency: studentProf,
          requiredProficiency: req.requiredProficiency,
        });
      } else {
        // Partial credit for having the skill at a lower proficiency than required
        const ratio = PROFICIENCY_RANK[studentProf] / PROFICIENCY_RANK[req.requiredProficiency];
        earnedPoints += impWeight * Math.max(0.45, ratio * 0.75);
        improvementNeededSkills.push({
          skill: node,
          currentProficiency: studentProf,
          requiredProficiency: req.requiredProficiency,
          importance: req.importance,
          isRequired: true,
        });
      }
    } else if (progressMap[req.skillId] === 'Currently Learning') {
      earnedPoints += impWeight * 0.25;
      missingRequiredSkills.push({
        skill: node,
        importance: req.importance,
        requiredProficiency: req.requiredProficiency,
      });
    } else {
      missingRequiredSkills.push({
        skill: node,
        importance: req.importance,
        requiredProficiency: req.requiredProficiency,
      });
    }
  }

  for (const pref of validPreferred) {
    const node = graph.nodes[pref.skillId];
    const prefWeight = 0.35 * IMPORTANCE_WEIGHT[pref.importance];
    maxPoints += prefWeight;

    const studentProf = existingMap[pref.skillId];
    if (studentProf) {
      if (PROFICIENCY_RANK[studentProf] >= PROFICIENCY_RANK[pref.requiredProficiency]) {
        earnedPoints += prefWeight;
        matchedSkills.push({
          skill: node,
          proficiency: studentProf,
          requiredProficiency: pref.requiredProficiency,
        });
      } else {
        earnedPoints += prefWeight * 0.55;
        improvementNeededSkills.push({
          skill: node,
          currentProficiency: studentProf,
          requiredProficiency: pref.requiredProficiency,
          importance: pref.importance,
          isRequired: false,
        });
      }
    }
  }

  const pct = Math.min(100, Math.round((earnedPoints / Math.max(1, maxPoints)) * 100));
  return {
    percentage: pct,
    matchedSkills,
    improvementNeededSkills,
    missingRequiredSkills,
  };
}

export function analyzeCareerRecommendations(
  graph: CentralizedSkillGraph,
  student: StudentProfile,
  targetRole: CareerRole,
  allRoles: CareerRole[],
  progressMap: Record<string, LearningStatus>
): Module2AnalysisResult {
  const existingMap = getEffectiveStudentProficiencyMap(student, progressMap);
  const allPprScores = computePersonalizedPageRank(graph, student, targetRole, progressMap);
  const targetEval = evaluateRoleAgainstStudent(student, targetRole, graph, progressMap);

  const reqLookup: Record<string, { importance: SkillImportance; requiredProficiency: ProficiencyLevel }> =
    {};
  for (const req of targetRole.requiredSkills) {
    reqLookup[req.skillId] = {
      importance: req.importance,
      requiredProficiency: req.requiredProficiency,
    };
  }
  const prefLookup: Record<string, { importance: SkillImportance; requiredProficiency: ProficiencyLevel }> =
    {};
  for (const pref of targetRole.preferredSkills) {
    prefLookup[pref.skillId] = {
      importance: pref.importance,
      requiredProficiency: pref.requiredProficiency,
    };
  }

  const existingMatchedSkills: Module2AnalysisResult['existingMatchedSkills'] = [];
  for (const [skillId, prof] of Object.entries(existingMap)) {
    const node = graph.nodes[skillId];
    if (!node) continue;
    const reqInfo = reqLookup[skillId];
    const meetsRequirement = reqInfo
      ? PROFICIENCY_RANK[prof] >= PROFICIENCY_RANK[reqInfo.requiredProficiency]
      : true;
    existingMatchedSkills.push({
      skill: node,
      proficiency: prof,
      requiredProficiency: reqInfo?.requiredProficiency,
      importance: reqInfo?.importance,
      isRequired: Boolean(reqInfo),
      meetsRequirement,
    });
  }

  const preferredMissingSkills = targetRole.preferredSkills
    .filter((p) => graph.nodes[p.skillId] && !existingMap[p.skillId])
    .map((p) => ({
      skill: graph.nodes[p.skillId],
      importance: p.importance,
      requiredProficiency: p.requiredProficiency,
    }));

  // Candidate skills for recommendation:
  // 1) Missing skills (not in existingMap)
  // 2) Skills requiring proficiency improvement (in existingMap, but below career requirement)
  const improvementMap: Record<string, ImprovementSkillItem> = {};
  for (const imp of targetEval.improvementNeededSkills) {
    improvementMap[imp.skill.id] = imp;
  }

  const candidateNodes = Object.values(graph.nodes).filter(
    (node) => !existingMap[node.id] || Boolean(improvementMap[node.id])
  );

  // Boost effective ranking score for career-supporting missing & improvement-needed skills
  // while keeping pure PPR scores transparent.
  const rawAdjustedScores = candidateNodes.map((node) => {
    const basePpr = allPprScores[node.id] || 0;
    const reqInfo = reqLookup[node.id];
    const prefInfo = prefLookup[node.id];
    const impInfo = improvementMap[node.id];

    let multiplier = 1.0;
    if (reqInfo && !existingMap[node.id]) {
      multiplier = 1.35 * IMPORTANCE_WEIGHT[reqInfo.importance];
    } else if (impInfo) {
      multiplier = 1.25 * IMPORTANCE_WEIGHT[impInfo.importance];
    } else if (prefInfo) {
      multiplier = 1.1;
    }

    return { node, basePpr, rankSignal: basePpr * multiplier };
  });

  const maxSignal = Math.max(0.0001, ...rawAdjustedScores.map((x) => x.rankSignal));

  const recommendations: SkillRecommendation[] = rawAdjustedScores
    .map(({ node, basePpr, rankSignal }) => {
      const normalizedScore = Math.min(100, Math.round((rankSignal / maxSignal) * 100));
      const reqInfo = reqLookup[node.id];
      const prefInfo = prefLookup[node.id];
      const impInfo = improvementMap[node.id];
      const isRequiredMissing = Boolean(reqInfo && !existingMap[node.id]);
      const needsImprovement = Boolean(impInfo);

      const incidentEdges = graph.adjacencyList[node.id] || [];
      const connectedExisting = incidentEdges.filter((edge) => {
        const otherId = edge.source === node.id ? edge.target : edge.source;
        return Boolean(existingMap[otherId]);
      });

      const missingPrereqs: SkillNode[] = [];
      const allPrerequisites: { skill: SkillNode; met: boolean }[] = [];
      const seenPrereqIds = new Set<string>();
      for (const edge of incidentEdges) {
        if (edge.type === 'prerequisite' && edge.target === node.id && !seenPrereqIds.has(edge.source)) {
          const prereqNode = graph.nodes[edge.source];
          if (prereqNode) {
            seenPrereqIds.add(edge.source);
            const met = Boolean(existingMap[edge.source]);
            allPrerequisites.push({ skill: prereqNode, met });
            if (!met) {
              missingPrereqs.push(prereqNode);
            }
          }
        }
      }
      const prerequisiteReady = missingPrereqs.length === 0;

      let statusType: SkillRecommendation['statusType'] = 'graph-adjacent';
      if (needsImprovement) statusType = 'needs-improvement';
      else if (isRequiredMissing) statusType = 'missing-required';
      else if (prefInfo) statusType = 'preferred';

      let priority: SkillRecommendation['priority'] = 'Exploratory';
      if (
        (isRequiredMissing && reqInfo?.importance === 'Critical') ||
        (needsImprovement && impInfo?.isRequired && impInfo.importance === 'Critical')
      ) {
        priority = 'Critical';
      } else if (isRequiredMissing || needsImprovement || normalizedScore >= 65) {
        priority = 'High';
      } else if (prefInfo || normalizedScore >= 38) {
        priority = 'Medium';
      }

      const reasons: string[] = [];
      if (needsImprovement && impInfo) {
        reasons.push(
          `Upgrade proficiency from ${impInfo.currentProficiency} to ${impInfo.requiredProficiency} (${impInfo.importance} for ${targetRole.title})`
        );
      } else if (isRequiredMissing && reqInfo) {
        reasons.push(
          `Missing ${reqInfo.importance} requirement (${reqInfo.requiredProficiency}) for ${targetRole.title}`
        );
      } else if (prefInfo) {
        reasons.push(
          `Preferred skill (${prefInfo.requiredProficiency}) for ${targetRole.title}`
        );
      } else {
        reasons.push(`Cross-domain graph bridge via ${node.domain}`);
      }

      if (connectedExisting.length > 0) {
        const firstConn = connectedExisting[0];
        const neighborId = firstConn.source === node.id ? firstConn.target : firstConn.source;
        const neighborName = graph.nodes[neighborId]?.name || neighborId;
        reasons.push(
          `Connected to ${connectedExisting.length} existing skill${
            connectedExisting.length > 1 ? 's' : ''
          } (e.g. ${neighborName})`
        );
      }

      if (!needsImprovement) {
        if (!prerequisiteReady) {
          reasons.push(`Requires ${missingPrereqs.map((p) => p.name).join(', ')} first`);
        } else if (isRequiredMissing) {
          reasons.push('Prerequisites satisfied — ready to learn');
        }
      }

      return {
        skill: node,
        pprScore: basePpr,
        normalizedScore,
        priority,
        statusType,
        isRequiredMissing,
        needsImprovement,
        importance: reqInfo?.importance || prefInfo?.importance,
        requiredProficiency: reqInfo?.requiredProficiency || prefInfo?.requiredProficiency,
        currentProficiency: impInfo?.currentProficiency,
        reason: reasons.join(' · '),
        connectedExistingCount: connectedExisting.length,
        prerequisiteReady,
        missingPrerequisites: missingPrereqs,
        allPrerequisites,
      };
    })
    .sort((a, b) => {
      if (b.normalizedScore !== a.normalizedScore) return b.normalizedScore - a.normalizedScore;
      return b.pprScore - a.pprScore;
    });

  const alternativeCareers: AlternativeCareerMatch[] = allRoles
    .filter((r) => r.id !== targetRole.id)
    .map((role) => {
      const ev = evaluateRoleAgainstStudent(student, role, graph, progressMap);
      const additionalSkillsRequired = [
        ...ev.improvementNeededSkills
          .filter((i) => i.isRequired)
          .map((i) => ({
            skill: i.skill,
            status: 'improve' as const,
            importance: i.importance,
            requiredProficiency: i.requiredProficiency,
          })),
        ...ev.missingRequiredSkills.map((m) => ({
          skill: m.skill,
          status: 'missing' as const,
          importance: m.importance,
          requiredProficiency: m.requiredProficiency,
        })),
      ];
      return {
        role,
        compatibilityPercentage: ev.percentage,
        matchedSkills: ev.matchedSkills.map((m) => m.skill),
        additionalSkillsRequired,
        improvementCount: ev.improvementNeededSkills.length,
        missingCoreCount: ev.missingRequiredSkills.length,
      };
    })
    .sort((a, b) => b.compatibilityPercentage - a.compatibilityPercentage);

  return {
    compatibilityPercentage: targetEval.percentage,
    existingMatchedSkills,
    skillsRequiringImprovement: targetEval.improvementNeededSkills,
    missingRequiredSkills: targetEval.missingRequiredSkills,
    preferredMissingSkills,
    recommendations,
    alternativeCareers,
    allPprScores,
  };
}

/**
 * STUDENT CAREER MATCHING: Compare student profile against multiple career roles.
 */
export function compareStudentAgainstCareers(
  student: StudentProfile,
  roles: CareerRole[],
  graph: CentralizedSkillGraph,
  progressMap: Record<string, LearningStatus>
): CareerComparisonItem[] {
  return roles
    .map((role) => {
      const ev = evaluateRoleAgainstStudent(student, role, graph, progressMap);
      const nextSteps: string[] = [];

      for (const imp of ev.improvementNeededSkills.slice(0, 2)) {
        nextSteps.push(
          `Level up ${imp.skill.name} (${imp.currentProficiency} → ${imp.requiredProficiency})`
        );
      }
      for (const miss of ev.missingRequiredSkills.slice(0, 3)) {
        nextSteps.push(
          `Learn ${miss.skill.name} (${miss.importance} · target ${miss.requiredProficiency})`
        );
      }
      if (nextSteps.length === 0) {
        nextSteps.push(`Ready to build capstone projects for ${role.title}`);
      }

      return {
        role,
        compatibilityPercentage: ev.percentage,
        matchedSkills: ev.matchedSkills,
        improvementNeededSkills: ev.improvementNeededSkills,
        missingRequiredSkills: ev.missingRequiredSkills,
        nextSteps,
      };
    })
    .sort((a, b) => b.compatibilityPercentage - a.compatibilityPercentage);
}

/**
 * MODULE 3: Breadth-First Search (BFS) using a FIFO queue on the centralized graph.
 */
export function runBFSExploration(
  graph: CentralizedSkillGraph,
  startSkillId: string,
  targetSkillId: string,
  mode: 'full-network' | 'prerequisite-directed' = 'full-network'
): BFSExplorationResult {
  if (!graph.nodes[startSkillId]) {
    return {
      startSkillId,
      targetSkillId,
      found: false,
      traversalOrder: [],
      levels: {},
      steps: [],
      shortestPath: [],
      reachableSkillIds: [],
      prerequisitesAlongPath: [],
      parentMap: {},
    };
  }

  const visited = new Set<string>([startSkillId]);
  const queue: string[] = [startSkillId];
  const levels: Record<string, number> = { [startSkillId]: 0 };
  const parentMap: Record<string, string | null> = { [startSkillId]: null };
  const traversalOrder: string[] = [];
  const steps: BFSStep[] = [];

  let found = startSkillId === targetSkillId;

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const currentDepth = levels[currentId];
    traversalOrder.push(currentId);

    const incident = graph.adjacencyList[currentId] || [];
    const discoveredIds: string[] = [];

    const sortedEdges = [...incident].sort((a, b) => {
      if (a.type !== b.type) return a.type === 'prerequisite' ? -1 : 1;
      return b.weight - a.weight;
    });

    for (const edge of sortedEdges) {
      let nextId: string | null = null;
      if (edge.type === 'prerequisite') {
        if (edge.source === currentId) {
          nextId = edge.target;
        } else if (mode === 'full-network') {
          nextId = edge.source;
        }
      } else {
        nextId = edge.source === currentId ? edge.target : edge.source;
      }

      if (nextId && graph.nodes[nextId] && !visited.has(nextId)) {
        visited.add(nextId);
        levels[nextId] = currentDepth + 1;
        parentMap[nextId] = currentId;
        queue.push(nextId);
        discoveredIds.push(nextId);
        if (nextId === targetSkillId) {
          found = true;
        }
      }
    }

    steps.push({
      stepIndex: steps.length + 1,
      currentSkillId: currentId,
      depth: currentDepth,
      queueSnapshot: [...queue],
      discoveredIds,
      visitedCount: visited.size,
    });

    if (currentId === targetSkillId) {
      found = true;
      break;
    }
  }

  const shortestPath: string[] = [];
  if (found && visited.has(targetSkillId)) {
    let curr: string | null = targetSkillId;
    while (curr !== null) {
      shortestPath.unshift(curr);
      curr = parentMap[curr] ?? null;
    }
  }

  const prerequisitesAlongPath: { from: string; to: string }[] = [];
  for (let i = 0; i < shortestPath.length - 1; i++) {
    const a = shortestPath[i];
    const b = shortestPath[i + 1];
    const matchingPrereq = graph.edges.find(
      (e) =>
        e.type === 'prerequisite' &&
        ((e.source === a && e.target === b) || (e.source === b && e.target === a))
    );
    if (matchingPrereq) {
      prerequisitesAlongPath.push({ from: matchingPrereq.source, to: matchingPrereq.target });
    }
  }

  for (const pathNodeId of shortestPath) {
    for (const edge of graph.edges) {
      if (edge.type === 'prerequisite' && edge.target === pathNodeId) {
        const exists = prerequisitesAlongPath.some(
          (p) => p.from === edge.source && p.to === edge.target
        );
        if (!exists) {
          prerequisitesAlongPath.push({ from: edge.source, to: edge.target });
        }
      }
    }
  }

  return {
    startSkillId,
    targetSkillId,
    found,
    traversalOrder,
    levels,
    steps,
    shortestPath,
    reachableSkillIds: Array.from(visited),
    prerequisitesAlongPath,
    parentMap,
  };
}

/**
 * MODULE 3 (Career Roadmap Multi-Source Prerequisite-Aware BFS):
 * Uses a real FIFO queue starting from ALL existing student skills simultaneously,
 * traverses forward prerequisites and Cosine Similarity edges level by level,
 * builds a valid prerequisite-respecting learning sequence toward the target career,
 * and clearly reports any unreachable target skills & missing connections without inventing paths.
 */
export function generateCareerRoadmapBFS(
  graph: CentralizedSkillGraph,
  student: StudentProfile,
  targetRole: CareerRole,
  recommendations: SkillRecommendation[],
  progressMap: Record<string, LearningStatus>
): CareerRoadmapBFSResult {
  const effectiveMap = getEffectiveStudentProficiencyMap(student, progressMap);
  const startSkillIds = Object.keys(effectiveMap).filter((id) => Boolean(graph.nodes[id]));

  const recById: Record<string, SkillRecommendation> = {};
  for (const r of recommendations) {
    recById[r.skill.id] = r;
  }

  const reqInfoById: Record<string, { importance: SkillImportance; requiredProficiency: ProficiencyLevel }> = {};
  for (const r of targetRole.requiredSkills) {
    if (graph.nodes[r.skillId]) {
      reqInfoById[r.skillId] = {
        importance: r.importance,
        requiredProficiency: r.requiredProficiency,
      };
    }
  }

  // Classify student's already acquired vs needs-improvement skills
  const acquiredSkillIds: string[] = [];
  const improveSkillIds: string[] = [];
  for (const id of startSkillIds) {
    const req = reqInfoById[id];
    if (req && PROFICIENCY_RANK[effectiveMap[id]] < PROFICIENCY_RANK[req.requiredProficiency]) {
      improveSkillIds.push(id);
    } else {
      acquiredSkillIds.push(id);
    }
  }
  const improveSet = new Set(improveSkillIds);
  const acquiredSet = new Set(acquiredSkillIds);

  // Build prerequisite parent lookup from the shared Module 1 graph
  const prereqsOf: Record<string, string[]> = {};
  for (const id of Object.keys(graph.nodes)) {
    prereqsOf[id] = [];
  }
  for (const edge of graph.edges) {
    if (edge.type === 'prerequisite' && graph.nodes[edge.source] && graph.nodes[edge.target]) {
      if (!prereqsOf[edge.target].includes(edge.source)) {
        prereqsOf[edge.target].push(edge.source);
      }
    }
  }

  // Multi-source FIFO queue BFS
  const visited = new Set<string>(startSkillIds);
  const queue: string[] = [...startSkillIds];
  const levels: Record<string, number> = {};
  const parentMap: Record<string, string | null> = {};
  for (const sId of startSkillIds) {
    levels[sId] = 0;
    parentMap[sId] = null;
  }
  const traversalOrder: string[] = [];
  const steps: BFSStep[] = [];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const currentDepth = levels[currentId];
    traversalOrder.push(currentId);

    const incident = graph.adjacencyList[currentId] || [];
    const discoveredIds: string[] = [];

    // Deterministic priority: forward prerequisite edges first, then highest similarity weight
    const sortedEdges = [...incident].sort((a, b) => {
      if (a.type !== b.type) return a.type === 'prerequisite' ? -1 : 1;
      return b.weight - a.weight;
    });

    for (const edge of sortedEdges) {
      let nextId: string | null = null;
      if (edge.type === 'prerequisite') {
        // Respect prerequisite direction strictly: only advance forward from prerequisite -> unlocked skill
        if (edge.source === currentId) {
          nextId = edge.target;
        }
      } else {
        // Similarity / related link
        nextId = edge.source === currentId ? edge.target : edge.source;
      }

      if (nextId && graph.nodes[nextId] && !visited.has(nextId)) {
        visited.add(nextId);
        levels[nextId] = currentDepth + 1;
        parentMap[nextId] = currentId;
        queue.push(nextId);
        discoveredIds.push(nextId);
      }
    }

    steps.push({
      stepIndex: steps.length + 1,
      currentSkillId: currentId,
      depth: currentDepth,
      queueSnapshot: [...queue],
      discoveredIds,
      visitedCount: visited.size,
    });
  }

  // Helper: verify if a skill AND all of its transitive prerequisite ancestors are reachable
  const prereqValidityMemo: Record<string, boolean> = {};
  const arePrerequisitesReachable = (skillId: string, stack = new Set<string>()): boolean => {
    if (prereqValidityMemo[skillId] !== undefined) return prereqValidityMemo[skillId];
    if (!visited.has(skillId)) {
      prereqValidityMemo[skillId] = false;
      return false;
    }
    if (acquiredSet.has(skillId) || improveSet.has(skillId)) {
      prereqValidityMemo[skillId] = true;
      return true;
    }
    if (stack.has(skillId)) return true; // cycle guard
    stack.add(skillId);
    for (const pId of prereqsOf[skillId] || []) {
      if (!arePrerequisitesReachable(pId, stack)) {
        prereqValidityMemo[skillId] = false;
        stack.delete(skillId);
        return false;
      }
    }
    stack.delete(skillId);
    prereqValidityMemo[skillId] = true;
    return true;
  };

  const reconstructShortestPath = (targetId: string): string[] => {
    if (!visited.has(targetId)) return [];
    const path: string[] = [];
    let curr: string | null = targetId;
    const guard = new Set<string>();
    while (curr !== null && !guard.has(curr)) {
      guard.add(curr);
      path.unshift(curr);
      curr = parentMap[curr] ?? null;
    }
    return path;
  };

  const reachableTargetIds: string[] = [];
  const unreachableTargets: UnreachableTargetInfo[] = [];
  const learnSet = new Set<string>(improveSkillIds);
  const pathBySkillId: Record<string, string[]> = {};
  const activePathEdges: { source: string; target: string }[] = [];
  const activeEdgeKeys = new Set<string>();

  const addPathEdges = (path: string[]) => {
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      const key = `${a}->${b}`;
      if (!activeEdgeKeys.has(key)) {
        activeEdgeKeys.add(key);
        activePathEdges.push({ source: a, target: b });
      }
    }
  };

  const collectPrereqAncestors = (skillId: string, seen = new Set<string>()) => {
    for (const pId of prereqsOf[skillId] || []) {
      if (seen.has(pId) || acquiredSet.has(pId)) continue;
      seen.add(pId);
      if (visited.has(pId)) {
        learnSet.add(pId);
        if (!pathBySkillId[pId]) {
          pathBySkillId[pId] = reconstructShortestPath(pId);
          addPathEdges(pathBySkillId[pId]);
        }
        collectPrereqAncestors(pId, seen);
      }
    }
  };

  for (const req of targetRole.requiredSkills) {
    const node = graph.nodes[req.skillId];
    if (!node) continue;

    if (acquiredSet.has(req.skillId)) {
      reachableTargetIds.push(req.skillId);
      continue;
    }

    if (improveSet.has(req.skillId)) {
      reachableTargetIds.push(req.skillId);
      pathBySkillId[req.skillId] = [req.skillId];
      continue;
    }

    const isReachable = visited.has(req.skillId);
    const hasValidPrereqs = arePrerequisitesReachable(req.skillId);

    if (isReachable && hasValidPrereqs) {
      reachableTargetIds.push(req.skillId);
      const path = reconstructShortestPath(req.skillId);
      pathBySkillId[req.skillId] = path;
      addPathEdges(path);

      // Include non-acquired path nodes & prerequisite ancestors in the learning sequence
      for (const stepId of path) {
        if (!acquiredSet.has(stepId)) {
          learnSet.add(stepId);
          if (!pathBySkillId[stepId]) {
            pathBySkillId[stepId] = reconstructShortestPath(stepId);
          }
        }
      }
      learnSet.add(req.skillId);
      collectPrereqAncestors(req.skillId);
    } else {
      // Unreachable target: diagnose exact missing connections/prerequisites instead of inventing a path
      const missingPrereqs = (prereqsOf[req.skillId] || [])
        .filter((pId) => !arePrerequisitesReachable(pId))
        .map((pId) => graph.nodes[pId])
        .filter(Boolean);

      const closestNeighbors = (graph.adjacencyList[req.skillId] || [])
        .map((e) => graph.nodes[e.source === req.skillId ? e.target : e.source])
        .filter(Boolean)
        .slice(0, 3);

      let reason = '';
      if (startSkillIds.length === 0) {
        reason = `No starting skills entered. Add at least one existing skill to compute a BFS learning path to ${node.name}.`;
      } else if (!isReachable) {
        reason = `No connected path from your current skills (${startSkillIds
          .map((id) => graph.nodes[id]?.name || id)
          .join(', ')}) to ${node.name} at similarity threshold ${graph.similarityThreshold.toFixed(2)}.`;
      } else {
        reason = `${node.name} has prerequisite skill(s) (${missingPrereqs
          .map((p) => p.name)
          .join(', ')}) that have no valid connection from your starting skills.`;
      }

      unreachableTargets.push({
        skill: node,
        reason,
        missingPrerequisites: missingPrereqs,
        closestGraphNeighbors: closestNeighbors,
      });
    }
  }

  // Topological sort (Kahn's algorithm) over learnSet respecting prerequisite edges A -> B
  const learnNodes = Array.from(learnSet);
  const inDegree: Record<string, number> = {};
  const dependents: Record<string, string[]> = {};
  for (const id of learnNodes) {
    inDegree[id] = 0;
    dependents[id] = [];
  }

  for (const id of learnNodes) {
    for (const pId of prereqsOf[id] || []) {
      if (learnSet.has(pId)) {
        inDegree[id]++;
        dependents[pId].push(id);
      }
    }
  }

  const readyQueue = learnNodes.filter((id) => inDegree[id] === 0);
  const sortReady = (arr: string[]) =>
    arr.sort((a, b) => {
      const aImprove = improveSet.has(a) ? 0 : 1;
      const bImprove = improveSet.has(b) ? 0 : 1;
      if (aImprove !== bImprove) return aImprove - bImprove;

      const depthA = levels[a] ?? 99;
      const depthB = levels[b] ?? 99;
      if (depthA !== depthB) return depthA - depthB;

      const scoreA = recById[a]?.normalizedScore ?? 0;
      const scoreB = recById[b]?.normalizedScore ?? 0;
      return scoreB - scoreA;
    });

  sortReady(readyQueue);
  const orderedLearnIds: string[] = [];
  const emitted = new Set<string>();

  while (readyQueue.length > 0) {
    const curr = readyQueue.shift()!;
    orderedLearnIds.push(curr);
    emitted.add(curr);
    for (const dep of dependents[curr] || []) {
      inDegree[dep]--;
      if (inDegree[dep] === 0) {
        readyQueue.push(dep);
      }
    }
    sortReady(readyQueue);
  }

  // Fallback for any cyclic prerequisite edge (if admin creates a mutual prerequisite)
  for (const id of learnNodes) {
    if (!emitted.has(id)) orderedLearnIds.push(id);
  }

  const recommendedSequence: CareerRoadmapSequenceItem[] = orderedLearnIds.map((id, idx) => {
    const skill = graph.nodes[id];
    const reqInfo = reqInfoById[id];
    const rec = recById[id];
    const isImprove = improveSet.has(id);
    const isReqMissing = Boolean(reqInfo && !isImprove);

    return {
      stepNumber: idx + 1,
      skill,
      category: isImprove ? 'improve' : isReqMissing ? 'missing-required' : 'bridge-prerequisite',
      bfsDepth: levels[id] ?? 0,
      pathFromStart: pathBySkillId[id] || [id],
      prerequisiteIds: (prereqsOf[id] || []).filter((pId) => Boolean(graph.nodes[pId])),
      priority: rec?.priority || (isReqMissing ? 'High' : 'Medium'),
      relevanceScore: rec?.normalizedScore ?? 50,
      currentProficiency: isImprove ? effectiveMap[id] : undefined,
      requiredProficiency: reqInfo?.requiredProficiency,
    };
  });

  const includedSet = new Set<string>([
    ...startSkillIds,
    ...reachableTargetIds,
    ...orderedLearnIds,
    ...unreachableTargets.map((u) => u.skill.id),
  ]);

  return {
    startSkillIds,
    acquiredSkillIds,
    improveSkillIds,
    reachableTargetIds,
    unreachableTargets,
    recommendedSequence,
    traversalOrder,
    levels,
    steps,
    parentMap,
    activePathEdges,
    includedSkillIds: Array.from(includedSet),
  };
}
