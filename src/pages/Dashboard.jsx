import { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Database,
    FileCheck,
    FolderKanban,
    Users,
    TrendingUp,
    MapPin
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#22d3ee', '#8b5cf6'];

function Dashboard() {
    const [stats, setStats] = useState(null);
    const [stateWise, setStateWise] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, stateRes] = await Promise.all([
                axios.get('/dashboard/stats'),
                axios.get('/dashboard/state-wise')
            ]);
            setStats(statsRes.data);
            setStateWise(stateRes.data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                Failed to load dashboard data. Please try refreshing.
            </div>
        );
    }

    const willingnessData = stats ? [
        { name: 'Signed', value: stats.willingness?.signed || 0 },
        { name: 'Not Signed', value: stats.willingness?.not_signed || 0 },
        { name: 'Pending', value: stats.willingness?.pending || 0 }
    ] : [];

    const projectStatusData = stats ? [
        { name: 'Accepted', value: stats.node_status?.accepted || 0 },
        { name: 'Communicating', value: stats.node_status?.communicating || 0 },
        { name: 'Denied', value: stats.node_status?.denied || 0 },
        { name: 'Available', value: stats.node_status?.available || 0 }
    ] : [];

    return (
        <div>
            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon primary">
                        <Database size={24} />
                    </div>
                    <div className="stat-value">{stats?.total_nodes || 0}</div>
                    <div className="stat-label">Total Venues</div>
                </div>

                <div className="stat-card success">
                    <div className="stat-icon success">
                        <FileCheck size={24} />
                    </div>
                    <div className="stat-value">{stats.willingness?.signed || 0}</div>
                    <div className="stat-label">Total Signed Venues</div>
                </div>

                <div className="stat-card info">
                    <div className="stat-icon" style={{ background: 'rgba(34, 211, 238, 0.2)', color: 'var(--secondary)' }}>
                        <FolderKanban size={24} />
                    </div>
                    <div className="stat-value">{stats.node_status?.in_projects || 0}</div>
                    <div className="stat-label">Assigned to Projects</div>
                </div>

                <div className="stat-card warning">
                    <div className="stat-icon warning">
                        <TrendingUp size={24} />
                    </div>
                    <div className="stat-value">{stats.node_status?.available || 0}</div>
                    <div className="stat-label">Available for Projects</div>
                </div>
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Willingness Chart */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Willingness Status</h3>
                    </div>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={willingnessData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, value }) => `${name}: ${value}`}
                                >
                                    {willingnessData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        background: 'var(--bg-secondary)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '8px'
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Project Status Chart */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Project Status</h3>
                    </div>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={projectStatusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, value }) => `${name}: ${value}`}
                                >
                                    {projectStatusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        background: 'var(--bg-secondary)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '8px'
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* State-wise Breakdown */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">
                        <MapPin size={20} style={{ marginRight: '0.5rem' }} />
                        State-wise Breakdown
                    </h3>
                </div>
                <div style={{ height: `${Math.max(400, stateWise.length * 50)}px` }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stateWise} layout="vertical" margin={{ left: 20, right: 20, top: 20, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                            <XAxis type="number" stroke="var(--text-muted)" />
                            <YAxis dataKey="state" type="category" width={120} stroke="var(--text-muted)" fontSize={12} />
                            <Tooltip
                                contentStyle={{
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px'
                                }}
                            />
                            <Bar dataKey="total" name="Total" fill="#6366f1" radius={[0, 4, 4, 0]} />
                            <Bar dataKey="willingness_signed" name="Willingness Signed" fill="#10b981" radius={[0, 4, 4, 0]} />
                            <Bar dataKey="in_projects" name="In Projects" fill="#22d3ee" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* State Table */}
            <div className="card" style={{ marginTop: '1.5rem' }}>
                <div className="card-header">
                    <h3 className="card-title">State Details</h3>
                </div>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>State</th>
                                <th>Total Venues</th>
                                <th>Willingness Signed</th>
                                <th>Not Signed</th>
                                <th>In Projects</th>
                                <th>Available</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stateWise.map((state, index) => (
                                <tr key={index}>
                                    <td style={{ fontWeight: 500 }}>{state.state}</td>
                                    <td>{state.total}</td>
                                    <td>
                                        <span className="badge badge-success">{state.willingness_signed}</span>
                                    </td>
                                    <td>
                                        <span className="badge badge-error">{state.willingness_not_signed}</span>
                                    </td>
                                    <td>
                                        <span className="badge badge-info">{state.in_projects}</span>
                                    </td>
                                    <td>
                                        <span className="badge badge-warning">{state.available}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
