import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AssignmentChip from './AssignmentChip';

describe('AssignmentChip Component', () => {
  const mockAssignment = { role: 'Owner' };
  const mockMember = { name: 'Alex Chen', avatar: 'AC' };
  const mockOnRemove = vi.fn();

  it('should render member name and avatar', () => {
    render(<AssignmentChip assignment={mockAssignment} member={mockMember} onRemove={mockOnRemove} />);
    expect(screen.getByText('Alex Chen')).toBeInTheDocument();
    expect(screen.getByText('AC')).toBeInTheDocument();
  });

  it('should render the role', () => {
    render(<AssignmentChip assignment={mockAssignment} member={mockMember} onRemove={mockOnRemove} />);
    expect(screen.getByText('(Owner)')).toBeInTheDocument();
  });

  it('should call onRemove when the remove button is clicked', () => {
    render(<AssignmentChip assignment={mockAssignment} member={mockMember} onRemove={mockOnRemove} />);
    const removeButton = screen.getByRole('button', { hidden: true });
    fireEvent.click(removeButton);
    expect(mockOnRemove).toHaveBeenCalled();
  });

  it('should handle missing member data gracefully', () => {
    render(<AssignmentChip assignment={mockAssignment} member={null} onRemove={mockOnRemove} />);
    expect(screen.getByText('Unknown')).toBeInTheDocument();
    expect(screen.getByText('?')).toBeInTheDocument();
  });
});
