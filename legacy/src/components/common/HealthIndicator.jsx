import React from 'react';
import { HealthStatus } from '../../types';

/**
 * HealthIndicator Component
 * Displays a traffic-light indicator for project health.
 * 
 * @param {Object} props
 * @param {string} props.health - The health status ('On Track', 'Risk', 'Critical')
 */
const HealthIndicator = ({ health }) => {
  if (health === HealthStatus.ON_TRACK) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200" />
        <span className="text-sm text-slate-600">On Track</span>
      </div>
    );
  }
  if (health === HealthStatus.RISK) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-200" />
        <span className="text-sm text-slate-600">Risk</span>
      </div>
    );
  }
  if (health === HealthStatus.CRITICAL) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-200" />
        <span className="text-sm text-slate-600">Critical</span>
      </div>
    );
  }
  return null;
};

export default HealthIndicator;
