/**
 * ER Command Center - Metrics Service
 * Business logic and calculations
 */

// Status constants
var ERStatus = {
  ASSIGNED: 'Assigned',
  ACCEPTED: 'Accepted',
  IN_FLIGHT: 'In Flight',
  COMPLETED: 'Completed'
};

// Health constants
var HealthStatus = {
  ON_TRACK: 'On Track',
  RISK: 'Risk',
  CRITICAL: 'Critical'
};

/**
 * Calculate dashboard metrics from projects
 * @param {Array<Object>} projects - Array of project objects
 * @returns {Object} Metrics object
 */
function calculateMetrics(projects) {
  if (!projects || !Array.isArray(projects)) {
    return { total: 0, assigned: 0, accepted: 0, inFlight: 0, completed: 0, totalValue: 0, atRisk: 0 };
  }

  const total = projects.length;
  const assigned = projects.filter(p => p.status === ERStatus.ASSIGNED).length;
  const accepted = projects.filter(p => p.status === ERStatus.ACCEPTED).length;
  const inFlight = projects.filter(p => p.status === ERStatus.IN_FLIGHT).length;
  const completed = projects.filter(p => p.status === ERStatus.COMPLETED).length;
  const totalValue = projects.reduce((acc, curr) => acc + (curr.opportunityAmount || 0), 0);
  const atRisk = projects.filter(p =>
    p.health === HealthStatus.RISK || p.health === HealthStatus.CRITICAL
  ).length;

  return { total, assigned, accepted, inFlight, completed, totalValue, atRisk };
}

/**
 * Calculate team member's current load percentage
 * @param {string} email - Team member email
 * @param {Array<Object>} projects - Array of project objects
 * @returns {number} Load percentage (0-150)
 */
function calculateMemberLoad(email, projects) {
  if (!email || !projects) return 0;

  let totalLoad = 0;

  projects.forEach(project => {
    if (project.status === ERStatus.COMPLETED) return;

    const assignment = project.assignments && project.assignments.find(a => a.userId === email);
    if (assignment) {
      // Load based on complexity
      const loadFactor = {
        'Low': 20,
        'Medium': 40,
        'High': 60
      }[project.techComplexity] || 30;

      totalLoad += loadFactor;
    }
  });

  return Math.min(totalLoad, 150);
}

/**
 * Calculate member's availability during a specific date range
 * @param {string} email - Team member email
 * @param {Date|string} startDate - Period start date
 * @param {Date|string} endDate - Period end date
 * @param {Array<Object>} projects - Array of project objects
 * @returns {number} Average load percentage during period
 */
function calculatePeriodAvailability(email, startDate, endDate, projects) {
  if (!email || !startDate || !endDate || !projects) return 0;

  const periodStart = new Date(startDate);
  const periodEnd = new Date(endDate);

  if (isNaN(periodStart.getTime()) || isNaN(periodEnd.getTime())) return 0;

  const periodDays = Math.max(1, (periodEnd - periodStart) / (1000 * 60 * 60 * 24));
  let totalWeightedLoad = 0;

  projects.forEach(project => {
    if (project.status === ERStatus.COMPLETED) return;

    const assignment = project.assignments && project.assignments.find(a => a.userId === email);
    if (!assignment) return;

    // Get project dates
    const projStart = project.startDate ? new Date(project.startDate) : null;
    const projEnd = project.endDate ? new Date(project.endDate) : null;

    if (!projStart || !projEnd) {
      // If no dates, assume full overlap
      const loadFactor = getLoadFactor(project.techComplexity);
      totalWeightedLoad += loadFactor;
      return;
    }

    // Calculate overlap
    const overlapStart = new Date(Math.max(periodStart.getTime(), projStart.getTime()));
    const overlapEnd = new Date(Math.min(periodEnd.getTime(), projEnd.getTime()));

    if (overlapEnd > overlapStart) {
      const overlapDays = (overlapEnd - overlapStart) / (1000 * 60 * 60 * 24);
      const overlapRatio = overlapDays / periodDays;
      const loadFactor = getLoadFactor(project.techComplexity);
      totalWeightedLoad += loadFactor * overlapRatio;
    }
  });

  return Math.min(Math.round(totalWeightedLoad), 150);
}

/**
 * Rank team members by availability during a date range
 * @param {Date|string} startDate - Period start date
 * @param {Date|string} endDate - Period end date
 * @param {Array<Object>} projects - Array of project objects
 * @param {Array<Object>} team - Array of team member objects
 * @returns {Array<Object>} Team members sorted by availability (lowest load first)
 */
function rankMembersByAvailability(startDate, endDate, projects, team) {
  if (!team || !Array.isArray(team)) return [];

  const rankedTeam = team.map(member => {
    const periodLoad = calculatePeriodAvailability(member.email, startDate, endDate, projects);
    return {
      ...member,
      periodLoad: periodLoad,
      available: 100 - periodLoad
    };
  });

  // Sort by period load (ascending - lowest load first = most available)
  rankedTeam.sort((a, b) => a.periodLoad - b.periodLoad);

  return rankedTeam;
}

/**
 * Get load factor based on complexity
 */
function getLoadFactor(complexity) {
  return {
    'Low': 20,
    'Medium': 40,
    'High': 60
  }[complexity] || 30;
}

/**
 * Get risk flags for a project
 * @param {Object} project - Project object
 * @returns {Array<Object>} Array of risk flag objects
 */
function getRiskFlags(project) {
  const flags = [];
  const today = new Date();

  // Zombie: In Flight + Critical health
  if (project.status === ERStatus.IN_FLIGHT && project.health === HealthStatus.CRITICAL) {
    flags.push({ label: 'Zombie', type: 'zombie' });
  }

  // Process violation: In Flight but no scoping doc
  if (project.status === ERStatus.IN_FLIGHT && !project.docs?.scopingDocUrl && !project.scopingDocUrl) {
    flags.push({ label: 'No Scope', type: 'violation' });
  }

  // Stalled: Past end date but not completed
  if (project.status !== ERStatus.COMPLETED && project.endDate) {
    const endDate = new Date(project.endDate);
    if (endDate < today) {
      flags.push({ label: 'Stalled', type: 'stalled' });
    }
  }

  return flags;
}

/**
 * Get color coding for capacity/load
 * @param {number} load - Load percentage
 * @returns {Object} Color classes
 */
function getCapacityColor(load) {
  if (load > 100) {
    return { bg: 'bg-danger-subtle', text: 'text-danger', bootstrap: 'danger' };
  } else if (load >= 80) {
    return { bg: 'bg-warning-subtle', text: 'text-warning', bootstrap: 'warning' };
  } else {
    return { bg: 'bg-success-subtle', text: 'text-success', bootstrap: 'success' };
  }
}

/**
 * Format currency for display
 * @param {number} amount
 * @returns {string}
 */
function formatCurrency(amount) {
  if (!amount || isNaN(amount)) return '$0';
  if (amount >= 1000000) {
    return '$' + (amount / 1000000).toFixed(1) + 'M';
  } else if (amount >= 1000) {
    return '$' + (amount / 1000).toFixed(0) + 'k';
  } else {
    return '$' + amount.toFixed(0);
  }
}

/**
 * Format date for display
 * @param {Date|string|null} date
 * @returns {string}
 */
function formatDate(date) {
  if (!date) return '-';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
}

/**
 * Get week start date (Monday)
 * @param {Date} date
 * @returns {Date}
 */
function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

/**
 * Get array of week start dates
 * @param {Date} currentWeek
 * @param {number} weekCount
 * @returns {Array<Date>}
 */
function getWeekRange(currentWeek, weekCount) {
  weekCount = weekCount || 6;
  const weeks = [];
  for (let i = 0; i < weekCount; i++) {
    const weekDate = new Date(currentWeek);
    weekDate.setDate(weekDate.getDate() + (i * 7));
    weeks.push(weekDate);
  }
  return weeks;
}

/**
 * Get all data needed for the dashboard
 * Called from client-side JavaScript
 * @returns {Object} Dashboard data
 */
function getDashboardData() {
  const projects = getProjects();
  const team = getTeamMembers();
  const metrics = calculateMetrics(projects);

  // Add risk flags to each project
  const projectsWithFlags = projects.map(p => ({
    ...p,
    riskFlags: getRiskFlags(p)
  }));

  // Get week range for heatmap
  const currentWeek = getWeekStart(new Date());
  const weeks = getWeekRange(currentWeek, 6);
  const weekStrings = weeks.map(w => w.toISOString());

  return {
    projects: projectsWithFlags,
    team: team,
    metrics: metrics,
    weeks: weekStrings
  };
}

/**
 * Get ranked team for staffing drawer
 * @param {string} erId - The ER ID to get staffing recommendations for
 * @returns {Object} Staffing data
 */
function getStaffingData(erId) {
  const projects = getProjects();
  const team = getTeamMembers();

  // Find the project
  const project = projects.find(p => p.id === erId);
  if (!project) {
    throw new Error('Project not found: ' + erId);
  }

  // Get date range for availability calculation
  const startDate = project.startDate || new Date().toISOString();
  const endDate = project.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  // Rank team by availability
  const rankedTeam = rankMembersByAvailability(startDate, endDate, projects, team);

  return {
    project: project,
    team: rankedTeam,
    startDate: startDate,
    endDate: endDate
  };
}
