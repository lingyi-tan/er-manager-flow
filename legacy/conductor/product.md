# Initial Concept
It's the managers as well as the IC (individual contributors) who are working on customer project (ER), and provide information about the project, the progress, the techincal architecture and create code and build applications. So two main user persona

# Product Definition

## User Personas
1.  **Engineering Managers**:
    *   Need to oversee ER portfolios, track team workload, and manage resource assignments.
    *   Responsible for optimizing resource allocation and making data-driven assignment decisions.
    *   Need real-time visibility into project health, risks, and progress.
    *   Goal: Distill insights from projects to unblock team members and build the project pipeline.
2.  **Individual Contributors (ICs)**:
    *   Work directly on customer projects (ERs).
    *   Provide information about project progress and technical architecture.
    *   Create code and build applications leveraging internal best practices.
    *   Responsible for project updates, status reporting, technical documentation, and time tracking.

## Core Goals
*   **Optimize Resource Allocation**: Enable managers to balance team workload, visualize capacity, and assign resources efficiently.
*   **Improve Project Visibility & Risk Management**: Provide real-time dashboards for ER health tracking, risk identification, and compliance monitoring (stage gates).
*   **Distill Insights & Action**: Empower managers to derive actionable insights from project data to unblock teams and manage the project pipeline effectively.
*   **Streamline IC Workflow & Productivity**: Facilitate easy reporting, documentation, and artifact management for ICs using AI assistance to reduce manual effort and ensure high quality.
*   **Knowledge Leverage**: Use AI to surface relevant learnings and architectures from past projects to guide current work.

## Key Features & Acceptance Tests

### Manager Command Center

#### 1. Real-time Dashboard & Portfolio Overview
*   **Description**: A centralized, customizable grid view of all active and upcoming ERs. Displays key metrics: Status (Proposed, Accepted, In Flight, Completed), Health (Green, Yellow, Red), Priority, Assigned ICs, and key dates. Supports filtering by account, stage, and risk level.
*   **Tests**:
    *   [ ] Verify the dashboard loads within 2 seconds with a dataset of 200 ERs.
    *   [ ] Verify that filtering by "At Risk" (Red health) correctly updates the grid to show only relevant projects.
    *   [ ] Verify that clicking on an ER row opens the detailed view with correct data.
    *   [ ] Verify that the "Total Pipeline Value" metric updates dynamically when filters are applied.

#### 2. Resource Capacity Planning & Assignment Tools
*   **Description**: A "Staffing Drawer" or dedicated view featuring a visual heatmap of team availability over time (weekly/monthly). Includes a "Smart Assignment" feature that suggests available ICs based on skills and current utilization (<80% capacity). Allows drag-and-drop assignment of ICs to ERs.
*   **Tests**:
    *   [ ] Verify that the heatmap accurately reflects an IC's utilization (e.g., shows "Red" if >100% capacity).
    *   [ ] Verify that assigning an IC to a new ER updates their capacity in real-time.
    *   [ ] Verify that the "Smart Assignment" suggestion does not recommend ICs with >100% load.
    *   [ ] Verify drag-and-drop functionality persists the assignment in the application state.

#### 3. Automated Risk Detection & Alerts
*   **Description**: Background logic that scans ER data for risk patterns: "Zombie Projects" (no updates > 2 weeks), "Process Violations" (missing mandatory docs at stage gates), and "Stalled Work" (past end date but not completed). Displays visual flags (icons/colors) on the dashboard and sends in-app notifications.
*   **Tests**:
    *   [ ] Verify that an ER with no updates for 15 days is automatically flagged as a "Zombie Project".
    *   [ ] Verify that moving an ER to "In Flight" without a scoping document triggers a "Process Violation" alert.
    *   [ ] Verify that an ER past its due date is flagged as "Stalled".

### IC Workspace with AI Assistant

#### 4. AI-Assisted Document & Status Creation (Chat Interface)
*   **Description**: An embedded chat interface that helps ICs draft scoping documents, generate status updates, and architect solutions.
    *   **Contextual Awareness**: The AI accesses project metadata and past project archives to provide relevant suggestions.
    *   **Dynamic Content Assembly**: Responses are presented as dynamic blocks (Text, Code Snippets, Diagrams, Images) that can be inserted directly into the project workspace.
*   **Tests**:
    *   [ ] Verify the chat interface can be opened from any ER detail page.
    *   [ ] Verify that asking "Draft a status update for this week" generates a text block based on recent activity (mocked/simulated).
    *   [ ] Verify that the user can "Insert" a generated diagram or code block into their project document.
    *   [ ] Verify the AI suggests architecture patterns based on keywords (e.g., "Kubernetes" triggers microservices patterns).

#### 5. Project Updates & Status Reporting
*   **Description**: A simplified "My ERs" view for ICs. Detailed forms for updating project status, logging health checks (with mandatory comments for "Red" or "Yellow" status), and risk reporting. Includes AI-assist button to "Auto-summarize progress".
*   **Tests**:
    *   [ ] Verify that an IC can only edit fields for ERs they are assigned to.
    *   [ ] Verify that selecting "Red" health prompts a mandatory "Risk Description" field.
    *   [ ] Verify that submitting an update timestamps the entry and updates the "Last Updated" field on the Manager Dashboard.

#### 6. Technical Documentation & Artifact Management
*   **Description**: Upload interface or URL input fields for attaching key artifacts. AI can analyze uploaded docs to extract key metadata or flag missing sections.
*   **Tests**:
    *   [ ] Verify that a valid URL is required for the "Code Repository" field before marking a project as "Completed".
    *   [ ] Verify that uploaded links are clickable and open in a new tab.

#### 7. Time Tracking & Effort Logging
*   **Description**: A streamlined interface for logging hours/days spent on specific ERs per week. Used to calculate "Actual vs. Estimated" effort and value attribution per IC.
*   **Tests**:
    *   [ ] Verify that ICs can log time for the current and previous weeks.
    *   [ ] Verify that total logged hours are correctly aggregated for the project's "Actual Effort" metric.

#### 8. Best Practice Integration (Code Quality)
*   **Description**: Integration (or manual checklist) to ensure code follows internal standards. AI assistant proactively suggests best practices during the architecture/coding phase.
*   **Tests**:
    *   [ ] Verify that the "Best Practices Checklist" must be 100% complete before the "Complete Project" button is enabled.

## Non-Functional Requirements & Acceptance Tests

### 1. Data Accuracy & Consistency
*   **Requirement**: Data must be reliable. The system should act as a "single source of truth" for the team, even if it aggregates mock data initially. Updates must propagate instantly across views (e.g., an IC update appears on the Manager Dashboard immediately).
*   **Tests**:
    *   [ ] Verify that a change made in the "IC Workspace" is reflected in the "Manager Dashboard" without a page refresh (or within <1s).
    *   [ ] Verify data persistence: data entered persists after a browser refresh (mocked persistence or local storage for MVP).

### 2. User Experience (UX) & Ease of Use
*   **Requirement**: "Zero-training" interface. Clean, modern UI (Tailwind CSS) with intuitive navigation. Critical paths (Status Update, Assignment) should take <3 clicks. The AI Chat interface should be non-intrusive but easily accessible.
*   **Tests**:
    *   [ ] Verify that a new user can locate the "Update Status" button within 5 seconds of logging in.
    *   [ ] Verify that the application is responsive and usable on standard laptop screens (13" and up).
    *   [ ] Verify distinct visual indicators for different statuses (e.g., badges, color coding) are accessible (contrast ratios).
    *   [ ] Verify the chat window does not obscure critical input fields when open.

### 3. Integration (Mocked Architecture)
*   **Requirement**: The system currently mocks diverse data sources (CRM, HR systems) to bypass integration hurdles. The architecture must be modular to allow replacing mocks with real API calls in the future without rewriting the UI. The AI component should simulate calls to an LLM or use a mock response generator for the MVP.
*   **Tests**:
    *   [ ] Verify that all data fetching logic is encapsulated in a separate `DataService` or `api` module, not hardcoded in UI components.
    *   [ ] Verify that the application functions correctly with the provided sample CSV/JSON data.

### 4. Scale & Performance
*   **Requirement**: Optimized for a team of <200 users. Application bundle size should be minimized for quick loading. AI responses should stream or load within acceptable limits (<3s for text).
*   **Tests**:
    *   [ ] Verify "Time to Interactive" is under 1.5 seconds on a standard 4G network.
    *   [ ] Verify the application handles a list of up to 500 active ERs without UI lag (jank-free scrolling).
