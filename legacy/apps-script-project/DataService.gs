/**
 * ER Command Center - Data Service
 * Handles all Google Sheets data operations
 */

/**
 * Get the spreadsheet instance
 * @returns {Spreadsheet}
 */
function getSpreadsheet() {
  return SpreadsheetApp.openById(getSpreadsheetId());
}

/**
 * Get all projects (ERs) with their assignments
 * @returns {Array<Object>} Array of project objects
 */
function getProjects() {
  const ss = getSpreadsheet();
  const ersSheet = ss.getSheetByName('ERs');
  const assignmentsSheet = ss.getSheetByName('Assignments');

  if (!ersSheet) {
    throw new Error('ERs sheet not found');
  }

  // Get ER data
  const ersData = ersSheet.getDataRange().getValues();
  if (ersData.length <= 1) {
    return []; // Only headers, no data
  }

  const ersHeaders = ersData[0];
  const ersRows = ersData.slice(1);

  // Get assignments data
  let assignmentsMap = {};
  if (assignmentsSheet) {
    const assignmentsData = assignmentsSheet.getDataRange().getValues();
    if (assignmentsData.length > 1) {
      const assignRows = assignmentsData.slice(1);
      assignRows.forEach(row => {
        const erId = row[0];
        const userEmail = row[1];
        const role = row[2];
        if (!assignmentsMap[erId]) {
          assignmentsMap[erId] = [];
        }
        assignmentsMap[erId].push({ userId: userEmail, role: role });
      });
    }
  }

  // Build project objects
  const projects = ersRows.map((row, index) => {
    const project = {};
    ersHeaders.forEach((header, colIdx) => {
      const key = headerToKey(header);
      project[key] = row[colIdx];
    });

    // Normalize field names
    project.id = project.erID || project.er_id || '';
    project.createdDate = parseSheetDate(project.createdDate || project.created_date);
    project.modifiedDate = parseSheetDate(project.modifiedDate || project.modified_date);
    project.opportunityCloseDate = parseSheetDate(project.closeDate || project.close_date);
    project.opportunityAmount = parseSheetAmount(project.amount);
    project.opportunityStage = project.opportunityStage || project.opportunity_stage || '';
    project.techComplexity = project.techComplexity || project.tech_complexity || 'Medium';
    project.scopingDocUrl = project.scopingDocURL || project.scoping_doc_url || '';
    project.repoUrl = project.repoURL || project.repo_url || '';
    project.handoverDocUrl = project.handoverDocURL || project.handover_doc_url || '';
    project.startDate = parseSheetDate(project.startDate || project.start_date);
    project.endDate = parseSheetDate(project.endDate || project.end_date);
    project.priority = project.priority || index + 1;
    project.status = project.status || 'Assigned';
    project.health = project.health || 'On Track';

    // Add assignments
    project.assignments = assignmentsMap[project.id] || [];

    // Add docs object for compatibility
    project.docs = {
      scopingDocUrl: project.scopingDocUrl,
      repoUrl: project.repoUrl,
      handoverDocUrl: project.handoverDocUrl
    };

    return project;
  });

  return projects;
}

/**
 * Get all team members with calculated loads
 * @returns {Array<Object>} Array of team member objects
 */
function getTeamMembers() {
  const ss = getSpreadsheet();
  const teamSheet = ss.getSheetByName('Team');

  if (!teamSheet) {
    return [];
  }

  const teamData = teamSheet.getDataRange().getValues();
  if (teamData.length <= 1) {
    return [];
  }

  const headers = teamData[0];
  const rows = teamData.slice(1);

  // Get projects for load calculation
  const projects = getProjects();

  const team = rows.map(row => {
    const member = {
      id: row[0], // Email
      email: row[0],
      name: row[1] || formatNameFromEmail(row[0].split('@')[0]),
      role: row[2] || 'Engineer',
      capacity: parseInt(row[3]) || 100,
      avatar: (row[1] || row[0]).substring(0, 2).toUpperCase()
    };

    // Calculate current load
    member.currentLoad = calculateMemberLoad(member.email, projects);

    return member;
  });

  return team;
}

/**
 * Update project status
 * @param {string} erId - The ER ID
 * @param {string} status - New status value
 * @returns {Object} Result object
 */
function updateProjectStatus(erId, status) {
  const validStatuses = ['Assigned', 'Accepted', 'In Flight', 'Completed'];
  if (!validStatuses.includes(status)) {
    throw new Error('Invalid status: ' + status);
  }

  const ss = getSpreadsheet();
  const ersSheet = ss.getSheetByName('ERs');
  const data = ersSheet.getDataRange().getValues();
  const headers = data[0];

  const erIdCol = findColumnIndex(headers, ['ER_ID', 'ER']);
  const statusCol = findColumnIndex(headers, ['Status']);

  if (erIdCol === -1 || statusCol === -1) {
    throw new Error('Required columns not found');
  }

  // Find the row with this ER ID
  for (let i = 1; i < data.length; i++) {
    if (data[i][erIdCol] === erId) {
      ersSheet.getRange(i + 1, statusCol + 1).setValue(status);
      return { success: true, erId: erId, status: status };
    }
  }

  throw new Error('ER not found: ' + erId);
}

/**
 * Update project health
 * @param {string} erId - The ER ID
 * @param {string} health - New health value
 * @returns {Object} Result object
 */
function updateProjectHealth(erId, health) {
  const validHealth = ['On Track', 'Risk', 'Critical'];
  if (!validHealth.includes(health)) {
    throw new Error('Invalid health value: ' + health);
  }

  const ss = getSpreadsheet();
  const ersSheet = ss.getSheetByName('ERs');
  const data = ersSheet.getDataRange().getValues();
  const headers = data[0];

  const erIdCol = findColumnIndex(headers, ['ER_ID', 'ER']);
  const healthCol = findColumnIndex(headers, ['Health']);

  if (erIdCol === -1 || healthCol === -1) {
    throw new Error('Required columns not found');
  }

  for (let i = 1; i < data.length; i++) {
    if (data[i][erIdCol] === erId) {
      ersSheet.getRange(i + 1, healthCol + 1).setValue(health);
      return { success: true, erId: erId, health: health };
    }
  }

  throw new Error('ER not found: ' + erId);
}

/**
 * Update project start and end dates
 * @param {string} erId - The ER ID
 * @param {string} startDate - New start date (ISO string or date string)
 * @param {string} endDate - New end date (ISO string or date string)
 * @returns {Object} Result object
 */
function updateProjectDates(erId, startDate, endDate) {
  // Validate dates
  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;

  if (start && end && end < start) {
    throw new Error('End date must be after start date');
  }

  const ss = getSpreadsheet();
  const ersSheet = ss.getSheetByName('ERs');
  const data = ersSheet.getDataRange().getValues();
  const headers = data[0];

  const erIdCol = findColumnIndex(headers, ['ER_ID', 'ER']);
  const startDateCol = findColumnIndex(headers, ['Start_Date', 'Start date']);
  const endDateCol = findColumnIndex(headers, ['End_Date', 'End Date']);

  if (erIdCol === -1) {
    throw new Error('ER_ID column not found');
  }

  for (let i = 1; i < data.length; i++) {
    if (data[i][erIdCol] === erId) {
      if (startDateCol !== -1 && startDate) {
        ersSheet.getRange(i + 1, startDateCol + 1).setValue(start);
      }
      if (endDateCol !== -1 && endDate) {
        ersSheet.getRange(i + 1, endDateCol + 1).setValue(end);
      }
      return {
        success: true,
        erId: erId,
        startDate: startDate,
        endDate: endDate
      };
    }
  }

  throw new Error('ER not found: ' + erId);
}

/**
 * Assign a team member to a project
 * @param {string} erId - The ER ID
 * @param {string} email - Team member email
 * @param {string} role - Role (Owner or Collaborator)
 * @returns {Object} Result object
 */
function assignMember(erId, email, role) {
  if (!erId || !email) {
    throw new Error('ER ID and email are required');
  }

  role = role || 'Collaborator';

  const ss = getSpreadsheet();
  const assignmentsSheet = ss.getSheetByName('Assignments');

  if (!assignmentsSheet) {
    throw new Error('Assignments sheet not found');
  }

  // Check if assignment already exists
  const data = assignmentsSheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === erId && data[i][1] === email) {
      // Update existing assignment role
      assignmentsSheet.getRange(i + 1, 3).setValue(role);
      return { success: true, action: 'updated', erId: erId, email: email, role: role };
    }
  }

  // Add new assignment
  assignmentsSheet.appendRow([erId, email, role]);

  return { success: true, action: 'created', erId: erId, email: email, role: role };
}

/**
 * Remove a team member assignment from a project
 * @param {string} erId - The ER ID
 * @param {string} email - Team member email
 * @returns {Object} Result object
 */
function unassignMember(erId, email) {
  if (!erId || !email) {
    throw new Error('ER ID and email are required');
  }

  const ss = getSpreadsheet();
  const assignmentsSheet = ss.getSheetByName('Assignments');

  if (!assignmentsSheet) {
    throw new Error('Assignments sheet not found');
  }

  const data = assignmentsSheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === erId && data[i][1] === email) {
      assignmentsSheet.deleteRow(i + 1);
      return { success: true, erId: erId, email: email };
    }
  }

  throw new Error('Assignment not found');
}

/**
 * Add a new team member
 * @param {string} email - Team member email
 * @param {string} name - Display name
 * @param {string} role - Job role
 * @param {number} capacity - Capacity percentage (default 100)
 * @returns {Object} Result object
 */
function addTeamMemberToSheet(email, name, role, capacity) {
  if (!email) {
    throw new Error('Email is required');
  }

  const ss = getSpreadsheet();
  const teamSheet = ss.getSheetByName('Team');

  if (!teamSheet) {
    throw new Error('Team sheet not found');
  }

  // Check if member already exists
  const data = teamSheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === email) {
      throw new Error('Team member already exists');
    }
  }

  name = name || formatNameFromEmail(email.split('@')[0]);
  role = role || 'Engineer';
  capacity = capacity || 100;

  teamSheet.appendRow([email, name, role, capacity]);

  return { success: true, email: email, name: name };
}

// --- Helper Functions ---

/**
 * Convert header to camelCase key
 */
function headerToKey(header) {
  return header
    .toLowerCase()
    .replace(/[^a-z0-9]+(.)/g, (m, chr) => chr.toUpperCase())
    .replace(/^./, str => str.toLowerCase());
}

/**
 * Find column index from possible header names
 */
function findColumnIndex(headers, possibleNames) {
  for (let i = 0; i < headers.length; i++) {
    const header = headers[i].toString().toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const name of possibleNames) {
      const normalizedName = name.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (header === normalizedName) {
        return i;
      }
    }
  }
  return -1;
}

/**
 * Parse date from sheet cell
 */
function parseSheetDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return value.toISOString();
  }
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date.toISOString();
}

/**
 * Parse amount from sheet cell
 */
function parseSheetAmount(value) {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  const numStr = String(value).replace(/[^0-9.]/g, '');
  return parseFloat(numStr) || 0;
}
