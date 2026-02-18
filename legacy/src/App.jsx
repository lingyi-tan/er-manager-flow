import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  LayoutGrid,
  Users,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  GripVertical,
  X,
  Plus,
  ArrowUpRight,
  Briefcase,
  TrendingUp,
  Upload,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

import StatusBadge from './components/common/StatusBadge';
import HealthIndicator from './components/common/HealthIndicator';
import RiskFlag from './components/common/RiskFlag';
import HeatmapCell from './components/manager/HeatmapCell';
import SortableRow from './components/manager/SortableRow';
import AssignmentChip from './components/common/AssignmentChip';

// DnD Kit imports
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { loadInitialData, recalculateTeamLoads } from './data';
import {
  calculateMetrics,

  getRiskFlags,
  getCapacityColor,
  formatCurrency,
  formatDate,
  getWeekStart,
  getWeekRange
} from './utils/metrics';
import { ERStatus, HealthStatus } from './types';

// --- Components ---

// --- Main App Component ---

export default function App() {
  const [projects, setProjects] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [staffingDrawerOpen, setStaffingDrawerOpen] = useState(false);
  const [selectedProjectForStaffing, setSelectedProjectForStaffing] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentUserAlias, setCurrentUserAlias] = useState('tanlingyi'); // Default to manager
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const fileInputRef = useRef(null);

  // DnD sensors configuration
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load initial data based on current user view
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const { projects: loadedProjects, team: loadedTeam } = await loadInitialData(currentUserAlias);
        setProjects(loadedProjects);
        setTeam(loadedTeam);
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [currentUserAlias]);

  // Handle drag end for priority reordering
  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setProjects((prevProjects) => {
        const oldIndex = prevProjects.findIndex((p) => p.id === active.id);
        const newIndex = prevProjects.findIndex((p) => p.id === over.id);

        const reordered = arrayMove(prevProjects, oldIndex, newIndex);

        // Update priority field based on new order
        return reordered.map((project, idx) => ({
          ...project,
          priority: idx + 1,
        }));
      });
    }
  }, []);

  // Handle Removing an assignment
  const handleRemoveAssignment = useCallback((projectId, userId) => {
    setProjects((prevProjects) => {
      const updatedProjects = prevProjects.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            assignments: p.assignments.filter((a) => a.userId !== userId),
          };
        }
        return p;
      });

      // Recalculate team loads
      setTeam((prevTeam) => recalculateTeamLoads(prevTeam, updatedProjects));

      return updatedProjects;
    });
  }, []);

  const reloadData = async () => {
    setLoading(true);
    try {
      const { projects: loadedProjects, team: loadedTeam } = await loadInitialData(currentUserAlias);
      setProjects(loadedProjects);
      setTeam(loadedTeam);
    } catch (error) {
      console.error('Error loading data:', error);
      alert(`Error loading data from backend: \n${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Derive Current User object
  const currentUser = useMemo(() => {
    if (currentUserAlias === 'admin') return { alias: 'admin', isManager: true, name: 'Admin', role: 'System Admin' };
    return team.find(m => m.alias === currentUserAlias) || { alias: currentUserAlias, isManager: false, name: 'Unknown' };
  }, [team, currentUserAlias]);

  // Filter team based on visibility rules
  const visibleTeam = useMemo(() => {
    if (currentUserAlias === 'admin') return team; // Admin sees all

    if (currentUser.isManager) {
      // Manager sees themselves and their direct reports
      return team.filter(m => m.alias === currentUser.alias || currentUser.directReports?.includes(m.alias));
    } else {
      // IC sees only themselves
      return team.filter(m => m.alias === currentUser.alias);
    }
  }, [team, currentUser, currentUserAlias]);

  // Filter projects by search AND visibility
  const filteredProjects = useMemo(() => {
    let baseProjects = projects;

    // Apply visibility filter
    if (currentUserAlias !== 'admin') {
      baseProjects = projects.filter(p => {
        // A project is visible if it is assigned to any distinct user in our visibleTeam
        const assignedAliases = p.assignments.map(a => {
          // The assignment stores userId as the email. Let's find the member by email.
          const member = team.find(m => m.email === a.userId);
          return member ? member.alias : a.userId;
        });

        return visibleTeam.some(vm => assignedAliases.includes(vm.alias));
      });
    }

    if (!searchQuery) return baseProjects;

    const query = searchQuery.toLowerCase();
    return baseProjects.filter(
      p =>
        p.opportunity.toLowerCase().includes(query) ||
        p.account.toLowerCase().includes(query) ||
        p.id.toLowerCase().includes(query)
    );
  }, [projects, searchQuery, visibleTeam, currentUserAlias, team]);

  // Calculate metrics
  const metrics = useMemo(() => calculateMetrics(filteredProjects), [filteredProjects]);

  // Determine if this is a "Manager of Managers" view
  const isManagerOfManagers = useMemo(() => {
    if (currentUserAlias === 'admin') return false;
    if (!currentUser.isManager || !currentUser.directReports || currentUser.directReports.length === 0) return false;

    // Check if ALL direct reports are managers themselves
    const reports = team.filter(m => currentUser.directReports.includes(m.alias));
    return reports.length > 0 && reports.every(r => r.isManager);
  }, [currentUser, currentUserAlias, team]);

  // Calculate rolled-up statistics for Manager of Managers
  const rolledUpStats = useMemo(() => {
    if (!isManagerOfManagers) return [];

    const reports = team.filter(m => currentUser.directReports.includes(m.alias));

    return reports.map(managerReport => {
      // Gather all indirect reports under this manager
      const subTeam = team.filter(m => m.managerChain.includes(managerReport.alias) || m.alias === managerReport.alias);
      const subTeamAliases = subTeam.map(m => m.alias);

      // Find all projects assigned to this subTeam
      const subProjects = projects.filter(p => {
        const assignedAliases = p.assignments.map(a => {
          const member = team.find(mbr => mbr.email === a.userId);
          return member ? member.alias : a.userId;
        });
        return subTeamAliases.some(alias => assignedAliases.includes(alias));
      });

      // Calculate aggregated stats
      const totalERs = subProjects.length;
      const totalOpptyValue = subProjects.reduce((sum, p) => sum + p.opportunityAmount, 0);

      // Calculate average load across the subteam for the current week
      const avgLoad = subTeam.length > 0
        ? Math.round(subTeam.reduce((sum, m) => sum + (m.currentLoad || 0), 0) / subTeam.length)
        : 0;

      return {
        managerInfo: managerReport,
        totalERs,
        totalOpptyValue,
        avgLoad,
        teamSize: subTeam.length
      };
    });
  }, [isManagerOfManagers, team, currentUser, projects]);

  // Derive sorting and pagination from filteredProjects
  const sortedProjects = useMemo(() => {
    return [...filteredProjects].sort((a, b) => {
      const dateA = a.startDate ? new Date(a.startDate).getTime() : 0;
      const dateB = b.startDate ? new Date(b.startDate).getTime() : 0;
      return dateB - dateA; // latest to oldest
    });
  }, [filteredProjects]);

  // Reset to page 1 if data filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [sortedProjects]);

  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedProjects.slice(start, start + itemsPerPage);
  }, [sortedProjects, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(sortedProjects.length / itemsPerPage);

  // Staffing handlers
  const handleOpenStaffing = (project) => {
    setSelectedProjectForStaffing(project);
    setStaffingDrawerOpen(true);
  };

  const handleAssignMember = (memberId) => {
    if (!selectedProjectForStaffing) return;

    // Check if already assigned
    if (selectedProjectForStaffing.assignments.some(a => a.userId === memberId)) {
      alert('This team member is already assigned to this project.');
      return;
    }

    // Determine role: first assignment is Owner, rest are Collaborators
    const hasOwner = selectedProjectForStaffing.assignments.some(a => a.role === 'Owner');
    const role = hasOwner ? 'Collaborator' : 'Owner';

    const updatedProjects = projects.map(p => {
      if (p.id === selectedProjectForStaffing.id) {
        return {
          ...p,
          assignments: [
            ...p.assignments,
            { userId: memberId, role, weeklyCapacity: [] }
          ]
        };
      }
      return p;
    });

    // Recalculate team loads using new function
    const updatedTeam = recalculateTeamLoads(team, updatedProjects);

    setProjects(updatedProjects);
    setTeam(updatedTeam);
    setStaffingDrawerOpen(false);
    setSelectedProjectForStaffing(null);
  };

  // Week range for heatmap
  const currentWeek = getWeekStart(new Date());
  const weeks = getWeekRange(currentWeek, 12); // 12 weeks for scrollable view

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading ER Command Center...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-600 flex overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className={`${sidebarCollapsed ? 'w-16' : 'w-64'} bg-white border-r border-slate-200 flex flex-col z-20 shadow-sm hidden md:flex transition-all duration-300 ease-in-out`}>
        <div className={`${sidebarCollapsed ? 'p-3' : 'p-6'} border-b border-slate-100`}>
          <div className="flex items-center justify-between">
            <div className={`flex items-center gap-2 text-blue-600 ${sidebarCollapsed ? 'justify-center w-full' : ''}`}>
              <LayoutGrid className="w-6 h-6 flex-shrink-0" />
              {!sidebarCollapsed && (
                <span className="text-lg font-bold tracking-tight text-slate-800">ER Command</span>
              )}
            </div>
          </div>
          {!sidebarCollapsed && (
            <div className="mt-1 text-xs text-slate-400 font-medium">MANAGER VIEW v2.0</div>
          )}
        </div>

        <nav className={`flex-1 ${sidebarCollapsed ? 'p-2' : 'p-4'} space-y-1`}>
          {!sidebarCollapsed && (
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
              Workspaces
            </div>
          )}
          <button
            className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'} px-3 py-2 text-sm font-medium rounded-lg text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors`}
            title="My ERs"
          >
            <Briefcase className="w-4 h-4 flex-shrink-0" />
            {!sidebarCollapsed && 'My ERs'}
          </button>
          <button
            className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'} px-3 py-2 text-sm font-medium rounded-lg bg-blue-50 text-blue-700`}
            title="Command Center"
          >
            <LayoutGrid className="w-4 h-4 flex-shrink-0" />
            {!sidebarCollapsed && 'Command Center'}
          </button>
          <button
            className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'} px-3 py-2 text-sm font-medium rounded-lg text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors`}
            title="Resource Pool"
          >
            <Users className="w-4 h-4 flex-shrink-0" />
            {!sidebarCollapsed && 'Resource Pool'}
          </button>
        </nav>

        <div className={`${sidebarCollapsed ? 'p-2' : 'p-4'} border-t border-slate-100`}>
          <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
              MG
            </div>
            {!sidebarCollapsed && (
              <div>
                <p className="text-sm font-medium text-slate-700">Manager</p>
                <p className="text-xs text-slate-400">Engineering Lead</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header & Metrics */}
        <header className="bg-white border-b border-slate-200 px-8 py-6">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors flex items-center justify-center"
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="w-5 h-5" />
                ) : (
                  <PanelLeftClose className="w-5 h-5" />
                )}
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Portfolio Overview</h1>
                <p className="text-slate-500 text-sm mt-1">
                  Manage team capacity, risks, and assignment priority.
                </p>
              </div>
            </div>
            <div className="flex gap-3 items-center">

              <div className="flex items-center gap-2 mr-4 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                <span className="text-xs font-medium text-slate-500">View As:</span>
                <select
                  value={currentUserAlias}
                  onChange={(e) => setCurrentUserAlias(e.target.value)}
                  className="text-sm font-medium bg-transparent border-none text-slate-800 focus:ring-0 cursor-pointer outline-none"
                >
                  <option value="admin">Global Admin</option>
                  {team.filter(m => m.isManager).map(m => (
                    <option key={m.alias} value={m.alias}>Manager ({m.name})</option>
                  ))}
                  {team.filter(m => !m.isManager).map(m => (
                    <option key={m.alias} value={m.alias}>IC ({m.name})</option>
                  ))}
                </select>
              </div>

              <button
                onClick={reloadData}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200"
              >
                <ArrowUpRight className="w-4 h-4" /> Refresh Data
              </button>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Pipeline Health
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-bold text-slate-800">{metrics.accepted}</span>
                  <span className="text-xs text-slate-500">Accepted</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">At Risk</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-bold text-slate-800">{metrics.atRisk}</span>
                  <span className="text-xs text-slate-500">Projects</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Completed</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-bold text-slate-800">{metrics.completed}</span>
                  <span className="text-xs text-slate-500">This Quarter</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Total Value
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-bold text-slate-800">
                    {formatCurrency(metrics.totalValue)}
                  </span>
                  <span className="text-xs text-emerald-600 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Pipeline
                  </span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                <Briefcase className="w-5 h-5" />
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-auto p-8 space-y-8">
          {/* Section 1: Command Center Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h2 className="font-semibold text-slate-800">Engagement Priority</h2>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search ERs..."
                  className="pl-9 pr-4 py-1.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {projects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">No Data Loaded</h3>
                <p className="text-sm text-slate-500 text-center max-w-md mb-6">
                  Ensure the Python backend is running on `localhost:8000` to fetch data.
                </p>
                <button
                  onClick={reloadData}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200"
                >
                  <ArrowUpRight className="w-4 h-4" /> Try Again
                </button>
              </div>
            ) : (
                <div className="overflow-x-auto">
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <table className="w-full min-w-max text-sm text-left">
                      <thead className="bg-slate-50 text-slate-500 font-medium">
                    <tr>
                      <th className="w-10 px-4 py-3"></th>
                      <th className="px-4 py-3">Rank</th>
                          <th className="px-4 py-3 min-w-[250px]">Engagement Details</th>
                          <th className="px-4 py-3 whitespace-nowrap">Status & Health</th>
                          <th className="px-4 py-3 whitespace-nowrap">Start & End</th>
                          <th className="px-4 py-3 min-w-[150px]">Oppty Stage & Value</th>
                          <th className="px-4 py-3 min-w-[150px]">Workload Stage & Val</th>
                          <th className="px-4 py-3 min-w-[150px]">Product Type</th>
                          <th className="px-4 py-3 min-w-[200px]">Assignees & Owner</th>
                          <th className="px-4 py-3 min-w-[300px]">Description</th>
                    </tr>
                  </thead>
                  <SortableContext
                        items={paginatedProjects.map(p => p.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <tbody className="divide-y divide-slate-100">
                          {paginatedProjects.map((project, idx) => (
                        <SortableRow
                          key={project.id}
                          project={project}
                              index={((currentPage - 1) * itemsPerPage) + idx}
                              team={team} // full team needed for assignment details
                          onOpenStaffing={handleOpenStaffing}
                          onRemoveAssignment={handleRemoveAssignment}
                        />
                      ))}
                    </tbody>
                  </SortableContext>
                </table>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                      <div className="sticky left-0 right-0 flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-white">
                        <div className="text-sm text-slate-500">
                          Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to <span className="font-medium">{Math.min(currentPage * itemsPerPage, sortedProjects.length)}</span> of <span className="font-medium">{sortedProjects.length}</span> results
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1.5 text-sm font-medium border border-slate-200 rounded-md text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1.5 text-sm font-medium border border-slate-200 rounded-md text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </DndContext>
                </div>
            )}
          </div>

          {/* Section 2: Resource Heatmap */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="font-semibold text-slate-800">Resource Heatmap</h2>
            </div>
            {isManagerOfManagers ? (
              <div className="bg-slate-50/50 p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rolledUpStats.map(stat => (
                    <div key={stat.managerInfo.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-700">
                          {stat.managerInfo.avatar}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-800 text-base">{stat.managerInfo.name}</h3>
                          <p className="text-xs text-slate-500">{stat.teamSize} Team Members</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                          <span className="text-sm text-slate-500">Active ERs</span>
                          <span className="font-semibold text-slate-800">{stat.totalERs}</span>
                        </div>
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                          <span className="text-sm text-slate-500">Pipeline Value</span>
                          <span className="font-semibold text-slate-800">{formatCurrency(stat.totalOpptyValue)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-500">Avg Weekly Load</span>
                          <span className={`text-sm font-bold px-2 py-0.5 rounded ${stat.avgLoad > 100 ? 'bg-rose-100 text-rose-700' : stat.avgLoad >= 80 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {stat.avgLoad}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse min-w-max">
                    <thead className="bg-slate-50 text-slate-500 font-medium sticky top-0">
                      <tr>
                        <th className="px-3 py-2 whitespace-nowrap sticky left-0 bg-slate-50 z-10 border-r border-slate-200 w-44">Team Member</th>
                        {weeks.map((week, idx) => (
                          <th key={idx} className="px-0.5 py-2 text-center text-xs whitespace-nowrap flex-1">
                            {week.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {visibleTeam.map(member => (
                        <tr key={member.id} className="hover:bg-slate-50/50">
                          <td className="px-3 py-2 sticky left-0 bg-white z-10 border-r border-slate-200 w-44">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                                {member.avatar}
                              </div>
                              <div className="min-w-0">
                                <div className="font-medium text-slate-800 text-sm truncate">{member.name}</div>
                                <div className="text-xs text-slate-400 truncate">{member.role}</div>
                              </div>
                            </div>
                          </td>
                          {/* Weekly loads calculated from project assignments - shows 0% if no assignments */}
                          {weeks.map((_, idx) => (
                            <td key={idx} className="px-0.5 py-1">
                              <HeatmapCell load={member.weeklyLoads?.[idx] ?? 0} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
            )}
          </div>
        </div>
      </main>

      {/* Staffing Drawer */}
      {staffingDrawerOpen && (
        <>
          <div
            className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm z-30"
            onClick={() => setStaffingDrawerOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-96 bg-white shadow-2xl z-40 flex flex-col border-l border-slate-200 transform transition-transform duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg text-slate-800">Staffing</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Assign resource to{' '}
                  <span className="text-blue-600 font-medium">
                    {selectedProjectForStaffing?.opportunity}
                  </span>
                </p>
              </div>
              <button
                onClick={() => setStaffingDrawerOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Context Card */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-blue-700 uppercase">Requirements</span>
                  <span className="text-xs font-semibold bg-white px-2 py-0.5 rounded text-blue-600 border border-blue-200">
                    {selectedProjectForStaffing?.techComplexity} Complexity
                  </span>
                </div>
                <div className="space-y-1 text-sm text-blue-800">
                  <p>
                    •{' '}
                    {selectedProjectForStaffing?.opportunityAmount > 100000
                      ? 'High Value Opportunity'
                      : 'Standard Engagement'}
                  </p>
                  <p>• Start Date: {formatDate(selectedProjectForStaffing?.startDate)}</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wide">
                  Recommended Resources
                </h4>
                {team.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-500">No team members available. Upload CSV to load team data.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {team.map(member => (
                      <div
                        key={member.id}
                        className={`group p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                          member.currentLoad > 100
                            ? 'opacity-60 border-slate-100 bg-slate-50 cursor-not-allowed'
                            : 'border-slate-200 hover:border-blue-400 hover:shadow-md bg-white'
                        }`}
                        onClick={() => member.currentLoad <= 100 && handleAssignMember(member.id)}
                      >
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                          {member.avatar}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <div className="font-medium text-slate-800 text-sm">{member.name}</div>
                            <div
                              className={`text-xs font-bold px-2 py-0.5 rounded ${
                                member.currentLoad > 100
                                  ? 'bg-rose-100 text-rose-700'
                                  : member.currentLoad >= 80
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {member.currentLoad}% Load
                            </div>
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">{member.role}</div>
                        </div>
                        {member.currentLoad <= 100 && (
                          <div className="opacity-0 group-hover:opacity-100">
                            <Plus className="w-4 h-4 text-blue-600" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 text-center">
              <p className="text-xs text-slate-400">Click to assign resource</p>
            </div>
          </div>
        </>
      )}

    </div>
  );
}
