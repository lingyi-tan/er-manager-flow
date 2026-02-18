# Implementation Plan - Track: Refactor Manager View & Implement IC Workspace

## Phase 1: Component Refactoring & Cleanup
- [x] Task: Create `src/components` directory structure. (3711978)
- [x] Task: Extract `StatusBadge` component. (8723f05)
    - [ ] Create `src/components/common/StatusBadge.jsx`.
    - [ ] Move logic and styles from `App.jsx`.
    - [ ] Update `App.jsx` to import `StatusBadge`.
- [x] Task: Extract `HealthIndicator` component. (66923eb)
    - [ ] Create `src/components/common/HealthIndicator.jsx`.
    - [ ] Move logic and styles from `App.jsx`.
    - [ ] Update `App.jsx` to import `HealthIndicator`.
- [x] Task: Extract `RiskFlag` component. (d33174e)
    - [ ] Create `src/components/common/RiskFlag.jsx`.
    - [ ] Move logic and styles from `App.jsx`.
    - [ ] Update `App.jsx` to import `RiskFlag`.
- [x] Task: Extract `HeatmapCell` and related helpers. (3681db4)
    - [ ] Create `src/components/manager/HeatmapCell.jsx`.
    - [ ] Move logic and styles from `App.jsx`.
    - [ ] Update `App.jsx` to import `HeatmapCell`.
- [~] Task: Extract `SortableRow` and `AssignmentChip`.
    - [ ] Create `src/components/manager/SortableRow.jsx` and `src/components/common/AssignmentChip.jsx`.
    - [ ] Move logic and styles from `App.jsx`.
    - [ ] Update `App.jsx` to import them.
- [ ] Task: Conductor - User Manual Verification 'Phase 1: Component Refactoring & Cleanup' (Protocol in workflow.md)

## Phase 2: IC Workspace Foundation
- [ ] Task: Create IC Workspace Layout.
    - [ ] Create `src/components/layout/Sidebar.jsx` (extract from App.jsx to reuse/modify).
    - [ ] Create `src/components/ic/ICDashboard.jsx`.
    - [ ] Implement state management for View Switching (Manager <-> IC) in `App.jsx`.
- [ ] Task: Implement "My ERs" List.
    - [ ] Create `src/components/ic/ProjectCard.jsx` using the refactored common components (`StatusBadge`, `HealthIndicator`).
    - [ ] Implement filtering logic in `ICDashboard.jsx` to show only assigned projects.
- [ ] Task: Conductor - User Manual Verification 'Phase 2: IC Workspace Foundation' (Protocol in workflow.md)

## Phase 3: Status Reporting & AI UI
- [ ] Task: Implement Status Update Modal.
    - [ ] Create `src/components/ic/StatusUpdateModal.jsx`.
    - [ ] Add form fields: Status, Health, Risk, Comment.
    - [ ] Connect form submission to `App.jsx` state update function.
- [ ] Task: Implement AI Assistant UI.
    - [ ] Create `src/components/ai/AIChatDrawer.jsx`.
    - [ ] Implement floating action button (FAB) to toggle drawer.
    - [ ] Create mock chat interface (Message list, Input field).
    - [ ] Add "Auto-summarize" button to Status Modal that fills the Comment field with mock text.
- [ ] Task: Conductor - User Manual Verification 'Phase 3: Status Reporting & AI UI' (Protocol in workflow.md)
