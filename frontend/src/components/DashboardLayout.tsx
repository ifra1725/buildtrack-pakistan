import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';
import { Role } from '../types';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  CheckCheck,
  ChevronDown,
  ClipboardList,
  EyeOff,
  FileText,
  FolderKanban,
  Globe,
  HardHat,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShoppingCart,
  UserCog,
  Users,
  Wallet,
  X,
} from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: React.FC<any>;
  roles: Role[];
  group: 'WORKSPACE' | 'OPERATIONS' | 'GOVERNANCE';
}

const NAV_ITEMS: NavItem[] = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'PROJECT_MANAGER', 'CONTRACTOR'], group: 'WORKSPACE' },
  { to: '/app/projects', label: 'Projects', icon: Building2, roles: ['ADMIN', 'PROJECT_MANAGER', 'CONTRACTOR'], group: 'WORKSPACE' },
  { to: '/app/tasks', label: 'Tasks & Milestones', icon: FolderKanban, roles: ['ADMIN', 'PROJECT_MANAGER', 'CONTRACTOR'], group: 'WORKSPACE' },

  { to: '/app/contractors', label: 'Contractors', icon: HardHat, roles: ['ADMIN', 'PROJECT_MANAGER'], group: 'OPERATIONS' },
  { to: '/app/employees', label: 'Employees & Attendance', icon: Users, roles: ['ADMIN', 'PROJECT_MANAGER'], group: 'OPERATIONS' },
  { to: '/app/attendance', label: 'My Attendance', icon: CalendarCheck, roles: ['CONTRACTOR'], group: 'OPERATIONS' },
  { to: '/app/materials', label: 'Materials', icon: Package, roles: ['ADMIN', 'PROJECT_MANAGER'], group: 'OPERATIONS' },
  { to: '/app/purchase-requests', label: 'Purchase Requests', icon: ShoppingCart, roles: ['ADMIN', 'PROJECT_MANAGER', 'CONTRACTOR'], group: 'OPERATIONS' },
  { to: '/app/progress-reports', label: 'Progress Reports', icon: ClipboardList, roles: ['ADMIN', 'PROJECT_MANAGER', 'CONTRACTOR'], group: 'OPERATIONS' },
  { to: '/app/documents', label: 'Documents', icon: FileText, roles: ['ADMIN', 'PROJECT_MANAGER', 'CONTRACTOR'], group: 'OPERATIONS' },

  { to: '/app/budget', label: 'Budget & Expenses', icon: Wallet, roles: ['ADMIN'], group: 'GOVERNANCE' },
  { to: '/app/ai-risk', label: 'AI Risk Management', icon: ShieldAlert, roles: ['ADMIN', 'PROJECT_MANAGER'], group: 'GOVERNANCE' },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3, roles: ['ADMIN'], group: 'GOVERNANCE' },
  { to: '/app/users', label: 'User Management', icon: UserCog, roles: ['ADMIN'], group: 'GOVERNANCE' },
  { to: '/app/settings', label: 'Settings', icon: Settings, roles: ['ADMIN', 'PROJECT_MANAGER', 'CONTRACTOR'], group: 'GOVERNANCE' },
];

const GROUP_LABELS: Record<NavItem['group'], string> = {
  WORKSPACE: 'Workspace',
  OPERATIONS: 'Field & Procurement',
  GOVERNANCE: 'Control & System',
};

type SidebarMode = 'expanded' | 'collapsed' | 'hidden';
const SIDEBAR_STORAGE_KEY = 'buildtrack_sidebar_mode';

export const DashboardLayout: React.FC = () => {
  const {
    user,
    logout,
    materials,
    apiOnline,
    dataLoading,
    refreshAllData,
    showToast,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarMode, setSidebarMode] = useState<SidebarMode>(() => {
    const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (saved === 'expanded' || saved === 'collapsed' || saved === 'hidden') return saved;
    return 'expanded';
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const changeSidebarMode = (next: SidebarMode) => {
    setSidebarMode(next);
    localStorage.setItem(SIDEBAR_STORAGE_KEY, next);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const allowedNav = user ? NAV_ITEMS.filter((item) => item.roles.includes(user.role)) : [];
  const isRouteAllowed = allowedNav.some(
    (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`),
  );

  useEffect(() => {
    if (user && !isRouteAllowed && location.pathname !== '/app') {
      showToast('warning', 'Access Restricted', 'That module is restricted to another role.');
    }
  }, [user, isRouteAllowed, location.pathname, showToast]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isRouteAllowed && location.pathname !== '/app') {
    return <Navigate to="/app/dashboard" replace />;
  }

  const lowStockCount = materials.filter((m) => m.availableStock < m.minThreshold).length;
  const totalAlertCount = unreadCount;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/app/projects?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return 'border-l-rose-500 bg-rose-50/70';
      case 'HIGH':
        return 'border-l-blue-600 bg-blue-50/60';
      case 'MEDIUM':
        return 'border-l-sky-500 bg-sky-50/60';
      default:
        return 'border-l-slate-400 bg-slate-50';
    }
  };

  const getPriorityDot = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return 'bg-rose-500';
      case 'HIGH':
        return 'bg-blue-600';
      case 'MEDIUM':
        return 'bg-sky-500';
      default:
        return 'bg-slate-400';
    }
  };

  const formatTimeAgo = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const handleNotifClick = (id: string, actionUrl?: string) => {
    markNotificationRead(id);
    if (actionUrl) {
      const target = actionUrl.startsWith('/dashboard')
        ? actionUrl.replace('/dashboard', '/app')
        : actionUrl;
      navigate(target);
      setNotifOpen(false);
    }
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    showToast('info', 'Signed Out', 'You have logged out safely.');
    navigate('/login');
  };

  const userInitials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const groupedNav = (['WORKSPACE', 'OPERATIONS', 'GOVERNANCE'] as const)
    .map((group) => ({
      group,
      label: GROUP_LABELS[group],
      items: allowedNav.filter((item) => item.group === group),
    }))
    .filter((g) => g.items.length > 0);

  const renderSidebarInner = (collapsed: boolean, isMobile = false) => (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#081221] via-[#0B172A] to-[#081221] text-slate-300 select-none border-r border-amber-500/15">
      {/* Brand Header */}
      <div className={`h-16 px-4 border-b border-white/10 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed ? (
          <Link to="/" className="focus:outline-none">
            <BrandLogo light size="sm" />
          </Link>
        ) : (
          <Link
            to="/app/dashboard"
            title="BuildTrack Pakistan"
            className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#0F2942] to-[#2563EB] text-amber-300 font-bold flex items-center justify-center text-xs shadow-sm ring-1 ring-amber-400/40"
          >
            BT
          </Link>
        )}

        {isMobile ? (
          <button
            onClick={() => setMobileDrawerOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition"
            aria-label="Close mobile menu"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          !collapsed && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => changeSidebarMode('collapsed')}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition"
                title="Collapse sidebar to icons"
                aria-label="Collapse sidebar to icons"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
              <button
                onClick={() => changeSidebarMode('hidden')}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition"
                title="Hide sidebar"
                aria-label="Hide sidebar"
              >
                <EyeOff className="h-4 w-4" />
              </button>
            </div>
          )
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && !isMobile && (
        <div className="px-2 pt-3 flex flex-col items-center border-b border-white/10 pb-3">
          <button
            onClick={() => changeSidebarMode('expanded')}
            className="p-2 rounded-xl bg-white/5 hover:bg-blue-600 text-slate-200 hover:text-white transition"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Workspace Status Pill */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {user.role.replace('_', ' ')}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] px-2 py-0.5 rounded-full font-medium ${
                apiOnline ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${apiOnline ? 'bg-emerald-400 bt-live-dot' : 'bg-amber-400'}`} />
              {apiOnline ? 'PostgreSQL Live' : 'Offline Mode'}
            </span>
          </div>
        </div>
      )}

      {/* Organized Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groupedNav.map((grp) => (
          <div key={grp.group} className="space-y-1">
            {!collapsed && (
              <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {grp.label}
              </div>
            )}
            {grp.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => isMobile && setMobileDrawerOpen(false)}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group relative flex items-center ${collapsed ? 'justify-center px-2' : 'gap-2.5 px-3 hover:translate-x-1'} py-2 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-md shadow-blue-950/50 font-semibold ring-1 ring-amber-400/35'
                      : 'text-slate-300 hover:bg-white/[0.08] hover:text-white active:scale-[0.98]'
                  }`
                }
              >
                <item.icon className="h-4 w-4 shrink-0 opacity-90" />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {collapsed && (
                  <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity fixed left-[84px] z-50 px-2.5 py-1 rounded-lg bg-[#0B1526] text-white text-xs font-medium shadow-lg whitespace-nowrap border border-white/10">
                    {item.label}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer Actions */}
      <div className="p-3 border-t border-white/10 space-y-1">
        <Link
          to="/"
          title={collapsed ? 'Public Website' : undefined}
          className={`flex items-center ${collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'} py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-white/[0.07] hover:text-white transition`}
        >
          <Globe className="h-4 w-4 text-blue-400 shrink-0" />
          {!collapsed && <span>Public Website</span>}
        </Link>
        <button
          onClick={handleLogout}
          title={collapsed ? 'Sign Out' : undefined}
          className={`w-full flex items-center ${collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'} py-2 rounded-xl text-xs font-medium text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 transition`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  const mainPaddingClass =
    sidebarMode === 'expanded'
      ? 'lg:pl-64'
      : sidebarMode === 'collapsed'
      ? 'lg:pl-20'
      : 'lg:pl-0';

  const desktopSidebarWidthClass =
    sidebarMode === 'expanded'
      ? 'w-64 opacity-100'
      : sidebarMode === 'collapsed'
      ? 'w-20 opacity-100'
      : 'w-0 opacity-0 pointer-events-none overflow-hidden';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex overflow-x-hidden">
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Workspace sidebar"
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-300 ${desktopSidebarWidthClass}`}
      >
        {renderSidebarInner(sidebarMode === 'collapsed', false)}
      </aside>

      {/* Mobile Slide-In Navigation Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          mobileDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
          onClick={() => setMobileDrawerOpen(false)}
          aria-hidden="true"
        />
        <aside
          aria-label="Mobile navigation"
          className={`relative w-64 max-w-[82vw] h-full shadow-2xl transform transition-transform duration-300 ${
            mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderSidebarInner(false, true)}
        </aside>
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 ${mainPaddingClass} flex flex-col min-w-0 transition-all duration-300`}>
        {/* Sleek Top Navigation Bar */}
        <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 max-w-lg min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#0F2942] hover:bg-slate-100 transition"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {sidebarMode === 'hidden' ? (
              <button
                onClick={() => changeSidebarMode('expanded')}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F2942] text-white text-xs font-semibold hover:bg-[#1B3B5C] transition shadow-sm"
                title="Restore hidden sidebar"
                aria-label="Show sidebar"
              >
                <PanelLeftOpen className="h-4 w-4 text-blue-300" />
                <span>Show Sidebar</span>
              </button>
            ) : (
              <button
                onClick={() => changeSidebarMode(sidebarMode === 'expanded' ? 'collapsed' : 'expanded')}
                className="hidden lg:inline-flex p-2 rounded-xl text-slate-500 hover:text-[#0F2942] hover:bg-slate-100 transition"
                title={sidebarMode === 'expanded' ? 'Collapse sidebar' : 'Expand sidebar'}
                aria-label="Toggle sidebar width"
              >
                {sidebarMode === 'expanded' ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
              </button>
            )}

            <form onSubmit={handleSearch} className="relative flex-1 hidden sm:block">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects, contractors, cities..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-100/80 border border-slate-200/80 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              onClick={() => {
                refreshAllData();
                showToast('info', 'Data Refreshed', 'Synced live records from PostgreSQL.');
              }}
              disabled={dataLoading}
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-[#0F2942] transition disabled:opacity-50 bt-btn"
              title="Refresh data from PostgreSQL"
              aria-label="Refresh data"
            >
              <RefreshCw className={`h-4 w-4 ${dataLoading ? 'animate-spin text-blue-600' : ''}`} />
            </button>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-600 hover:text-[#0F2942] transition bt-btn"
                aria-label="Notifications"
                aria-expanded={notifOpen}
              >
                <Bell className="h-4.5 w-4.5" />
                {totalAlertCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                    {totalAlertCount > 9 ? '9+' : totalAlertCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="bt-modal-enter absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200/90 z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-[#0F1D32]">
                    <div>
                      <span className="text-sm font-semibold text-white">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="ml-2 text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full font-semibold">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-[11px] text-blue-300 hover:text-white flex items-center gap-1 font-medium transition"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-400">
                        <Bell className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                        <p className="text-xs font-medium">All caught up! No notifications yet.</p>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => handleNotifClick(notif.id, notif.actionUrl)}
                          className={`p-3.5 flex items-start gap-3 cursor-pointer hover:bg-slate-50 transition border-l-4 ${
                            !notif.read ? getPriorityColor(notif.priority) : 'border-l-transparent bg-white opacity-75'
                          }`}
                        >
                          <div className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${!notif.read ? getPriorityDot(notif.priority) : 'bg-slate-300'}`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-xs ${!notif.read ? 'font-bold text-[#0F2942]' : 'font-medium text-slate-600'} truncate`}>
                                {notif.title}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  dismissNotification(notif.id);
                                }}
                                className="text-slate-300 hover:text-rose-500 transition shrink-0 p-0.5"
                                title="Dismiss"
                                aria-label="Dismiss notification item"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">{notif.message}</p>
                            <div className="flex items-center justify-between mt-1.5">
                              {notif.fromUserName && <span className="text-[10px] text-slate-400">From: {notif.fromUserName}</span>}
                              <span className="text-[10px] text-slate-400 ml-auto">{formatTimeAgo(notif.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {user.role !== 'CONTRACTOR' && lowStockCount > 0 && (
                    <div
                      className="px-4 py-2.5 bg-blue-50 border-t border-blue-100 text-xs text-blue-900 font-medium flex items-center gap-2 cursor-pointer hover:bg-blue-100/70 transition"
                      onClick={() => { navigate('/app/materials'); setNotifOpen(false); }}
                    >
                      <AlertTriangle className="h-3.5 w-3.5 text-blue-600" />
                      {lowStockCount} materials below minimum stock threshold
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative pl-2.5 border-l border-slate-200/80" ref={profileRef}>
              <button
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 p-1 pr-2 rounded-xl hover:bg-slate-100 transition bt-btn"
                aria-label="User profile menu"
                aria-expanded={profileOpen}
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-8 w-8 rounded-full object-cover shadow-sm ring-2 ring-amber-400/50"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-[#0F2942] text-white flex items-center justify-center text-xs font-semibold shadow-sm ring-2 ring-blue-100">
                    {userInitials}
                  </div>
                )}
                <div className="hidden md:block text-left leading-tight">
                  <div className="text-xs font-semibold text-[#0F2942] max-w-[135px] truncate">{user.name}</div>
                  <div className="text-[10px] text-blue-600 font-semibold">{user.role.replace('_', ' ')}</div>
                </div>
                <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileOpen && (
                <div className="bt-modal-enter absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 z-50 overflow-hidden">
                  <div className="p-4 bg-[#0F1D32] text-white">
                    <div className="text-xs font-semibold truncate">{user.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                    <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-semibold">
                      {user.role.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="p-2 space-y-1 text-xs">
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/app/settings');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#0F2942] hover:bg-slate-100 font-medium transition"
                    >
                      <Settings className="h-4 w-4 text-slate-500" />
                      {user.role === 'ADMIN' ? 'Platform Settings' : 'Account Profile'}
                    </button>
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#0F2942] hover:bg-slate-100 font-medium transition"
                    >
                      <Globe className="h-4 w-4 text-blue-600" /> Public Portfolio Website
                    </button>
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 font-semibold transition"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <div key={location.pathname} className="bt-page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
