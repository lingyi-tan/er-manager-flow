import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import RiskFlag from './RiskFlag';

// Mock the metrics util
vi.mock('../../utils/metrics', () => ({
  getRiskFlags: vi.fn()
}));

import { getRiskFlags } from '../../utils/metrics';

describe('RiskFlag Component', () => {
  it('should render a dash when no flags are present', () => {
    getRiskFlags.mockReturnValue([]);
    render(<RiskFlag project={{}} />);
    expect(screen.getByText('-')).toBeInTheDocument();
  });

  it('should render flags when present', () => {
    getRiskFlags.mockReturnValue([
      { type: 'zombie', label: 'Zombie ER' },
      { type: 'violation', label: 'Policy Violation' }
    ]);
    
    render(<RiskFlag project={{}} />);
    
    expect(screen.getByText('Zombie ER')).toBeInTheDocument();
    expect(screen.getByText('Policy Violation')).toBeInTheDocument();
    
    const zombieFlag = screen.getByText('Zombie ER');
    expect(zombieFlag).toHaveClass('text-rose-600');
    
    const violationFlag = screen.getByText('Policy Violation');
    expect(violationFlag).toHaveClass('text-amber-600');
  });
});
