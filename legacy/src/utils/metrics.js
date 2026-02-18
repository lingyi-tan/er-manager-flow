import { ERStatus, HealthStatus } from '../types';

// Helper functions for date calculations
const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const addWeeks = (date, weeks) => addDays(date, weeks * 7);

/**
 * Check if a date falls within a week range
 * @param {Date} date
 * @param {Date} weekStart
 * @param {Date} weekEnd
 * @returns {boolean}
 */
function isDateInWeek(date, weekStart, weekEnd) {
  if (!date) return false;
  return date >= weekStart && date < weekEnd;
}

/**
 * Check if a project is active during a specific week
 * A project is active if:
 * - For Assigned: always active (no date range requirement)
 * - For Accepted: week falls within acceptedDate to completedDate (or ongoing)
 * - For Completed: within 4 weeks of completedDate
 * @param {ER} project
 * @param {Date} weekStart
 * @param {Date} weekEnd
 * @returns {boolean}
 */
function isProjectActiveInWeek(project, weekStart, weekEnd) {
  const status = project.status;

  if (status === ERStatus.ASSIGNED) {
    // Assigned projects contribute a small load continuously
    return true;
  }

  if (status === ERStatus.ACCEPTED) {
    // Active from acceptedDate until now (ongoing)
    const acceptedDate = project.acceptedDate;
    if (!acceptedDate) return true; // If no date, assume active
    return weekStart >= acceptedDate;
  }

  if (status === ERStatus.COMPLETED) {
    // Active for 4 weeks after completion
    const completedDate = project.completedDate;
    if (!completedDate) return false;
    const trailEnd = addWeeks(completedDate, 4);
    return weekStart >= completedDate && weekStart < trailEnd;
  }

  return false;
}

/**
 * Get capacity load percentage based on ER status
 * - Assigned: 10%
 * - Accepted: 80%
 * - Completed: 10% (for 4 weeks after completion)
 * @param {string} status
 * @returns {number}
 */
function getStageLoad(status) {
  switch (status) {
    case ERStatus.ASSIGNED:
      return 10;
    case ERStatus.ACCEPTED:
      return 80;
    case ERStatus.COMPLETED:
      return 10;
    default:
      return 0;
  }
}

/**
 * Calculate load for a team member for a specific week
 * @param {TeamMember} member
 * @param {ER[]} projects
 * @param {Date} weekStart - Monday of the week
 * @returns {number} Load percentage (0-150)
 */
export function calculateMemberWeeklyLoad(member, projects, weekStart) {
  let totalLoad = 0;
  const weekEnd = addDays(weekStart, 7);

  projects.forEach(project => {
    const assignment = project.assignments.find(a => a.userId === member.id);
    if (!assignment) return;

    // Check if project is active during this week
    if (!isProjectActiveInWeek(project, weekStart, weekEnd)) return;

    // Apply stage-based load
    totalLoad += getStageLoad(project.status);
  });

  return Math.min(totalLoad, 150); // Cap at 150%
}

/**
 * Calculate productivity metrics from projects
 * @param {ER[]} projects
 * @returns {{total: number, assigned: number, inFlight: number, completed: number, totalValue: number, atRisk: number}}
 */
export function calculateMetrics(projects) {
  const total = projects.length;
  const assigned = projects.filter(p => p.status === ERStatus.ASSIGNED).length;
  const accepted = projects.filter(p => p.status === ERStatus.ACCEPTED).length;
  
  // Calculate current quarter
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentQuarter = Math.floor(now.getMonth() / 3);

  const completed = projects.filter(p => {
    if (p.status !== ERStatus.COMPLETED || !p.endDate) return false;
    const projectEndDate = new Date(p.endDate);
    const projectYear = projectEndDate.getFullYear();
    const projectQuarter = Math.floor(projectEndDate.getMonth() / 3);
    
    return projectYear === currentYear && projectQuarter === currentQuarter;
  }).length;

  const totalValue = projects.reduce((acc, curr) => acc + curr.opportunityAmount, 0);
  const atRisk = projects.filter(p => p.health === HealthStatus.RISK || p.health === HealthStatus.CRITICAL).length;

  return { total, assigned, accepted, completed, totalValue, atRisk };
}

/**
 * Check if project is a Zombie (Accepted + Critical)
 * @param {ER} project
 * @returns {boolean}
 */
export function isZombieProject(project) {
  return project.status === ERStatus.ACCEPTED && project.health === HealthStatus.CRITICAL;
}

/**
 * Check if project has process violation (Accepted but missing scoping doc)
 * @param {ER} project
 * @returns {boolean}
 */
export function hasProcessViolation(project) {
  return project.status === ERStatus.ACCEPTED && !project.docs.scopingDocUrl;
}

/**
 * Check if project is stalled (past end date but not completed)
 * @param {ER} project
 * @param {Date} today
 * @returns {boolean}
 */
export function isStalledProject(project, today = new Date()) {
  return project.status !== ERStatus.COMPLETED &&
         project.endDate !== null &&
         project.endDate < today;
}

/**
 * Get all risk flags for a project
 * @param {ER} project
 * @returns {{label: string, type: 'zombie'|'violation'|'stalled'}[]}
 */
export function getRiskFlags(project) {
  const flags = [];
  const today = new Date();

  if (isZombieProject(project)) {
    flags.push({ label: 'Zombie', type: 'zombie' });
  }

  if (hasProcessViolation(project)) {
    flags.push({ label: 'No Scope', type: 'violation' });
  }

  if (isStalledProject(project, today)) {
    flags.push({ label: 'Stalled', type: 'stalled' });
  }

  return flags;
}

/**
 * Calculate team member's current load percentage
 * @param {TeamMember} member
 * @param {ER[]} projects
 * @returns {number} Load percentage (0-100+)
 */
export function calculateMemberLoad(member, projects) {
  // Sum up all assignments for this member
  let totalLoad = 0;

  projects.forEach(project => {
    const assignment = project.assignments.find(a => a.userId === member.id);
    if (assignment && project.status !== ERStatus.COMPLETED) {
      // Simplified: each active assignment adds load based on complexity
      const loadFactor = {
        'Low': 20,
        'Medium': 40,
        'High': 60
      }[project.techComplexity] || 30;

      totalLoad += loadFactor;
    }
  });

  return Math.min(totalLoad, 150); // Cap at 150%
}

/**
 * Get capacity color as gradient based on load percentage
 * Uses HSL color space for smooth gradient from green (120) to yellow (60) to red (0)
 * @param {number} load - Load percentage (0-150)
 * @returns {{backgroundColor: string, color: string}}
 */
export function getCapacityColor(load) {
  // Clamp load between 0 and 150
  const clampedLoad = Math.max(0, Math.min(load, 150));

  // Map load to hue: 0% = 120 (green), 100% = 60 (yellow), 150% = 0 (red)
  let hue;
  if (clampedLoad <= 100) {
    // 0-100%: green (120) to yellow (60)
    hue = 120 - (clampedLoad / 100) * 60;
  } else {
    // 100-150%: yellow (60) to red (0)
    hue = 60 - ((clampedLoad - 100) / 50) * 60;
  }

  // Background is lighter, text is darker version of same hue
  const backgroundColor = `hsl(${hue}, 85%, 90%)`;
  const color = `hsl(${hue}, 70%, 30%)`;

  return { backgroundColor, color };
}

/**
 * Format currency for display
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`;
  } else if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(0)}k`;
  } else {
    return `$${amount.toFixed(0)}`;
  }
}

/**
 * Format date for display
 * @param {Date|null} date
 * @returns {string}
 */
export function formatDate(date) {
  if (!date) return '-';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Get week start date (Monday) for a given date
 * @param {Date} date
 * @returns {Date}
 */
export function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  return new Date(d.setDate(diff));
}

/**
 * Get array of week start dates for heatmap
 * @param {Date} currentWeek
 * @param {number} weekCount
 * @returns {Date[]}
 */
export function getWeekRange(currentWeek, weekCount = 6) {
  const weeks = [];
  for (let i = 0; i < weekCount; i++) {
    const weekDate = new Date(currentWeek);
    weekDate.setDate(weekDate.getDate() + (i * 7));
    weeks.push(weekDate);
  }
  return weeks;
}

/**
 * Calculate attributed value for a team member
 * @param {TeamMember} member
 * @param {ER[]} projects
 * @returns {number}
 */
export function calculateAttributedValue(member, projects) {
  let total = 0;

  projects.forEach(project => {
    const assignment = project.assignments.find(a => a.userId === member.id);
    if (assignment) {
      // Divide value by number of assignments for this project
      const collaboratorCount = project.assignments.length || 1;
      total += project.opportunityAmount / collaboratorCount;
    }
  });

  return total;
}
