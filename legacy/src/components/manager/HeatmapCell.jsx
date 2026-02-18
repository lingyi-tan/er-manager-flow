import React from 'react';
import { getCapacityColor } from '../../utils/metrics';

/**
 * HeatmapCell Component
 * Renders a color-coded cell for the resource capacity heatmap.
 * 
 * @param {Object} props
 * @param {number} props.load - The workload percentage (0-200+)
 */
const HeatmapCell = ({ load }) => {
  const { backgroundColor, color } = getCapacityColor(load);

  return (
    <div
      className="w-14 h-8 rounded flex items-center justify-center text-xs font-semibold"
      style={{ backgroundColor, color }}
    >
      {load}%
    </div>
  );
};

export default HeatmapCell;
