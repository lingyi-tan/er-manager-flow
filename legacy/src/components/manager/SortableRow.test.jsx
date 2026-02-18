import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import SortableRow from './SortableRow';

// Mock dnd-kit
vi.mock('@dnd-kit/sortable', () => ({
  useSortable: vi.fn(() => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  })),
  verticalListSortingStrategy: {},
  SortableContext: ({ children }) => <div>{children}</div>,
}));

vi.mock('@dnd-kit/utilities', () => ({
  CSS: {
    Transform: {
      toString: vi.fn(),
    },
  },
}));

// Mock child components
vi.mock('../common/StatusBadge', () => ({
  default: ({ status }) => <div data-testid="status-badge">{status}</div>,
}));

vi.mock('../common/HealthIndicator', () => ({
  default: ({ health }) => <div data-testid="health-indicator">{health}</div>,
}));

vi.mock('../common/RiskFlag', () => ({
  default: ({ project }) => <div data-testid="risk-flag">Risks</div>,
}));

vi.mock('../common/AssignmentChip', () => ({
  default: ({ assignment, member, onRemove }) => (
    <div data-testid="assignment-chip">
      {member?.name}
      <button onClick={onRemove}>Remove</button>
    </div>
  ),
}));

describe('SortableRow Component', () => {
  const mockProject = {
    id: 'ER-001',
    opportunity: 'AI Chatbot',
    account: 'Acme Corp',
    opportunityAmount: 500000,
    status: 'Accepted',
    health: 'On Track',
    startDate: new Date('2025-01-01'),
    endDate: new Date('2025-06-30'),
    assignments: [
      { userId: 'user-1', role: 'Owner' }
    ],
    techComplexity: 'High'
  };

  const mockTeam = [
    { id: 'user-1', name: 'Alex Chen', avatar: 'AC' }
  ];

  const mockOnOpenStaffing = vi.fn();
  const mockOnRemoveAssignment = vi.fn();

  it('should render project details', () => {
    render(
      <table>
        <tbody>
          <SortableRow
            project={mockProject}
            index={0}
            team={mockTeam}
            onOpenStaffing={mockOnOpenStaffing}
            onRemoveAssignment={mockOnRemoveAssignment}
          />
        </tbody>
      </table>
    );

    expect(screen.getByText('AI Chatbot')).toBeInTheDocument();
    expect(screen.getByText(/Acme Corp/)).toBeInTheDocument();
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('should render child components', () => {
    render(
      <table>
        <tbody>
          <SortableRow
            project={mockProject}
            index={0}
            team={mockTeam}
            onOpenStaffing={mockOnOpenStaffing}
            onRemoveAssignment={mockOnRemoveAssignment}
          />
        </tbody>
      </table>
    );

    expect(screen.getByTestId('status-badge')).toBeInTheDocument();
    expect(screen.getByTestId('health-indicator')).toBeInTheDocument();
    expect(screen.getByTestId('risk-flag')).toBeInTheDocument();
    expect(screen.getByTestId('assignment-chip')).toBeInTheDocument();
  });

  it('should call onOpenStaffing when Add button is clicked', () => {
    render(
      <table>
        <tbody>
          <SortableRow
            project={mockProject}
            index={0}
            team={mockTeam}
            onOpenStaffing={mockOnOpenStaffing}
            onRemoveAssignment={mockOnRemoveAssignment}
          />
        </tbody>
      </table>
    );

    fireEvent.click(screen.getByText('Add'));
    expect(mockOnOpenStaffing).toHaveBeenCalledWith(mockProject);
  });
});
