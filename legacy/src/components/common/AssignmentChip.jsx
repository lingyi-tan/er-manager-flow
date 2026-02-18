import React from 'react';
import { X } from 'lucide-react';

/**
 * AssignmentChip Component
 * Displays a team member's assignment to a project with their role and avatar.
 * 
 * @param {Object} props
 * @param {Object} props.assignment - The assignment object (role, userId)
 * @param {Object} props.member - The team member object (name, avatar)
 * @param {Function} props.onRemove - Callback to remove the assignment
 */
const AssignmentChip = ({ assignment, member, onRemove }) => (
  <div className="flex items-center gap-1 bg-slate-100 rounded-full pl-1 pr-2 py-0.5 group/chip">
    <div className="w-5 h-5 rounded-full bg-slate-300 text-[10px] flex items-center justify-center font-bold text-slate-600">
      {member?.avatar || '?'}
    </div>
    <span className="text-xs text-slate-700">{member?.name || 'Unknown'}</span>
    <span className="text-[10px] text-slate-400">({assignment.role})</span>
    <button
      onClick={(e) => {
        e.stopPropagation();
        onRemove();
      }}
      className="ml-1 text-slate-400 hover:text-red-500 opacity-0 group-hover/chip:opacity-100 transition-opacity"
      aria-label={`Remove ${member?.name || 'assignment'}`}
    >
      <X className="w-3 h-3" />
    </button>
  </div>
);

export default AssignmentChip;
