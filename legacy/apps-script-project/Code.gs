/**
 * ER Command Center - Google Apps Script
 * Main entry point and web app serving
 */

/**
 * Serves the main HTML page
 * @returns {HtmlOutput}
 */
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('ER Command Center')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Include HTML files as templates (for modular HTML)
 * @param {string} filename - Name of the HTML file to include
 * @returns {string} - HTML content
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Get the spreadsheet ID from script properties or use bound spreadsheet
 * @returns {string} Spreadsheet ID
 */
function getSpreadsheetId() {
  // First try to get from script properties
  const props = PropertiesService.getScriptProperties();
  const storedId = props.getProperty('SPREADSHEET_ID');
  if (storedId) {
    return storedId;
  }

  // If bound to a spreadsheet, use that
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss) {
      return ss.getId();
    }
  } catch (e) {
    // Not bound to a spreadsheet
  }

  throw new Error('No spreadsheet configured. Please set SPREADSHEET_ID in Script Properties or bind this script to a spreadsheet.');
}

/**
 * Set the spreadsheet ID in script properties
 * @param {string} spreadsheetId - The Google Sheets ID
 */
function setSpreadsheetId(spreadsheetId) {
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SPREADSHEET_ID', spreadsheetId);
}

/**
 * Initialize the spreadsheet with required sheets and headers
 * Run this once to set up the data structure
 */
function initializeSpreadsheet() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId());

  // Create ERs sheet
  let ersSheet = ss.getSheetByName('ERs');
  if (!ersSheet) {
    ersSheet = ss.insertSheet('ERs');
    ersSheet.getRange(1, 1, 1, 16).setValues([[
      'ER_ID', 'Created_Date', 'Modified_Date', 'Account', 'Opportunity',
      'Opportunity_Stage', 'Close_Date', 'Amount', 'Workload', 'Status',
      'Health', 'Tech_Complexity', 'Priority', 'Scoping_Doc_URL', 'Repo_URL',
      'Handover_Doc_URL', 'Start_Date', 'End_Date'
    ]]);
    ersSheet.getRange(1, 1, 1, 18).setFontWeight('bold');
    ersSheet.setFrozenRows(1);
  }

  // Create Assignments sheet
  let assignmentsSheet = ss.getSheetByName('Assignments');
  if (!assignmentsSheet) {
    assignmentsSheet = ss.insertSheet('Assignments');
    assignmentsSheet.getRange(1, 1, 1, 3).setValues([[
      'ER_ID', 'User_Email', 'Role'
    ]]);
    assignmentsSheet.getRange(1, 1, 1, 3).setFontWeight('bold');
    assignmentsSheet.setFrozenRows(1);
  }

  // Create Team sheet
  let teamSheet = ss.getSheetByName('Team');
  if (!teamSheet) {
    teamSheet = ss.insertSheet('Team');
    teamSheet.getRange(1, 1, 1, 4).setValues([[
      'Email', 'Name', 'Role', 'Capacity'
    ]]);
    teamSheet.getRange(1, 1, 1, 4).setFontWeight('bold');
    teamSheet.setFrozenRows(1);
  }

  Logger.log('Spreadsheet initialized successfully!');
  return 'Spreadsheet initialized with ERs, Assignments, and Team sheets.';
}

/**
 * Import data from the legacy CSV format into the new sheet structure
 * Call this function to migrate data from uploaded CSV
 * @param {Array<Array>} csvData - 2D array of CSV data with headers
 */
function importFromCSV(csvData) {
  if (!csvData || csvData.length < 2) {
    throw new Error('CSV data is empty or invalid');
  }

  const ss = SpreadsheetApp.openById(getSpreadsheetId());
  const ersSheet = ss.getSheetByName('ERs');
  const assignmentsSheet = ss.getSheetByName('Assignments');
  const teamSheet = ss.getSheetByName('Team');

  if (!ersSheet || !assignmentsSheet || !teamSheet) {
    throw new Error('Sheets not initialized. Run initializeSpreadsheet() first.');
  }

  const headers = csvData[0];
  const rows = csvData.slice(1);

  // Column index mapping from CSV
  const colIdx = {};
  headers.forEach((h, i) => { colIdx[h] = i; });

  const ersData = [];
  const assignmentsData = [];
  const teamMap = new Map();

  rows.forEach((row, index) => {
    const erId = row[colIdx['ER']] || row[colIdx['ER_ID']];
    if (!erId) return;

    // Parse ER data
    const erRow = [
      erId,
      row[colIdx['ER Created Date']] || row[colIdx['Created_Date']] || '',
      row[colIdx['ER Modified Date']] || row[colIdx['Modified_Date']] || '',
      row[colIdx['Account']] || '',
      row[colIdx['Opportunity']] || '',
      row[colIdx['Opportunity Stage']] || row[colIdx['Opportunity_Stage']] || '',
      row[colIdx['Opportunity Close date']] || row[colIdx['Close_Date']] || '',
      row[colIdx['Opportunity Amount']] || row[colIdx['Amount']] || '',
      row[colIdx['Workload']] || '',
      row[colIdx['Status']] || 'Assigned',
      'On Track', // Default health
      determineComplexity(row[colIdx['Opportunity Amount']] || row[colIdx['Amount']] || '0'),
      index + 1, // Priority
      '', // Scoping Doc URL
      '', // Repo URL
      '', // Handover Doc URL
      row[colIdx['Start date']] || row[colIdx['Start_Date']] || '',
      row[colIdx['End Date']] || row[colIdx['End_Date']] || ''
    ];
    ersData.push(erRow);

    // Parse assignments
    const ownerEmail = row[colIdx['Owner']];
    if (ownerEmail && ownerEmail.trim() && ownerEmail !== '-') {
      assignmentsData.push([erId, ownerEmail.trim(), 'Owner']);
      addTeamMember(teamMap, ownerEmail.trim());
    }

    const collab1 = row[colIdx['Collaborator 1']];
    if (collab1 && collab1.trim() && collab1 !== '-') {
      assignmentsData.push([erId, collab1.trim(), 'Collaborator']);
      addTeamMember(teamMap, collab1.trim());
    }

    const collab2 = row[colIdx['Collaborator 2']];
    if (collab2 && collab2.trim() && collab2 !== '-') {
      assignmentsData.push([erId, collab2.trim(), 'Collaborator']);
      addTeamMember(teamMap, collab2.trim());
    }
  });

  // Write ERs data
  if (ersData.length > 0) {
    ersSheet.getRange(2, 1, ersData.length, ersData[0].length).setValues(ersData);
  }

  // Write Assignments data
  if (assignmentsData.length > 0) {
    assignmentsSheet.getRange(2, 1, assignmentsData.length, 3).setValues(assignmentsData);
  }

  // Write Team data
  const teamData = Array.from(teamMap.values());
  if (teamData.length > 0) {
    teamSheet.getRange(2, 1, teamData.length, 4).setValues(teamData);
  }

  return {
    ersImported: ersData.length,
    assignmentsCreated: assignmentsData.length,
    teamMembersCreated: teamData.length
  };
}

/**
 * Helper to determine complexity from amount
 */
function determineComplexity(amountStr) {
  const amount = parseFloat(String(amountStr).replace(/[^0-9.]/g, '')) || 0;
  if (amount > 1000000) return 'High';
  if (amount > 500000) return 'Medium';
  return 'Low';
}

/**
 * Helper to add team member to map
 */
function addTeamMember(teamMap, email) {
  if (!teamMap.has(email)) {
    const namePart = email.split('@')[0];
    const displayName = formatNameFromEmail(namePart);
    teamMap.set(email, [email, displayName, 'Engineer', 100]);
  }
}

/**
 * Format email username to display name
 */
function formatNameFromEmail(username) {
  if (!username) return 'Unknown';
  // Capitalize first letter
  return username.charAt(0).toUpperCase() + username.slice(1);
}
