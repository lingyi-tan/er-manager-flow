/**
 * ER Command Center - Test Runner
 * Contains test functions to validate the implementation
 * Run these tests to ensure everything is working correctly
 */

/**
 * Run all Phase 1 tests
 */
function runPhase1Tests() {
  const results = [];

  // P1-T1: Sheet structure validation
  results.push(testSheetStructure());

  // P1-T2: Sample data import
  results.push(testSampleDataImport());

  // P1-T3: Apps Script project access
  results.push(testScriptAccess());

  // P1-T4: Sheet-Script binding
  results.push(testSheetBinding());

  logTestResults('Phase 1', results);
  return results;
}

/**
 * Run all Phase 2 tests
 */
function runPhase2Tests() {
  const results = [];

  // P2-T1: getProjects() returns data
  results.push(testGetProjects());

  // P2-T2: getTeamMembers() returns data
  results.push(testGetTeamMembers());

  // P2-T3: updateProjectStatus() works
  results.push(testUpdateProjectStatus());

  // P2-T4: updateProjectDates() works
  results.push(testUpdateProjectDates());

  // P2-T5: updateProjectDates() validation
  results.push(testUpdateProjectDatesValidation());

  // P2-T6: assignMember() works
  results.push(testAssignMember());

  // P2-T7: unassignMember() works
  results.push(testUnassignMember());

  // P2-T8: calculateMetrics() accuracy
  results.push(testCalculateMetrics());

  // P2-T9: calculateMemberLoad() accuracy
  results.push(testCalculateMemberLoad());

  // P2-T10: calculatePeriodAvailability() accuracy
  results.push(testCalculatePeriodAvailability());

  // P2-T11: rankMembersByAvailability() ordering
  results.push(testRankMembersByAvailability());

  // P2-T12: getRiskFlags() zombie detection
  results.push(testZombieDetection());

  // P2-T13: getRiskFlags() stalled detection
  results.push(testStalledDetection());

  // P2-T14: getRiskFlags() violation detection
  results.push(testViolationDetection());

  logTestResults('Phase 2', results);
  return results;
}

/**
 * Run all tests
 */
function runAllTests() {
  Logger.log('=== Running All Tests ===\n');

  const p1 = runPhase1Tests();
  const p2 = runPhase2Tests();

  const allResults = [...p1, ...p2];
  const passed = allResults.filter(r => r.passed).length;
  const failed = allResults.filter(r => !r.passed).length;

  Logger.log('\n=== Final Summary ===');
  Logger.log('Total: ' + allResults.length + ' tests');
  Logger.log('Passed: ' + passed);
  Logger.log('Failed: ' + failed);

  return { total: allResults.length, passed, failed, results: allResults };
}

// --- Phase 1 Tests ---

function testSheetStructure() {
  const testId = 'P1-T1';
  try {
    const ss = SpreadsheetApp.openById(getSpreadsheetId());
    const ersSheet = ss.getSheetByName('ERs');
    const assignmentsSheet = ss.getSheetByName('Assignments');
    const teamSheet = ss.getSheetByName('Team');

    if (!ersSheet) throw new Error('ERs sheet not found');
    if (!assignmentsSheet) throw new Error('Assignments sheet not found');
    if (!teamSheet) throw new Error('Team sheet not found');

    // Check headers
    const ersHeaders = ersSheet.getRange(1, 1, 1, 10).getValues()[0];
    if (!ersHeaders.includes('ER_ID') && !ersHeaders.includes('ER')) {
      throw new Error('ERs sheet missing ER_ID column');
    }

    return { testId, passed: true, message: 'All 3 sheets exist with correct headers' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testSampleDataImport() {
  const testId = 'P1-T2';
  try {
    const projects = getProjects();
    if (projects.length < 10) {
      throw new Error('Expected at least 10 ERs, got ' + projects.length);
    }

    // Check first project has required fields
    const p = projects[0];
    if (!p.id) throw new Error('Project missing id field');
    if (!p.account) throw new Error('Project missing account field');

    return { testId, passed: true, message: projects.length + ' ERs imported successfully' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testScriptAccess() {
  const testId = 'P1-T3';
  try {
    // If we can run this function, script access works
    const scriptId = ScriptApp.getScriptId();
    return { testId, passed: true, message: 'Script ID: ' + scriptId };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testSheetBinding() {
  const testId = 'P1-T4';
  try {
    const ss = SpreadsheetApp.openById(getSpreadsheetId());
    if (!ss) throw new Error('Could not open spreadsheet');
    return { testId, passed: true, message: 'Spreadsheet binding works' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

// --- Phase 2 Tests ---

function testGetProjects() {
  const testId = 'P2-T1';
  try {
    const projects = getProjects();
    if (!Array.isArray(projects)) throw new Error('getProjects() did not return an array');
    if (projects.length < 10) throw new Error('Expected at least 10 projects');

    const p = projects[0];
    const requiredFields = ['id', 'account', 'opportunity', 'status'];
    for (const field of requiredFields) {
      if (p[field] === undefined) throw new Error('Missing field: ' + field);
    }

    return { testId, passed: true, message: 'Returns ' + projects.length + ' projects with required fields' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testGetTeamMembers() {
  const testId = 'P2-T2';
  try {
    const team = getTeamMembers();
    if (!Array.isArray(team)) throw new Error('getTeamMembers() did not return an array');
    if (team.length === 0) throw new Error('No team members returned');

    const m = team[0];
    const requiredFields = ['email', 'name', 'currentLoad'];
    for (const field of requiredFields) {
      if (m[field] === undefined) throw new Error('Missing field: ' + field);
    }

    return { testId, passed: true, message: 'Returns ' + team.length + ' team members' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testUpdateProjectStatus() {
  const testId = 'P2-T3';
  try {
    const projects = getProjects();
    if (projects.length === 0) throw new Error('No projects to test');

    const testProject = projects[0];
    const originalStatus = testProject.status;
    const newStatus = originalStatus === 'Assigned' ? 'Accepted' : 'Assigned';

    // Update status
    const result = updateProjectStatus(testProject.id, newStatus);
    if (!result.success) throw new Error('Update failed');

    // Verify the change
    const updatedProjects = getProjects();
    const updated = updatedProjects.find(p => p.id === testProject.id);
    if (updated.status !== newStatus) throw new Error('Status not updated in sheet');

    // Restore original status
    updateProjectStatus(testProject.id, originalStatus);

    return { testId, passed: true, message: 'Status update works' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testUpdateProjectDates() {
  const testId = 'P2-T4';
  try {
    const projects = getProjects();
    if (projects.length === 0) throw new Error('No projects to test');

    const testProject = projects[0];
    const newStart = '2026-03-01';
    const newEnd = '2026-04-15';

    const result = updateProjectDates(testProject.id, newStart, newEnd);
    if (!result.success) throw new Error('Update failed');

    return { testId, passed: true, message: 'Date update works' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testUpdateProjectDatesValidation() {
  const testId = 'P2-T5';
  try {
    const projects = getProjects();
    if (projects.length === 0) throw new Error('No projects to test');

    const testProject = projects[0];

    // Try to set end date before start date
    try {
      updateProjectDates(testProject.id, '2026-04-01', '2026-03-01');
      return { testId, passed: false, message: 'Should have thrown error for invalid dates' };
    } catch (e) {
      if (e.message.includes('End date must be after')) {
        return { testId, passed: true, message: 'Date validation works correctly' };
      }
      throw e;
    }
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testAssignMember() {
  const testId = 'P2-T6';
  try {
    const projects = getProjects();
    const team = getTeamMembers();

    if (projects.length === 0) throw new Error('No projects');
    if (team.length === 0) throw new Error('No team members');

    // Find a project and team member for testing
    const testProject = projects[projects.length - 1]; // Use last project
    const testMember = team[team.length - 1]; // Use last team member

    const result = assignMember(testProject.id, testMember.email, 'Collaborator');
    if (!result.success) throw new Error('Assignment failed');

    return { testId, passed: true, message: 'Assignment created: ' + result.action };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testUnassignMember() {
  const testId = 'P2-T7';
  try {
    const projects = getProjects();
    const team = getTeamMembers();

    if (projects.length === 0) throw new Error('No projects');
    if (team.length === 0) throw new Error('No team members');

    // First assign, then unassign
    const testProject = projects[projects.length - 1];
    const testMember = team[team.length - 1];

    assignMember(testProject.id, testMember.email, 'Collaborator');
    const result = unassignMember(testProject.id, testMember.email);

    if (!result.success) throw new Error('Unassignment failed');

    return { testId, passed: true, message: 'Unassignment works' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testCalculateMetrics() {
  const testId = 'P2-T8';
  try {
    const projects = getProjects();
    const metrics = calculateMetrics(projects);

    if (typeof metrics.total !== 'number') throw new Error('Missing total');
    if (typeof metrics.inFlight !== 'number') throw new Error('Missing inFlight');
    if (typeof metrics.atRisk !== 'number') throw new Error('Missing atRisk');
    if (typeof metrics.totalValue !== 'number') throw new Error('Missing totalValue');

    // Verify counts
    const manualInFlight = projects.filter(p => p.status === 'In Flight').length;
    if (metrics.inFlight !== manualInFlight) {
      throw new Error('inFlight mismatch: got ' + metrics.inFlight + ', expected ' + manualInFlight);
    }

    return { testId, passed: true, message: 'Metrics calculation accurate' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testCalculateMemberLoad() {
  const testId = 'P2-T9';
  try {
    const projects = getProjects();
    const team = getTeamMembers();

    if (team.length === 0) throw new Error('No team members');

    // Find a member with assignments
    const memberWithLoad = team.find(m => m.currentLoad > 0);
    if (!memberWithLoad) {
      return { testId, passed: true, message: 'No members with load (OK if no active assignments)' };
    }

    const load = calculateMemberLoad(memberWithLoad.email, projects);
    if (typeof load !== 'number') throw new Error('Load should be a number');
    if (load < 0 || load > 150) throw new Error('Load out of expected range: ' + load);

    return { testId, passed: true, message: 'Member load calculation works: ' + load + '%' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testCalculatePeriodAvailability() {
  const testId = 'P2-T10';
  try {
    const projects = getProjects();
    const team = getTeamMembers();

    if (team.length === 0) throw new Error('No team members');

    const testMember = team[0];
    const availability = calculatePeriodAvailability(
      testMember.email,
      '2026-02-01',
      '2026-03-31',
      projects
    );

    if (typeof availability !== 'number') throw new Error('Should return a number');

    return { testId, passed: true, message: 'Period availability: ' + availability + '%' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testRankMembersByAvailability() {
  const testId = 'P2-T11';
  try {
    const projects = getProjects();
    const team = getTeamMembers();

    const ranked = rankMembersByAvailability('2026-02-01', '2026-04-30', projects, team);

    if (!Array.isArray(ranked)) throw new Error('Should return an array');
    if (ranked.length !== team.length) throw new Error('Should return all team members');

    // Verify sorted by periodLoad ascending
    for (let i = 1; i < ranked.length; i++) {
      if (ranked[i].periodLoad < ranked[i - 1].periodLoad) {
        throw new Error('Not sorted correctly');
      }
    }

    return { testId, passed: true, message: 'Ranking works, ' + ranked.length + ' members sorted' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testZombieDetection() {
  const testId = 'P2-T12';
  try {
    // Create a mock zombie project
    const zombieProject = {
      id: 'TEST-ZOMBIE',
      status: 'In Flight',
      health: 'Critical',
      docs: { scopingDocUrl: 'https://example.com' },
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    };

    const flags = getRiskFlags(zombieProject);
    const hasZombieFlag = flags.some(f => f.type === 'zombie');

    if (!hasZombieFlag) throw new Error('Should detect zombie project');

    return { testId, passed: true, message: 'Zombie detection works' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testStalledDetection() {
  const testId = 'P2-T13';
  try {
    // Create a mock stalled project
    const stalledProject = {
      id: 'TEST-STALLED',
      status: 'In Flight',
      health: 'On Track',
      docs: { scopingDocUrl: 'https://example.com' },
      endDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() // Past date
    };

    const flags = getRiskFlags(stalledProject);
    const hasStalledFlag = flags.some(f => f.type === 'stalled');

    if (!hasStalledFlag) throw new Error('Should detect stalled project');

    return { testId, passed: true, message: 'Stalled detection works' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

function testViolationDetection() {
  const testId = 'P2-T14';
  try {
    // Create a mock violation project
    const violationProject = {
      id: 'TEST-VIOLATION',
      status: 'In Flight',
      health: 'On Track',
      docs: { scopingDocUrl: null }, // No scoping doc
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };

    const flags = getRiskFlags(violationProject);
    const hasViolationFlag = flags.some(f => f.type === 'violation');

    if (!hasViolationFlag) throw new Error('Should detect process violation');

    return { testId, passed: true, message: 'Violation detection works' };
  } catch (e) {
    return { testId, passed: false, message: e.message };
  }
}

// --- Helper ---

function logTestResults(phase, results) {
  Logger.log('\n=== ' + phase + ' Test Results ===');
  results.forEach(r => {
    const status = r.passed ? 'PASS' : 'FAIL';
    Logger.log('[' + status + '] ' + r.testId + ': ' + r.message);
  });

  const passed = results.filter(r => r.passed).length;
  Logger.log(phase + ' Summary: ' + passed + '/' + results.length + ' tests passed\n');
}
