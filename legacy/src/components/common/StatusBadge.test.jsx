import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusBadge from './StatusBadge';

describe('StatusBadge Component', () => {
  it('should render the status text', () => {
    render(<StatusBadge status="Accepted" />);
    expect(screen.getByText('Accepted')).toBeInTheDocument();
  });

  it('should apply the correct styles for Accepted status', () => {
    render(<StatusBadge status="Accepted" />);
    const badge = screen.getByText('Accepted');
    expect(badge).toHaveClass('bg-blue-50');
    expect(badge).toHaveClass('text-blue-600');
  });

  it('should apply the correct styles for Completed status', () => {
    render(<StatusBadge status="Completed" />);
    const badge = screen.getByText('Completed');
    expect(badge).toHaveClass('bg-emerald-50');
    expect(badge).toHaveClass('text-emerald-600');
  });

  it('should default to Assigned styles for unknown status', () => {
    render(<StatusBadge status="Unknown" />);
    const badge = screen.getByText('Unknown');
    expect(badge).toHaveClass('bg-slate-100');
    expect(badge).toHaveClass('text-slate-600');
  });
});
