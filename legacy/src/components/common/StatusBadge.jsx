import React from 'react';

/**
 * StatusBadge Component
 * Displays a styled badge based on the engagement status.
 * 
 * @param {Object} props
 * @param {string} props.status - The status text (e.g., 'Assigned', 'Accepted', 'Completed')
 */
const StatusBadge = ({ status }) => {
  const styles = {
    'Assigned': 'bg-slate-100 text-slate-600 border-slate-200',
    'Accepted': 'bg-blue-50 text-blue-600 border-blue-200',
    'Completed': 'bg-emerald-50 text-emerald-600 border-emerald-200',
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles['Assigned']}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
