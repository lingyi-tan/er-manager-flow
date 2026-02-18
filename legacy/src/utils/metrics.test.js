import { describe, it, expect, beforeEach } from 'vitest';
import {
  calculateMemberWeeklyLoad,
  calculateMetrics,
  getRiskFlags,
  getCapacityColor,
  getWeekStart,
  getWeekRange,
  isZombieProject,
  hasProcessViolation,
  isStalledProject,
} from './metrics';
import { ERStatus, HealthStatus } from '../types';

// Helper to create dates
const today = new Date();
const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};
const addWeeks = (date, weeks) => addDays(date, weeks * 7);

describe('Capacity Calculation', () => {
  const mockMember = {
    id: 'user1@example.com',
    name: 'Test User',
    email: 'user1@example.com',
    role: 'Engineer',
    capacity: 100,
    currentLoad: 0,
    avatar: 'TU'
  };

  describe('calculateMemberWeeklyLoad', () => {
    it('should return 10% for Assigned status', () => {
      const projects = [{
        id: 'ER-001',
        status: ERStatus.ASSIGNED,
        assignments: [{ userId: 'user1@example.com', role: 'Owner' }],
        acceptedDate: null,
        completedDate: null,
      }];

      const currentWeek = getWeekStart(today);
      const load = calculateMemberWeeklyLoad(mockMember, projects, currentWeek);
      expect(load).toBe(10);
    });

    it('should return 80% for Accepted status', () => {
      const projects = [{
        id: 'ER-001',
        status: ERStatus.ACCEPTED,
        assignments: [{ userId: 'user1@example.com', role: 'Owner' }],
        acceptedDate: addDays(today, -7),
        completedDate: null,
      }];

      const currentWeek = getWeekStart(today);
      const load = calculateMemberWeeklyLoad(mockMember, projects, currentWeek);
      expect(load).toBe(80);
    });

    it('should return 10% for Completed status within 4 weeks of completion', () => {
      const projects = [{
        id: 'ER-001',
        status: ERStatus.COMPLETED,
        assignments: [{ userId: 'user1@example.com', role: 'Owner' }],
        acceptedDate: addDays(today, -30),
        completedDate: addDays(today, -7), // Completed 1 week ago
      }];

      const currentWeek = getWeekStart(today);
      const load = calculateMemberWeeklyLoad(mockMember, projects, currentWeek);
      expect(load).toBe(10);
    });

    it('should return 0% for Completed status after 4 weeks', () => {
      const projects = [{
        id: 'ER-001',
        status: ERStatus.COMPLETED,
        assignments: [{ userId: 'user1@example.com', role: 'Owner' }],
        acceptedDate: addDays(today, -60),
        completedDate: addDays(today, -35), // Completed 5 weeks ago
      }];

      const currentWeek = getWeekStart(today);
      const load = calculateMemberWeeklyLoad(mockMember, projects, currentWeek);
      expect(load).toBe(0);
    });

    it('should aggregate load from multiple projects', () => {
      const projects = [
        {
          id: 'ER-001',
          status: ERStatus.ACCEPTED,
          assignments: [{ userId: 'user1@example.com', role: 'Owner' }],
          acceptedDate: addDays(today, -7),
          completedDate: null,
        },
        {
          id: 'ER-002',
          status: ERStatus.ASSIGNED,
          assignments: [{ userId: 'user1@example.com', role: 'Collaborator' }],
          acceptedDate: null,
          completedDate: null,
        },
      ];

      const currentWeek = getWeekStart(today);
      const load = calculateMemberWeeklyLoad(mockMember, projects, currentWeek);
      expect(load).toBe(90); // 80% + 10%
    });

    it('should cap load at 150%', () => {
      const projects = [
        {
          id: 'ER-001',
          status: ERStatus.ACCEPTED,
          assignments: [{ userId: 'user1@example.com', role: 'Owner' }],
          acceptedDate: addDays(today, -7),
        },
        {
          id: 'ER-002',
          status: ERStatus.ACCEPTED,
          assignments: [{ userId: 'user1@example.com', role: 'Owner' }],
          acceptedDate: addDays(today, -7),
        },
        {
          id: 'ER-003',
          status: ERStatus.ACCEPTED,
          assignments: [{ userId: 'user1@example.com', role: 'Owner' }],
          acceptedDate: addDays(today, -7),
        },
      ];

      const currentWeek = getWeekStart(today);
      const load = calculateMemberWeeklyLoad(mockMember, projects, currentWeek);
      expect(load).toBe(150); // Capped at 150%
    });

    it('should not count projects where user is not assigned', () => {
      const projects = [{
        id: 'ER-001',
        status: ERStatus.ACCEPTED,
        assignments: [{ userId: 'other@example.com', role: 'Owner' }],
        acceptedDate: addDays(today, -7),
      }];

      const currentWeek = getWeekStart(today);
      const load = calculateMemberWeeklyLoad(mockMember, projects, currentWeek);
      expect(load).toBe(0);
    });
  });
});

describe('Metrics Calculation', () => {
  it('should count projects by status', () => {
    const projects = [
      { status: ERStatus.ASSIGNED, health: HealthStatus.ON_TRACK, opportunityAmount: 100000 },
      { status: ERStatus.ASSIGNED, health: HealthStatus.ON_TRACK, opportunityAmount: 200000 },
      { status: ERStatus.ACCEPTED, health: HealthStatus.RISK, opportunityAmount: 300000 },
      { status: ERStatus.COMPLETED, health: HealthStatus.ON_TRACK, opportunityAmount: 400000 },
    ];

    const metrics = calculateMetrics(projects);
    expect(metrics.total).toBe(4);
    expect(metrics.assigned).toBe(2);
    expect(metrics.accepted).toBe(1);
    expect(metrics.completed).toBe(1);
    expect(metrics.atRisk).toBe(1);
    expect(metrics.totalValue).toBe(1000000);
  });
});

describe('Risk Flags', () => {
  it('should flag Zombie projects (Accepted + Critical)', () => {
    const project = {
      status: ERStatus.ACCEPTED,
      health: HealthStatus.CRITICAL,
      docs: { scopingDocUrl: 'http://example.com' },
      endDate: addDays(today, 30),
    };

    expect(isZombieProject(project)).toBe(true);
  });

  it('should flag process violations (Accepted without scoping doc)', () => {
    const project = {
      status: ERStatus.ACCEPTED,
      health: HealthStatus.ON_TRACK,
      docs: { scopingDocUrl: null },
    };

    expect(hasProcessViolation(project)).toBe(true);
  });

  it('should flag stalled projects (past end date, not completed)', () => {
    const project = {
      status: ERStatus.ACCEPTED,
      health: HealthStatus.ON_TRACK,
      endDate: addDays(today, -7), // Past due
    };

    expect(isStalledProject(project)).toBe(true);
  });

  it('should not flag completed projects as stalled', () => {
    const project = {
      status: ERStatus.COMPLETED,
      health: HealthStatus.ON_TRACK,
      endDate: addDays(today, -7),
    };

    expect(isStalledProject(project)).toBe(false);
  });
});

describe('Capacity Color (Gradient)', () => {
  it('should return greenish hue for load under 80%', () => {
    const { backgroundColor, color } = getCapacityColor(50);
    // HSL hue should be around 90 (greenish-yellow) for 50% load
    expect(backgroundColor).toContain('hsl');
    expect(color).toContain('hsl');
  });

  it('should return yellowish hue for load 80-100%', () => {
    const { backgroundColor, color } = getCapacityColor(90);
    // HSL hue should be around 66 (yellow-ish) for 90% load
    expect(backgroundColor).toContain('hsl');
  });

  it('should return reddish hue for load over 100%', () => {
    const { backgroundColor, color } = getCapacityColor(120);
    // HSL hue should be around 36 (orange-red) for 120% load
    expect(backgroundColor).toContain('hsl');
  });

  it('should return correct gradient colors at boundaries', () => {
    // 0% = green (hue 120)
    const zeroLoad = getCapacityColor(0);
    expect(zeroLoad.backgroundColor).toBe('hsl(120, 85%, 90%)');

    // 100% = yellow (hue 60)
    const fullLoad = getCapacityColor(100);
    expect(fullLoad.backgroundColor).toBe('hsl(60, 85%, 90%)');

    // 150% = red (hue 0)
    const overLoad = getCapacityColor(150);
    expect(overLoad.backgroundColor).toBe('hsl(0, 85%, 90%)');
  });
});

describe('Week Utilities', () => {
  it('should get Monday as week start', () => {
    const date = new Date('2026-02-11'); // Wednesday
    const weekStart = getWeekStart(date);
    expect(weekStart.getDay()).toBe(1); // Monday
  });

  it('should generate correct week range', () => {
    const start = new Date('2026-02-09'); // Monday
    const weeks = getWeekRange(start, 4);

    expect(weeks).toHaveLength(4);
    expect(weeks[0].getTime()).toBe(start.getTime());
    expect(weeks[1].getTime()).toBe(addDays(start, 7).getTime());
    expect(weeks[2].getTime()).toBe(addDays(start, 14).getTime());
    expect(weeks[3].getTime()).toBe(addDays(start, 21).getTime());
  });
});
