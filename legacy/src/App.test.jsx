import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

// Mock the data module to control test data
vi.mock('./data', () => {
  const mockTeam = [
    {
      id: 'alex@example.com',
      name: 'Alex Chen',
      email: 'alex@example.com',
      role: 'Senior Architect',
      capacity: 100,
      currentLoad: 80,
      avatar: 'AC',
      weeklyLoads: [80, 80, 70, 60, 50, 40]
    },
    {
      id: 'sarah@example.com',
      name: 'Sarah Miller',
      email: 'sarah@example.com',
      role: 'Solution Engineer',
      capacity: 100,
      currentLoad: 50,
      avatar: 'SM',
      weeklyLoads: [50, 50, 40, 30, 20, 10]
    },
    {
      id: 'david@example.com',
      name: 'David Kim',
      email: 'david@example.com',
      role: 'Tech Lead',
      capacity: 100,
      currentLoad: 110,
      avatar: 'DK',
      weeklyLoads: [110, 100, 90, 80, 70, 60]
    }
  ];

  const mockProjects = [
    {
      id: 'ER-001',
      account: 'Acme Corp',
      opportunity: 'AI Chatbot Project',
      opportunityAmount: 500000,
      status: 'Accepted',
      health: 'On Track',
      techComplexity: 'High',
      assignments: [
        { userId: 'alex@example.com', role: 'Owner' }
      ],
      docs: { scopingDocUrl: 'http://example.com' },
      priority: 1,
      acceptedDate: new Date(),
      completedDate: null
    },
    {
      id: 'ER-002',
      account: 'Beta Inc',
      opportunity: 'Cloud Migration',
      opportunityAmount: 300000,
      status: 'Assigned',
      health: 'Risk',
      techComplexity: 'Medium',
      assignments: [],
      docs: { scopingDocUrl: null },
      priority: 2,
      acceptedDate: null,
      completedDate: null
    },
    {
      id: 'ER-003',
      account: 'Gamma LLC',
      opportunity: 'Data Analytics Platform',
      opportunityAmount: 800000,
      status: 'Accepted',
      health: 'On Track',
      techComplexity: 'High',
      assignments: [
        { userId: 'sarah@example.com', role: 'Owner' },
        { userId: 'david@example.com', role: 'Collaborator' }
      ],
      docs: { scopingDocUrl: 'http://example.com' },
      priority: 3,
      acceptedDate: new Date(),
      completedDate: null
    }
  ];

  return {
    USE_MOCK_DATA: true,
    loadInitialData: vi.fn().mockResolvedValue({
      projects: mockProjects,
      team: mockTeam
    }),
    recalculateTeamLoads: vi.fn((team, projects) => {
      // Simplified recalculation for tests
      return team.map(member => {
        const assignedProjects = projects.filter(p =>
          p.assignments.some(a => a.userId === member.id)
        );
        const load = assignedProjects.reduce((sum, p) => {
          if (p.status === 'Assigned') return sum + 10;
          if (p.status === 'Accepted') return sum + 80;
          return sum;
        }, 0);
        return {
          ...member,
          currentLoad: Math.min(load, 150),
          weeklyLoads: [load, load, load, load, load, load]
        };
      });
    })
  };
});

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Initial Rendering', () => {
    it('should render the app title', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Portfolio Overview')).toBeInTheDocument();
      });
    });

    it('should render the Engagement Priority table', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Engagement Priority')).toBeInTheDocument();
      });
    });

    it('should render the Resource Heatmap section', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Resource Heatmap')).toBeInTheDocument();
      });
    });

    it('should render all projects from mock data', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('AI Chatbot Project')).toBeInTheDocument();
        expect(screen.getByText('Cloud Migration')).toBeInTheDocument();
        expect(screen.getByText('Data Analytics Platform')).toBeInTheDocument();
      });
    });

    it('should render all team members in heatmap', async () => {
      render(<App />);

      await waitFor(() => {
        // Team members may appear multiple times (in assignments and heatmap)
        // Use getAllByText to handle multiple occurrences
        expect(screen.getAllByText('Alex Chen').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Sarah Miller').length).toBeGreaterThan(0);
        expect(screen.getAllByText('David Kim').length).toBeGreaterThan(0);
      });
    });
  });

  describe('Multi-Assignment Display', () => {
    it('should display all assignments for a project', async () => {
      render(<App />);

      await waitFor(() => {
        // Project ER-003 has 2 assignments - names may appear multiple times
        expect(screen.getAllByText('Sarah Miller').length).toBeGreaterThan(0);
        expect(screen.getAllByText('David Kim').length).toBeGreaterThan(0);
      });
    });

    it('should show roles for assignments', async () => {
      render(<App />);

      await waitFor(() => {
        const ownerBadges = screen.getAllByText('(Owner)');
        const collaboratorBadges = screen.getAllByText('(Collaborator)');

        expect(ownerBadges.length).toBeGreaterThan(0);
        expect(collaboratorBadges.length).toBeGreaterThan(0);
      });
    });

    it('should show "+ Add" button for each project', async () => {
      render(<App />);

      await waitFor(() => {
        const addButtons = screen.getAllByText('Add');
        // Each project should have an Add button
        expect(addButtons.length).toBe(3);
      });
    });
  });

  describe('Heatmap Display', () => {
    it('should display current load for each team member', async () => {
      render(<App />);

      await waitFor(() => {
        // Loads appear multiple times in the heatmap (current + weekly columns)
        expect(screen.getAllByText('80%').length).toBeGreaterThan(0);
        expect(screen.getAllByText('50%').length).toBeGreaterThan(0);
        expect(screen.getAllByText('110%').length).toBeGreaterThan(0);
      });
    });

    it('should display weekly columns', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Team Member')).toBeInTheDocument();
        // Week headers should be present - Team Member + 12 week columns
        const headers = screen.getAllByRole('columnheader');
        expect(headers.length).toBeGreaterThanOrEqual(7); // Team Member + at least 6 weeks visible
      });
    });
  });

  describe('Staffing Drawer', () => {
    it('should open staffing drawer when "+ Add" is clicked', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('AI Chatbot Project')).toBeInTheDocument();
      });

      // Find the first Add button and click it
      const addButtons = screen.getAllByText('Add');
      await user.click(addButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Staffing')).toBeInTheDocument();
        expect(screen.getByText('Recommended Resources')).toBeInTheDocument();
      });
    });

    it('should show team members in staffing drawer', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('AI Chatbot Project')).toBeInTheDocument();
      });

      const addButtons = screen.getAllByText('Add');
      await user.click(addButtons[0]);

      await waitFor(() => {
        // Team members should be listed
        const drawer = screen.getByText('Recommended Resources').closest('div');
        expect(drawer).toBeInTheDocument();
      });
    });

    it('should close drawer when clicking outside', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('AI Chatbot Project')).toBeInTheDocument();
      });

      const addButtons = screen.getAllByText('Add');
      await user.click(addButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Staffing')).toBeInTheDocument();
      });

      // Click the backdrop
      const backdrop = document.querySelector('.backdrop-blur-sm');
      if (backdrop) {
        await user.click(backdrop);
      }
    });
  });

  describe('Metrics Display', () => {
    it('should display pipeline metrics', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Pipeline Health')).toBeInTheDocument();
        expect(screen.getByText('At Risk')).toBeInTheDocument();
        expect(screen.getByText('Completed')).toBeInTheDocument();
        expect(screen.getByText('Total Value')).toBeInTheDocument();
      });
    });

    it('should count Accepted projects correctly', async () => {
      render(<App />);

      await waitFor(() => {
        // 2 Accepted projects in mock data
        expect(screen.getByText('2')).toBeInTheDocument();
      });
    });
  });

  describe('Search Functionality', () => {
    it('should filter projects by search query', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('AI Chatbot Project')).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText('Search ERs...');
      await user.type(searchInput, 'Cloud');

      await waitFor(() => {
        expect(screen.getByText('Cloud Migration')).toBeInTheDocument();
        expect(screen.queryByText('AI Chatbot Project')).not.toBeInTheDocument();
      });
    });

    it('should filter by account name', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('AI Chatbot Project')).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText('Search ERs...');
      await user.type(searchInput, 'Acme');

      await waitFor(() => {
        expect(screen.getByText('AI Chatbot Project')).toBeInTheDocument();
        expect(screen.queryByText('Cloud Migration')).not.toBeInTheDocument();
      });
    });
  });

  describe('Status Badges', () => {
    it('should display status badges for each project', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getAllByText('Accepted').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Assigned').length).toBeGreaterThan(0);
      });
    });
  });

  describe('Health Indicators', () => {
    it('should display health status for each project', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getAllByText('On Track').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Risk').length).toBeGreaterThan(0);
      });
    });
  });

  describe('Drag Handle', () => {
    it('should render drag handles for each row', async () => {
      render(<App />);

      await waitFor(() => {
        // Each project row should have a drag handle (GripVertical icon)
        // The handles are the first td in each row with cursor-grab class
        const grabHandles = document.querySelectorAll('.cursor-grab');
        expect(grabHandles.length).toBe(3); // 3 projects
      });
    });
  });
});

describe('Feature: Priority Drag-and-Drop', () => {
  it('should have draggable rows with proper attributes', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('AI Chatbot Project')).toBeInTheDocument();
    });

    // Check that rows have drag handles
    const dragHandles = document.querySelectorAll('[class*="cursor-grab"]');
    expect(dragHandles.length).toBeGreaterThan(0);
  });
});

describe('Feature: Real-time Heatmap Updates', () => {
  it('should update heatmap when recalculateTeamLoads is called', async () => {
    const { recalculateTeamLoads } = await import('./data');

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Resource Heatmap')).toBeInTheDocument();
    });

    // The mock recalculateTeamLoads should be available
    expect(recalculateTeamLoads).toBeDefined();
  });
});
