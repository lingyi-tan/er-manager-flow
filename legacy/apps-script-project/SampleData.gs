/**
 * ER Command Center - Sample Data Generator
 * Run these functions to populate the spreadsheet with sample data for testing
 */

/**
 * Load sample ER data into the spreadsheet
 * Run this function to populate the ERs sheet with test data
 */
function loadSampleERData() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId());
  const ersSheet = ss.getSheetByName('ERs');

  if (!ersSheet) {
    throw new Error('ERs sheet not found. Run initializeSpreadsheet() first.');
  }

  // Clear existing data (except header)
  const lastRow = ersSheet.getLastRow();
  if (lastRow > 1) {
    ersSheet.getRange(2, 1, lastRow - 1, 18).clear();
  }

  const sampleERs = [
    ['ER-400865', '2025-07-24', '2026-01-23', 'Springer Nature AG & Co. KGaA',
     'GvH - HPG companies - Gemini Enterprise', '03 - Proposal/Negotiation',
     '2026-06-30', 545228.25, 'GvH - SN + GvH 500 seats - Agentspace',
     'Completed', 'On Track', 'High', 1, '', '', '', '2025-08-01', '2026-01-15'],

    ['ER-446744', '2026-01-07', '2026-01-19', 'Škoda AUTO',
     'DE/AUTO/SKODA | Extension Laura AI #ABM #IAA25', '03 - Proposal/Negotiation',
     '2026-01-30', 1200000, '-',
     'Assigned', 'On Track', 'High', 2, '', '', '', '2026-02-01', '2026-03-30'],

    ['ER-446996', '2026-01-08', '2026-01-19', 'SoundCloud Global Limited & Co. KG',
     'SoundCloud - Agentic Creator Workflow', '02 - Tech Eval/Solution Dev',
     '2026-03-17', 250000, 'SoundCloud | Agentic Creator Workflow',
     'Accepted', 'On Track', 'Medium', 3, '', '', '', '2026-01-20', '2026-03-15'],

    ['ER-447003', '2026-01-08', '2026-01-21', 'Otto Group',
     'DE/Retail/Otto Group/OTTO - Conversational Search with Gemini', '04 - Migration/Implementation',
     '2025-11-19', 250000, 'OTTO.de - AI Assistant (KI Assistent)',
     'Accepted', 'Risk', 'Medium', 4, 'https://docs.google.com/document/d/example1', '', '', '2025-10-01', '2025-12-31'],

    ['ER-447014', '2026-01-08', '2026-01-08', 'Deutsche Börse AG',
     'DE/FSI/Deutsche Börse/Agentspace Enterprise expansion', '01 - Refine',
     '2026-05-31', 485100, '-',
     'Assigned', 'On Track', 'Medium', 5, '', '', '', '2026-02-15', '2026-05-15'],

    ['ER-447109', '2026-01-08', '2026-01-19', 'SPORTRADAR',
     '500k | Sportradar | FSA Engagement', '03 - Proposal/Negotiation',
     '2026-06-30', 500000, '-',
     'In Flight', 'On Track', 'High', 6, 'https://docs.google.com/document/d/example2', '', '', '2026-01-15', '2026-04-30'],

    ['ER-447521', '2026-01-11', '2026-01-19', 'Škoda AUTO',
     'SKODA - AI Preference Portal #IAA25 #ABM', '03 - Proposal/Negotiation',
     '2026-06-01', 600000, '-',
     'In Flight', 'Critical', 'High', 7, '', '', '', '2026-01-20', '2026-05-01'],

    ['ER-447599', '2026-01-12', '2026-01-26', 'Amrize Technology Switzerland GmbH',
     'Amrize Technology - $11.4M TCV / 3 YRS', '04 - Migration/Implementation',
     '2025-10-10', 11453172, 'AMRIZE - Digital Services (Vertex AI)',
     'Completed', 'On Track', 'High', 8, 'https://docs.google.com/document/d/example3', 'https://github.com/example/repo1', 'https://docs.google.com/document/d/handover1', '2025-07-01', '2025-10-15'],

    ['ER-448376', '2026-01-15', '2026-01-30', 'FM Logistic Corporate SAS',
     'FM Logistics - Gemini Enterprise', '02 - Tech Eval/Solution Dev',
     '2026-04-17', 896000, 'FM - Agentspace',
     'In Flight', 'On Track', 'High', 9, 'https://docs.google.com/document/d/example4', '', '', '2026-01-25', '2026-04-01'],

    ['ER-449360', '2026-01-21', '2026-01-23', 'EQT AB',
     'EQT - Gemini Enterprise Commit', '03 - Proposal/Negotiation',
     '2026-01-23', 1674000, '-',
     'Assigned', 'Risk', 'High', 10, '', '', '', '2026-02-01', '2026-03-15'],

    ['ER-449534', '2026-01-22', '2026-01-22', 'INPOST SP Z O O',
     'InPost - Recommit $34mln/3 yrs including Gemini AI', '03 - Proposal/Negotiation',
     '2026-02-20', 34000000, 'InPost Recommit AI component',
     'Assigned', 'On Track', 'High', 11, '', '', '', '2026-02-15', '2026-06-30'],

    ['ER-449616', '2026-01-22', '2026-01-30', 'Epidemic Sound AB',
     'Epidemic Sound - Veo 3 phase 1 - 1.35MUSD/1YR', '03 - Proposal/Negotiation',
     '2026-02-26', 1350000, 'Epidemic Sound - Veo 3',
     'Accepted', 'On Track', 'Medium', 12, '', '', '', '2026-02-01', '2026-04-15'],

    ['ER-450139', '2026-01-26', '2026-01-26', 'Carlsberg A/S',
     'DK - Q2/24 - Carlsberg - 3Y Commit', '02 - Tech Eval/Solution Dev',
     '2026-06-30', 3500001, '-',
     'Assigned', 'On Track', 'High', 13, '', '', '', '2026-03-01', '2026-06-15'],

    ['ER-450257', '2026-01-26', '2026-01-26', 'Ericsson AB',
     'Ericsson - Network - ETAC - SaaS & AI', '01 - Refine',
     '2026-09-30', 500000, '-',
     'Assigned', 'On Track', 'Medium', 14, '', '', '', '2026-04-01', '2026-09-01'],

    ['ER-450530', '2026-01-27', '2026-01-27', 'SKANDINAVISKA ENSKILDA BANKEN AB',
     'SEB - WAM AI - KYC and Portfolio Simulation', '02 - Tech Eval/Solution Dev',
     '2026-05-24', 50000, '-',
     'Assigned', 'On Track', 'Low', 15, '', '', '', '2026-02-15', '2026-05-01']
  ];

  ersSheet.getRange(2, 1, sampleERs.length, 18).setValues(sampleERs);

  Logger.log('Loaded ' + sampleERs.length + ' sample ERs');
  return sampleERs.length;
}

/**
 * Load sample team member data
 */
function loadSampleTeamData() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId());
  const teamSheet = ss.getSheetByName('Team');

  if (!teamSheet) {
    throw new Error('Team sheet not found. Run initializeSpreadsheet() first.');
  }

  // Clear existing data (except header)
  const lastRow = teamSheet.getLastRow();
  if (lastRow > 1) {
    teamSheet.getRange(2, 1, lastRow - 1, 4).clear();
  }

  const sampleTeam = [
    ['veamit@google.com', 'Veamit', 'Senior Engineer', 100],
    ['dariobanfi@google.com', 'Dario Banfi', 'Engineer', 100],
    ['tanvisinghal@google.com', 'Tanvi Singhal', 'Senior Engineer', 100],
    ['gigler@google.com', 'Gigler', 'Engineer', 100],
    ['jsemer@google.com', 'J. Semer', 'Senior Engineer', 100],
    ['michaelchj@google.com', 'Michael C.', 'Engineer', 100],
    ['thomaslmc@google.com', 'Thomas L.', 'Engineer', 100],
    ['mfekry@google.com', 'M. Fekry', 'Engineer', 100],
    ['amontene@google.com', 'A. Montene', 'Senior Engineer', 100],
    ['amanty@google.com', 'Amanty', 'Engineer', 100]
  ];

  teamSheet.getRange(2, 1, sampleTeam.length, 4).setValues(sampleTeam);

  Logger.log('Loaded ' + sampleTeam.length + ' team members');
  return sampleTeam.length;
}

/**
 * Load sample assignment data
 */
function loadSampleAssignments() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId());
  const assignmentsSheet = ss.getSheetByName('Assignments');

  if (!assignmentsSheet) {
    throw new Error('Assignments sheet not found. Run initializeSpreadsheet() first.');
  }

  // Clear existing data (except header)
  const lastRow = assignmentsSheet.getLastRow();
  if (lastRow > 1) {
    assignmentsSheet.getRange(2, 1, lastRow - 1, 3).clear();
  }

  const sampleAssignments = [
    ['ER-400865', 'veamit@google.com', 'Owner'],
    ['ER-446744', 'dariobanfi@google.com', 'Owner'],
    ['ER-446996', 'tanvisinghal@google.com', 'Owner'],
    ['ER-447003', 'tanvisinghal@google.com', 'Owner'],
    ['ER-447014', 'gigler@google.com', 'Owner'],
    ['ER-447109', 'dariobanfi@google.com', 'Owner'],
    ['ER-447521', 'dariobanfi@google.com', 'Owner'],
    ['ER-447599', 'amanty@google.com', 'Owner'],
    ['ER-448376', 'jsemer@google.com', 'Owner'],
    ['ER-449360', 'michaelchj@google.com', 'Owner'],
    ['ER-449534', 'thomaslmc@google.com', 'Owner'],
    ['ER-449616', 'mfekry@google.com', 'Owner'],
    ['ER-450139', 'amontene@google.com', 'Owner'],
    ['ER-450257', 'amontene@google.com', 'Owner'],
    // Some collaborators
    ['ER-447109', 'veamit@google.com', 'Collaborator'],
    ['ER-448376', 'tanvisinghal@google.com', 'Collaborator']
  ];

  assignmentsSheet.getRange(2, 1, sampleAssignments.length, 3).setValues(sampleAssignments);

  Logger.log('Loaded ' + sampleAssignments.length + ' assignments');
  return sampleAssignments.length;
}

/**
 * Load all sample data at once
 * Run this function to populate all sheets with sample data
 */
function loadAllSampleData() {
  const ersCount = loadSampleERData();
  const teamCount = loadSampleTeamData();
  const assignmentsCount = loadSampleAssignments();

  const summary = {
    ersLoaded: ersCount,
    teamMembersLoaded: teamCount,
    assignmentsLoaded: assignmentsCount
  };

  Logger.log('Sample data loaded: ' + JSON.stringify(summary));
  return summary;
}

/**
 * Clear all data from sheets (except headers)
 * Use with caution!
 */
function clearAllData() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId());

  const sheets = ['ERs', 'Assignments', 'Team'];

  sheets.forEach(sheetName => {
    const sheet = ss.getSheetByName(sheetName);
    if (sheet) {
      const lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clear();
      }
    }
  });

  Logger.log('All data cleared from sheets');
  return 'Data cleared';
}
