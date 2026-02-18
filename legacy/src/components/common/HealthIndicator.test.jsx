import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import HealthIndicator from './HealthIndicator';
import { HealthStatus } from '../../types';

describe('HealthIndicator Component', () => {
  it('should render "On Track" with correct styles', () => {
    render(<HealthIndicator health={HealthStatus.ON_TRACK} />);
    expect(screen.getByText('On Track')).toBeInTheDocument();
    const dot = document.querySelector('.bg-emerald-500');
    expect(dot).toBeInTheDocument();
  });

  it('should render "Risk" with correct styles', () => {
    render(<HealthIndicator health={HealthStatus.RISK} />);
    expect(screen.getByText('Risk')).toBeInTheDocument();
    const dot = document.querySelector('.bg-amber-400');
    expect(dot).toBeInTheDocument();
  });

  it('should render "Critical" with correct styles', () => {
    render(<HealthIndicator health={HealthStatus.CRITICAL} />);
    expect(screen.getByText('Critical')).toBeInTheDocument();
    const dot = document.querySelector('.bg-rose-500');
    expect(dot).toBeInTheDocument();
  });

  it('should render nothing for unknown health status', () => {
    const { container } = render(<HealthIndicator health="Unknown" />);
    expect(container.firstChild).toBeNull();
  });
});
