import React from 'react';
import { GripVertical, Plus } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import StatusBadge from '../common/StatusBadge';
import HealthIndicator from '../common/HealthIndicator';
import RiskFlag from '../common/RiskFlag';
import AssignmentChip from '../common/AssignmentChip';
import { formatCurrency, formatDate } from '../../utils/metrics';

/**
 * SortableRow Component
 * Renders a draggable table row for a project in the Manager View.
 * 
 * @param {Object} props
 * @param {Object} props.project - The project data
 * @param {number} props.index - The rank/index of the project
 * @param {Array} props.team - The full team list (for lookup)
 * @param {Function} props.onOpenStaffing - Callback to open staffing drawer
 * @param {Function} props.onRemoveAssignment - Callback to remove an assignment
 */
const SortableRow = ({ project, index, team, onOpenStaffing, onRemoveAssignment }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 'auto',
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`hover:bg-slate-50 group transition-colors ${isDragging ? 'bg-blue-50 shadow-lg' : ''}`}
    >
      <td className="px-4 py-4 text-slate-300 cursor-grab active:cursor-grabbing" {...attributes} {...listeners}>
        <GripVertical className="w-4 h-4 group-hover:text-slate-500" />
      </td>
      <td className="px-4 py-4 font-mono text-slate-400">#{index + 1}</td>
      <td className="px-4 py-4 min-w-[250px]">
        <div className="font-medium text-slate-800">{project.opportunity}</div>
        <div className="text-xs text-slate-500 mt-0.5">
          {project.account} • <span className={`inline-block w-2 h-2 rounded-full mx-1 ${project.techComplexity === 'High' ? 'bg-purple-500' : project.techComplexity === 'Medium' ? 'bg-blue-400' : 'bg-slate-300'
            }`}></span>{project.techComplexity}
        </div>
      </td>
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="flex items-center gap-2 mb-1">
          <StatusBadge status={project.status} />
          <HealthIndicator health={project.health} />
        </div>
        <RiskFlag project={project} />
      </td>
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="text-xs text-slate-600 mb-1">
          <span className="font-medium text-slate-500 mr-1">Start:</span>
          {project.startDate ? formatDate(project.startDate) : <span className="text-slate-400">-</span>}
        </div>
        <div className="text-xs text-slate-600">
          <span className="font-medium text-slate-500 mr-1">End:</span>
          {project.endDate ? formatDate(project.endDate) : <span className="text-slate-400">-</span>}
        </div>
      </td>
      <td className="px-4 py-4 min-w-[150px]">
        <div className="text-sm font-medium text-slate-700">{formatCurrency(project.opportunityAmount)}</div>
        <div className="text-xs text-slate-500 mt-0.5 max-w-[150px] truncate" title={project.opportunityStage || 'N/A'}>
          {project.opportunityStage || 'N/A'}
        </div>
      </td>
      <td className="px-4 py-4 min-w-[150px]">
        <div className="text-sm font-medium text-slate-700">{formatCurrency(project.workloadValue || 0)}</div>
        <div className="text-xs text-slate-500 mt-0.5 max-w-[150px] truncate" title={project.workloadStage || 'N/A'}>
          {project.workloadStage || 'N/A'}
        </div>
      </td>
      <td className="px-4 py-4 min-w-[150px]">
        <span className="inline-block px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md truncate max-w-[140px]" title={project.productType || 'N/A'}>
          {project.productType || 'N/A'}
        </span>
      </td>
      <td className="px-4 py-4 min-w-[200px]">
        <div className="flex flex-wrap gap-1 items-center">
          {project.assignments.map((assignment) => {
            const member = team.find(u => u.id === assignment.userId);
            return (
              <AssignmentChip
                key={assignment.userId}
                assignment={assignment}
                member={member}
                onRemove={() => onRemoveAssignment(project.id, assignment.userId)}
              />
            );
          })}
          <button
            onClick={() => onOpenStaffing(project)}
            className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 px-2 py-1 rounded hover:bg-blue-50"
          >
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>
      </td>
      <td className="px-4 py-4 min-w-[300px]">
        <p className="text-xs text-slate-500 line-clamp-3" title={project.description || 'No description provided'}>
          {project.description || <span className="italic text-slate-400">No description provided</span>}
        </p>
      </td>
    </tr>
  );
};

export default SortableRow;
