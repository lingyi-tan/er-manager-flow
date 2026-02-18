# ER Command Center - Google Apps Script

A portfolio management tool for Engineering Engagements (ERs) built with Google Apps Script and Google Sheets.

## Features

- **Dashboard Metrics**: Pipeline Health, At Risk count, Completed count, Total Value
- **ER Priority Table**: Sortable list with rank, status, health, assignments, risk flags, complexity
- **Search & Filter**: Quick search across ERs by opportunity, account, or ID
- **Resource Heatmap**: Team capacity visualization across 6 weeks
- **Staffing Drawer**: Side panel for assigning team members to projects
  - **Availability Ranking**: Members sorted by availability during ER's date range
- **Risk Detection**: Zombie projects, Process violations, Stalled work flags
- **Health Indicators**: On Track / Risk / Critical status
- **Status Workflow**: Assigned → Accepted → In Flight → Completed
- **Date Editing**: Click to edit ER start/end dates

## Setup Instructions

### Step 1: Create Google Sheet

1. Create a new Google Sheet
2. Rename it to "ER Command Center Data"
3. Note the Spreadsheet ID from the URL (the long string between /d/ and /edit)

### Step 2: Create Apps Script Project

**Option A: Bound to Spreadsheet (Recommended)**

1. Open your Google Sheet
2. Go to **Extensions > Apps Script**
3. This creates a script bound to your spreadsheet

**Option B: Standalone Script**

1. Go to [script.google.com](https://script.google.com)
2. Click **New Project**
3. You'll need to set the Spreadsheet ID manually (see Step 4)

### Step 3: Copy Files

Copy the contents of each file from this folder to your Apps Script project:

| Local File | Apps Script File Type |
|------------|----------------------|
| Code.gs | Script (.gs) |
| DataService.gs | Script (.gs) |
| MetricsService.gs | Script (.gs) |
| Index.html | HTML file |
| Stylesheet.html | HTML file |
| JavaScript.html | HTML file |
| StaffingDrawer.html | HTML file |

To create files in Apps Script:
- For `.gs` files: Click **+** next to Files, select **Script**
- For `.html` files: Click **+** next to Files, select **HTML**

### Step 4: Initialize the Spreadsheet

1. In the Apps Script editor, select `initializeSpreadsheet` from the function dropdown
2. Click **Run**
3. Authorize the script when prompted
4. This creates three sheets: ERs, Assignments, Team

**If using standalone script:**
Before running initializeSpreadsheet, set the spreadsheet ID:
1. Run `setSpreadsheetId('YOUR_SPREADSHEET_ID')`
2. Then run `initializeSpreadsheet()`

### Step 5: Import Sample Data (Optional)

If you have existing CSV data:

1. Open your Google Sheet
2. Import your CSV data into a temporary sheet
3. In Apps Script, modify the `importFromCSV` function call or manually copy data

Or manually add data to the sheets following the schema below.

### Step 6: Deploy as Web App

1. Click **Deploy > New deployment**
2. Select type: **Web app**
3. Configure:
   - Description: "ER Command Center v1.0"
   - Execute as: **Me**
   - Who has access: **Only users in my organization** (or your preference)
4. Click **Deploy**
5. Copy the Web App URL

### Step 7: Access the App

Open the Web App URL in your browser. You should see the ER Command Center dashboard.

## Sheet Structure

### ERs Sheet

| Column | Type | Description |
|--------|------|-------------|
| ER_ID | String | Primary key (e.g., "ER-400865") |
| Created_Date | Date | When ER was created |
| Modified_Date | Date | Last modification date |
| Account | String | Customer/company name |
| Opportunity | String | Opportunity title |
| Opportunity_Stage | String | Sales stage |
| Close_Date | Date | Expected close date |
| Amount | Number/Currency | Deal value in USD |
| Workload | String | Workload description |
| Status | String | Assigned/Accepted/In Flight/Completed |
| Health | String | On Track/Risk/Critical |
| Tech_Complexity | String | Low/Medium/High |
| Priority | Number | Display order |
| Scoping_Doc_URL | URL | Link to scoping document |
| Repo_URL | URL | Link to code repository |
| Handover_Doc_URL | URL | Link to handover document |
| Start_Date | Date | Engagement start date |
| End_Date | Date | Engagement end date |

### Assignments Sheet

| Column | Type | Description |
|--------|------|-------------|
| ER_ID | String | Foreign key to ERs sheet |
| User_Email | String | Team member email |
| Role | String | Owner/Collaborator |

### Team Sheet

| Column | Type | Description |
|--------|------|-------------|
| Email | String | Primary key (email address) |
| Name | String | Display name |
| Role | String | Job title |
| Capacity | Number | Default capacity (100) |

## API Reference

### Server Functions (callable from client)

```javascript
// Get all dashboard data
getDashboardData() → {projects, team, metrics, weeks}

// Get staffing data for a specific project
getStaffingData(erId) → {project, team, startDate, endDate}

// Update project status
updateProjectStatus(erId, status) → {success, erId, status}

// Update project dates
updateProjectDates(erId, startDate, endDate) → {success, erId, startDate, endDate}

// Assign member to project
assignMember(erId, email, role) → {success, action, erId, email, role}

// Unassign member from project
unassignMember(erId, email) → {success, erId, email}
```

## Troubleshooting

### "No spreadsheet configured" error

- If using a bound script, make sure you opened Apps Script from your spreadsheet
- If using a standalone script, run `setSpreadsheetId('YOUR_ID')` first

### Data not appearing

1. Check that sheets are named exactly: "ERs", "Assignments", "Team"
2. Verify column headers match the expected names
3. Check the Apps Script execution log for errors

### Permission errors

- Re-deploy the web app after making changes
- Ensure users have at least view access to the spreadsheet

### Slow loading

- Google Apps Script has execution time limits
- For large datasets (100+ ERs), consider pagination
- Minimize the number of getRange() calls by batching

## Updating the App

After making code changes:

1. Save all files in Apps Script
2. Go to **Deploy > Manage deployments**
3. Click the edit icon (pencil) on your deployment
4. Change version to **New version**
5. Click **Deploy**

## License

Internal use only. Google proprietary.
