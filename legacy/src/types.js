/**
 * Data Schema for ER Command Center
 * Based on PRD Module 4: Data Strategy
 */

/**
 * @typedef {Object} TeamMember
 * @property {string} id - Unique identifier
 * @property {string} name - Full name
 * @property {string} email - Email address
 * @property {string} alias - Short alias (e.g. jdoe)
 * @property {string[]} managerChain - Ordered list of managers (direct manager is index 0)
 * @property {boolean} isManager - Whether this user manages anyone
 * @property {string[]} directReports - List of aliases of reporting members
 * @property {string} role - Job role/title
 * @property {number} capacity - Weekly capacity (default 100%)
 * @property {number} currentLoad - Current workload percentage
 * @property {string} avatar - Initials for avatar
 */

/**
 * @typedef {Object} ERDocuments
 * @property {string|null} scopingDocUrl - Link to scoping document
 * @property {string|null} repoUrl - Link to code repository
 * @property {string|null} handoverDocUrl - Link to handover document
 */

/**
 * @typedef {Object} HealthLogEntry
 * @property {Date} timestamp - When the update was made
 * @property {'On Track'|'Risk'|'Critical'} health - Health status
 * @property {string|null} reason - Risk category or reason
 * @property {string|null} comment - Additional comments
 * @property {string} updatedBy - Who made the update
 */

/**
 * @typedef {Object} CapacityEntry
 * @property {string} weekStart - ISO date of week start (Monday)
 * @property {number} daysAllocated - Days spent (0.5 to 5)
 * @property {number} percentage - Percentage of week (0-100)
 */

/**
 * @typedef {Object} ERAssignment
 * @property {string} userId - Team member ID
 * @property {string} role - Role on this ER (Owner, Collaborator)
 * @property {CapacityEntry[]} weeklyCapacity - Weekly capacity allocation
 */

/**
 * @typedef {Object} AIArchitectOutput
 * @property {string|null} recommendation - Architecture recommendation
 * @property {string[]} gaps - List of identified gaps
 * @property {string[]} actionPlan - Suggested next steps
 * @property {Date|null} lastUpdated - When analysis was run
 */

/**
 * Core ER Data (from CSV - Read Only)
 * @typedef {Object} ERCoreData
 * @property {string} id - ER ID (e.g., "ER-400865")
 * @property {Date|null} createdDate - ER created date
 * @property {Date|null} modifiedDate - ER modified date
 * @property {string} account - Customer/Account name
 * @property {string} opportunity - Opportunity title
 * @property {string} opportunityStage - Sales stage
 * @property {Date|null} opportunityCloseDate - Expected close date
 * @property {number} opportunityAmount - Deal value in USD
 * @property {string} workload - Workload description
 */

/**
 * ER Enrichment Data (from App DB - Read/Write)
 * @typedef {Object} EREnrichmentData
 * @property {'Assigned'|'Accepted'|'Completed'} status - Current stage
 * @property {'On Track'|'Risk'|'Critical'} health - Health indicator
 * @property {string|null} riskCategory - Risk type (Legal, Technical, Client, Resource)
 * @property {Date|null} startDate - Actual start date
 * @property {Date|null} endDate - Actual end date
 * @property {Date|null} acceptedDate - When ER was moved to Accepted stage
 * @property {Date|null} completedDate - When ER was moved to Completed stage (for 4-week trail calculation)
 * @property {'Low'|'Medium'|'High'} techComplexity - Technical complexity
 * @property {string|null} sponsor - Executive sponsor
 * @property {ERAssignment[]} assignments - Team member assignments
 * @property {ERDocuments} docs - Document links
 * @property {HealthLogEntry[]} healthLog - History of health updates
 * @property {AIArchitectOutput|null} aiArchitect - AI Architect analysis
 * @property {number} priority - Display priority (for drag-and-drop)
 * @property {string|null} description - Use case description
 * @property {string|null} technicalDescription - Technical details
 * @property {boolean} cxoEngagement - C-suite involvement
 * @property {string|null} googleSponsor - Google senior support (Susara, Arni, etc.)
 * @property {string|null} pathToProduction - PSO/Partner involvement
 * @property {string|null} engagementLevel - Consulting vs hands-on
 * @property {boolean} legalBlockers - Legal blockers present
 */

/**
 * Complete ER Record (Merged)
 * @typedef {ERCoreData & EREnrichmentData} ER
 */

/**
 * Application State
 * @typedef {Object} AppState
 * @property {ER[]} projects - All ER projects
 * @property {TeamMember[]} team - All team members
 * @property {Date} currentWeekStart - Current week Monday date
 */

export const HealthStatus = {
  ON_TRACK: 'On Track',
  RISK: 'Risk',
  CRITICAL: 'Critical'
};

export const ERStatus = {
  ASSIGNED: 'Assigned',
  ACCEPTED: 'Accepted',
  COMPLETED: 'Completed'
};

export const TechComplexity = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High'
};

export const RiskCategory = {
  LEGAL: 'Legal',
  TECHNICAL: 'Technical',
  CLIENT: 'Client',
  RESOURCE: 'Resource'
};
