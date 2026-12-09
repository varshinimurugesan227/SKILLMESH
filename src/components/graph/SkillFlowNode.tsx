import { Handle, Position } from '@xyflow/react';
import { DOMAIN_STYLE_MAP } from '../../data/initialData';
import { SkillDomain } from '../../types/skillmesh';

export interface SkillFlowNodeData {
  label: string;
  domain: SkillDomain;
  level: string;
  subtitle?: string;
  highlightState?: 'default' | 'selected' | 'start' | 'target' | 'path' | 'visited' | 'frontier' | 'completed' | 'learning' | 'recommended' | 'pending' | 'career';
  pprBadge?: string;
  bfsDepth?: number;
  [key: string]: unknown;
}

export function SkillFlowNode({ data }: { data: SkillFlowNodeData }) {
  const domainStyle = DOMAIN_STYLE_MAP[data.domain] || DOMAIN_STYLE_MAP.Programming;
  const state = data.highlightState || 'default';

  let borderColor = domainStyle.border;
  let backgroundColor = '#FFFFFF';
  let ringClass = '';
  let stateLabel = '';
  let stateTextColor = domainStyle.text;

  switch (state) {
    case 'selected':
      borderColor = '#6D4AFF';
      backgroundColor = '#F5F2FF';
      ringClass = 'ring-2 ring-[#6D4AFF]/30';
      break;
    case 'start':
      borderColor = '#059669';
      backgroundColor = '#ECFDF5';
      ringClass = 'ring-2 ring-[#059669]/30';
      stateLabel = 'Start Skill';
      stateTextColor = '#065F46';
      break;
    case 'target':
      borderColor = '#DB2777';
      backgroundColor = '#FDF2F8';
      ringClass = 'ring-2 ring-[#DB2777]/30';
      stateLabel = 'Target Skill';
      stateTextColor = '#9D174D';
      break;
    case 'path':
      borderColor = '#6D4AFF';
      backgroundColor = '#F3EEFF';
      ringClass = 'ring-2 ring-[#6D4AFF]/35';
      stateLabel = 'Selected Path';
      stateTextColor = '#4C1D95';
      break;
    case 'frontier':
      borderColor = '#2563EB';
      backgroundColor = '#EFF6FF';
      ringClass = 'ring-2 ring-[#2563EB]/25';
      stateLabel = 'In Queue';
      stateTextColor = '#1E40AF';
      break;
    case 'visited':
      borderColor = '#7DD3FC';
      backgroundColor = '#F0F9FF';
      stateLabel = 'Explored';
      stateTextColor = '#0369A1';
      break;
    case 'completed':
      borderColor = '#10B981';
      backgroundColor = '#ECFDF5';
      stateLabel = 'Your Skills';
      stateTextColor = '#065F46';
      break;
    case 'learning':
      borderColor = '#3B82F6';
      backgroundColor = '#EFF6FF';
      stateLabel = 'Skills to Improve';
      stateTextColor = '#1E40AF';
      break;
    case 'recommended':
      borderColor = '#8B5CF6';
      backgroundColor = '#F5F3FF';
      stateLabel = 'Skills to Learn';
      stateTextColor = '#5B21B6';
      break;
    case 'pending':
      borderColor = '#F472B6';
      backgroundColor = '#FDF2F8';
      stateLabel = 'Skills to Learn';
      stateTextColor = '#9D174D';
      break;
    case 'career':
      borderColor = '#4338CA';
      backgroundColor = '#EEF2FF';
      ringClass = 'ring-2 ring-[#4338CA]/30';
      stateLabel = 'Your Career Goal';
      stateTextColor = '#312E81';
      break;
    default:
      break;
  }

  return (
    <div
      style={{ borderColor, backgroundColor }}
      className={`min-w-[172px] max-w-[215px] rounded-xl border px-3.5 py-2.5 shadow-sm transition-all duration-150 ${ringClass}`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border !border-white !bg-[#9E95B8]"
      />
      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#5E5676]">
        <span className="truncate" style={{ color: domainStyle.text }}>
          {data.domain}
        </span>
        {typeof data.bfsDepth === 'number' && (
          <span className="font-mono text-[10px] text-[#4C1D95] shrink-0">
            L{data.bfsDepth}
          </span>
        )}
        {data.pprBadge && (
          <span className="font-mono text-[10px] text-[#4C1D95] shrink-0">
            {data.pprBadge}
          </span>
        )}
      </div>
      <div className="mt-0.5 text-[13px] font-semibold leading-snug text-[#1A1625]">
        {data.label}
      </div>
      {(stateLabel || data.subtitle) && (
        <div
          className="mt-1 text-[11px] font-medium leading-tight"
          style={{ color: stateLabel ? stateTextColor : '#6B6482' }}
        >
          {stateLabel || data.subtitle}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border !border-white !bg-[#9E95B8]"
      />
    </div>
  );
}
