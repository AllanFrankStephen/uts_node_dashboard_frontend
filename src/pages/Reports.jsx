import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Download, FileSpreadsheet, Calendar, Shield } from 'lucide-react';

function Reports() {
    const { hasPermission } = useAuth();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [filters, setFilters] = useState({ zones: [], states: [] });
    const [selectedState, setSelectedState] = useState('');
    const [selectedZone, setSelectedZone] = useState('');
    const [willingnessStatus, setWillingnessStatus] = useState('');

    const canExport = hasPermission(['admin', 'pm']);

    useEffect(() => {
        fetchProjects();
        fetchFilters();
    }, []);

    const fetchProjects = async () => {
        try {
            const response = await axios.get('/projects/');
            setProjects(response.data);
        } catch (error) {
            console.error('Error fetching projects:', error);
        }
    };

    const fetchFilters = async () => {
        try {
            const response = await axios.get('/nodes/filters');
            setFilters(response.data);
        } catch (error) {
            console.error('Error fetching filters:', error);
        }
    };

    const handleExport = async (endpoint, filename) => {
        setLoading(true);
        try {
            const response = await axios.get(endpoint, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Error exporting:', error);
            alert('Error exporting data');
        } finally {
            setLoading(false);
        }
    };

    const handleExportNodes = () => {
        let params = [];
        if (selectedState) params.push(`state=${encodeURIComponent(selectedState)}`);
        if (selectedZone) params.push(`zone=${encodeURIComponent(selectedZone)}`);
        if (willingnessStatus) params.push(`willingness_status=${encodeURIComponent(willingnessStatus)}`);

        const queryString = params.length > 0 ? `?${params.join('&')}` : '';
        handleExport(`/export/nodes${queryString}`, `nodes_export_${new Date().toISOString().split('T')[0]}.csv`);
    };

    if (!canExport) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
                <Shield size={64} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
                <h2>Access Denied</h2>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Only Admin and Project Managers can access reports.
                </p>
            </div>
        );
    }

    return (
        <div>
            {/* Admin Exports */}
            {hasPermission('admin') && (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <div className="card-header">
                        <h3 className="card-title">
                            <FileSpreadsheet size={20} style={{ marginRight: '0.5rem' }} />
                            Admin Reports
                        </h3>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                        {/* Daily Changes */}
                        <div style={{ padding: '1.5rem', background: 'var(--bg-tertiary)', borderRadius: '12px' }}>
                            <h4 style={{ marginBottom: '1rem' }}>Daily Changes</h4>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                                Export activity log for a specific date
                            </p>
                            <div className="form-group">
                                <label className="form-label">
                                    <Calendar size={14} style={{ marginRight: '0.5rem' }} />
                                    Select Date
                                </label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                />
                            </div>
                            <button
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                onClick={() => handleExport(`/export/daily-changes?date=${selectedDate}`, `daily_changes_${selectedDate}.csv`)}
                                disabled={loading}
                            >
                                <Download size={16} />
                                Export Daily Changes
                            </button>
                        </div>

                        {/* Work Status */}
                        <div style={{ padding: '1.5rem', background: 'var(--bg-tertiary)', borderRadius: '12px' }}>
                            <h4 style={{ marginBottom: '1rem' }}>Work Status</h4>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                                Export current status of all nodes, willingness, and project assignments
                            </p>
                            <button
                                className="btn btn-primary"
                                style={{ width: '100%', marginTop: '2.5rem' }}
                                onClick={() => handleExport('/export/work-status', `work_status_${new Date().toISOString().split('T')[0]}.csv`)}
                                disabled={loading}
                            >
                                <Download size={16} />
                                Export Work Status
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Node Export */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div className="card-header">
                    <h3 className="card-title">
                        <FileSpreadsheet size={20} style={{ marginRight: '0.5rem' }} />
                        Export Nodes
                    </h3>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="filter-group">
                        <label className="filter-label">State</label>
                        <select
                            className="form-select"
                            style={{ minWidth: '150px' }}
                            value={selectedState}
                            onChange={(e) => setSelectedState(e.target.value)}
                        >
                            <option value="">All States</option>
                            {filters.states?.map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label className="filter-label">Zone</label>
                        <select
                            className="form-select"
                            style={{ minWidth: '150px' }}
                            value={selectedZone}
                            onChange={(e) => setSelectedZone(e.target.value)}
                        >
                            <option value="">All Zones</option>
                            {filters.zones?.map(z => (
                                <option key={z} value={z}>{z}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label className="filter-label">Willingness</label>
                        <select
                            className="form-select"
                            style={{ minWidth: '150px' }}
                            value={willingnessStatus}
                            onChange={(e) => setWillingnessStatus(e.target.value)}
                        >
                            <option value="">All Status</option>
                            <option value="signed">Signed</option>
                            <option value="not_signed">Not Signed</option>
                            <option value="pending">Pending</option>
                        </select>
                    </div>

                    <button
                        className="btn btn-primary"
                        style={{ alignSelf: 'flex-end' }}
                        onClick={handleExportNodes}
                        disabled={loading}
                    >
                        <Download size={16} />
                        Export Nodes
                    </button>
                </div>
            </div>

            {/* Project Exports */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">
                        <FileSpreadsheet size={20} style={{ marginRight: '0.5rem' }} />
                        Project Reports
                    </h3>
                </div>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Project Name</th>
                                <th>Status</th>
                                <th>Nodes</th>
                                <th>Export Project Data</th>
                                <th>Export Cost Data</th>
                            </tr>
                        </thead>
                        <tbody>
                            {projects.map(project => (
                                <tr key={project.id}>
                                    <td style={{ fontWeight: 500 }}>{project.project_name}</td>
                                    <td>
                                        <span className={`badge ${project.status === 'active' ? 'badge-success' : 'badge-primary'}`}>
                                            {project.status}
                                        </span>
                                    </td>
                                    <td>{project.node_count}</td>
                                    <td>
                                        <button
                                            className="btn btn-sm btn-secondary"
                                            onClick={() => handleExport(`/export/project-tc/${project.id}`, `project_tc_${project.id}.csv`)}
                                            disabled={loading}
                                        >
                                            <Download size={14} />
                                            Project Data
                                        </button>
                                    </td>
                                    <td>
                                        <button
                                            className="btn btn-sm btn-secondary"
                                            onClick={() => handleExport(`/export/cost-tc/${project.id}`, `cost_tc_${project.id}.csv`)}
                                            disabled={loading}
                                        >
                                            <Download size={14} />
                                            Cost Data
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {projects.length === 0 && (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                        No projects found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Reports;
