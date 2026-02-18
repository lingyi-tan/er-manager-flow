import React from 'react';
import { getRiskFlags } from '../../utils/metrics';

/**
 * RiskFlag Component
 * Displays visual warnings for identified project risks (e.g., zombie ER, policy violations).
 * 
 * @param {Object} props
 * @param {Object} props.project - The project object to analyze for risks
 */
const RiskFlag = ({ project }) => {
  const flags = getRiskFlags(project);

  if (flags.length === 0) {
    return <span className="text-slate-400 text-xs">-</span>;
  }

  const colorMap = {
    zombie: 'text-rose-600 bg-rose-50 border-rose-100',
    violation: 'text-amber-600 bg-amber-50 border-amber-100',
    stalled: 'text-slate-600 bg-slate-100 border-slate-200'
  };

  return (
    <div className="flex flex-wrap gap-1">
      {flags.map((flag, idx) => (
        <span
          key={idx}
          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${colorMap[flag.type]}`}
        >
          {flag.label}
        </span>
      ))}
    </div>
  );
};

export default RiskFlag;
