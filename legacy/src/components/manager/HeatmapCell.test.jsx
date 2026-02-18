import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import HeatmapCell from './HeatmapCell';

// Mock the metrics util
vi.mock('../../utils/metrics', () => ({
  getCapacityColor: vi.fn()
}));

import { getCapacityColor } from '../../utils/metrics';

describe('HeatmapCell Component', () => {
  it('should render the load percentage', () => {
    getCapacityColor.mockReturnValue({ backgroundColor: '#fff', color: '#000' });
    render(<HeatmapCell load={80} />);
    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  it('should apply styles from getCapacityColor', () => {
    getCapacityColor.mockReturnValue({ backgroundColor: 'rgb(255, 0, 0)', color: 'rgb(255, 255, 255)' });
    render(<HeatmapCell load={120} />);
    const cell = screen.getByText('120%');
    expect(cell.style.backgroundColor).toBe('rgb(255, 0, 0)');
    expect(cell.style.color).toBe('rgb(255, 255, 255)');
  });
});
