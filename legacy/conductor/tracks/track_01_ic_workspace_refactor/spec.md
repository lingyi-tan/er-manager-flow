# Track Specification: Refactor Manager View & Implement IC Workspace

## Overview
This track focuses on transforming the existing monolithic Manager View application into a modular architecture and implementing the missing "Individual Contributor (IC) Workspace". The goal is to support the second core user persona (ICs) while improving the maintainability of the codebase.

## Goals
1.  **Refactor**: Deconstruct `App.jsx` into small, reusable components (e.g., `StatusBadge`, `HealthIndicator`, `RiskFlag`) to be used across both Manager and IC views.
2.  **Implement IC Workspace**: Create a focused "My ERs" dashboard for ICs to view their assigned projects.
3.  **Status Reporting**: Build a form interface for ICs to update project status, health, and risks.
4.  **AI Assistant Skeleton**: Implement the UI for the AI Chat Interface to help ICs with their tasks (functionality mocked for now).

## Detailed Requirements

### 1. Refactoring (Manager View)
*   Extract the following components from `src/App.jsx` into `src/components/`:
    *   `StatusBadge`
    *   `HealthIndicator`
    *   `RiskFlag`
    *   `HeatmapCell` (and potentially the Heatmap table)
    *   `SortableRow` (and the Project Table)
*   Ensure `App.jsx` remains functional after refactoring.

### 2. IC Workspace ("My ERs" View)
*   **Route/View**: Create a toggle or distinct route for the IC View (vs. Manager View).
*   **Dashboard**: A simplified list/grid of *only* projects assigned to the current user (mocked current user).
*   **Features**:
    *   View key project details (Name, Account, Start/End Date).
    *   Quick actions: "Update Status", "Log Time" (placeholder).

### 3. Status Reporting Interface
*   **Modal/Drawer**: Clicking "Update Status" opens a form.
*   **Fields**:
    *   Current Status (Dropdown: In Flight, Blocked, etc.)
    *   Health (Traffic Light: Green, Yellow, Red)
    *   Risk Flags (Selection)
    *   Comment/Update Text (TextArea)
*   **Logic**: Updates should reflect in the local app state (mocked persistence).

### 4. AI Assistant UI
*   **Floating Action Button (FAB)**: A button to open the AI chat.
*   **Chat Interface**: A slide-out drawer or floating window.
*   **Capabilities (Mocked)**:
    *   Input field for user questions.
    *   Display area for "AI" responses (Text blocks, Code blocks).
    *   "Auto-summarize" button in the Status Reporting form that triggers a mocked AI summary.

## Non-Functional Requirements
*   **Reuse**: New features must utilize the refactored components from Step 1.
*   **Styling**: Maintain consistency with the existing Tailwind CSS design system.
*   **Responsive**: Ensure the IC view works well on smaller screens (laptop/tablet).

## Acceptance Criteria
*   [ ] `App.jsx` is significantly smaller, with UI components imported from `src/components/`.
*   [ ] A user can switch between "Manager View" and "IC Workspace".
*   [ ] The IC Workspace shows only projects assigned to the specific user.
*   [ ] Users can submit a status update via the new form, and it updates the project data.
*   [ ] The AI Chat interface opens/closes and displays static/mocked messages.
