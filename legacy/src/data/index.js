/**
 * Data Provider for ER Command Center
 *
 * Fetches processed data from the Python FastAPI Backend.
 */

import { calculateMemberWeeklyLoad, getWeekStart, getWeekRange } from '../utils/metrics';

const API_BASE_URL = 'http://localhost:8000/api';

/**
 * Load initial data based from backend
 * @returns {Promise<{projects: ER[], team: TeamMember[]}>}
 */
export async function loadInitialData(userAlias) {
  return loadFromBackend(userAlias);
}

/**
 * Load data from Python Backend API
 */
export async function loadFromBackend(userAlias) {
  try {
    const url = userAlias ? `${API_BASE_URL}/projects?user_alias=${userAlias}` : `${API_BASE_URL}/projects`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Backend Error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }
    
    const projects = data.projects || [];
    const teamMembers = data.team || [];
    
    // Fix string dates to actual Date objects for the UI
    for (const p of projects) {
        if (p.startDate) p.startDate = new Date(p.startDate);
        if (p.endDate) p.endDate = new Date(p.endDate);
    }
    
    const currentWeek = getWeekStart(new Date());
    const weeks = getWeekRange(currentWeek, 12);

    // Calculate loads for each team member
    const teamWithLoads = teamMembers.map(member => ({
      ...member,
      currentLoad: calculateMemberWeeklyLoad(member, projects, currentWeek),
      weeklyLoads: weeks.map(weekStart =>
        calculateMemberWeeklyLoad(member, projects, weekStart)
      )
    }));

    return { projects, team: teamWithLoads };
  } catch (error) {
    console.error("Failed to load from backend", error);
    throw error;
  }
}

/**
 * Recalculate all team loads based on current projects
 */
export function recalculateTeamLoads(team, projects) {
  const currentWeek = getWeekStart(new Date());
  const weeks = getWeekRange(currentWeek, 12);

  return team.map(member => ({
    ...member,
    currentLoad: calculateMemberWeeklyLoad(member, projects, currentWeek),
    weeklyLoads: weeks.map(weekStart =>
      calculateMemberWeeklyLoad(member, projects, weekStart)
    )
  }));
}
