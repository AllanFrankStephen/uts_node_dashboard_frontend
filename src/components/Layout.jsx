import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import {
    LayoutDashboard,
    Database,
    FileCheck,
    FolderKanban,
    MessageSquare,
    FileSpreadsheet,
    Users,
    LogOut,
    ChevronDown,
    Menu,
    X,
    Server // Added Server icon import
} from 'lucide-react';

const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'pm', 'superuser', 'user'] },
    { path: '/nodes', icon: Server, label: 'Venues', roles: ['admin', 'pm', 'viewer'] },
    { path: '/willingness', icon: FileCheck, label: 'Willingness', roles: ['admin', 'pm', 'superuser', 'user'] },
    { path: '/projects', icon: FolderKanban, label: 'Projects', roles: ['admin', 'pm', 'superuser', 'user'] },
    { path: '/chat', icon: MessageSquare, label: 'Chat', roles: ['admin', 'pm', 'superuser', 'user'] },
    { path: '/reports', icon: FileSpreadsheet, label: 'Reports', roles: ['admin', 'pm'] },
    { path: '/admin', icon: Users, label: 'Admin', roles: ['admin'] },
];

function Layout() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const filteredNavItems = navItems.filter(item =>
        item.roles.includes(user?.role)
    );

    const getPageTitle = () => {
        const item = navItems.find(item => item.path === location.pathname);
        return item?.label || 'Dashboard';
    };

    const getRoleBadge = (role) => {
        const colors = {
            admin: 'badge-error',
            pm: 'badge-warning',
            superuser: 'badge-info',
            user: 'badge-primary'
        };
        return colors[role] || 'badge-primary';
    };

    return (
        <div className="app-container">
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="modal-overlay"
                    style={{ zIndex: 90 }}
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">Node Dashboard</div>
                </div>

                <nav className="sidebar-nav">
                    {filteredNavItems.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                            end={item.path === '/'}
                        >
                            <item.icon size={20} />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <div className="user-avatar">
                            {user?.username?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div style={{ fontWeight: 500 }}>{user?.username}</div>
                            <span className={`badge ${getRoleBadge(user?.role)}`} style={{ fontSize: '0.65rem' }}>
                                {user?.role?.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <button
                        className="btn btn-secondary"
                        style={{ width: '100%', marginTop: '0.5rem' }}
                        onClick={logout}
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <header className="header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button
                            className="btn btn-icon btn-secondary"
                            style={{ display: 'none' }}
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                        <h1 className="header-title">{getPageTitle()}</h1>
                    </div>

                    <div className="header-actions">
                        <div className="user-dropdown">
                            <button
                                className="user-button"
                                onClick={() => setShowUserMenu(!showUserMenu)}
                            >
                                <div className="user-avatar">
                                    {user?.username?.charAt(0).toUpperCase()}
                                </div>
                                <span>{user?.username}</span>
                                <ChevronDown size={16} />
                            </button>

                            {showUserMenu && (
                                <div className="user-menu">
                                    <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)' }}>
                                        <div style={{ fontWeight: 500 }}>{user?.username}</div>
                                        <span className={`badge ${getRoleBadge(user?.role)}`}>
                                            {user?.role?.toUpperCase()}
                                        </span>
                                    </div>
                                    <button className="user-menu-item" onClick={logout}>
                                        <LogOut size={16} />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <div className="page-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

export default Layout;
