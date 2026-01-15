import { useState, useEffect } from 'react';
import axios from 'axios';
import { FileCheck, Search, ChevronLeft, ChevronRight } from 'lucide-react';

function Willingness() {
    const [data, setData] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [selectedStatus, setSelectedStatus] = useState('');
    const [selectedState, setSelectedState] = useState('');
    const [states, setStates] = useState([]);

    useEffect(() => {
        fetchStats();
        fetchStates();
    }, []);

    useEffect(() => {
        fetchData();
    }, [pagination.page, selectedStatus, selectedState]);

    const fetchStates = async () => {
        try {
            const response = await axios.get('/nodes/filters');
            setStates(response.data.states);
        } catch (error) {
            console.error('Error fetching states:', error);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await axios.get('/willingness/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching willingness stats:', error);
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const params = {
                page: pagination.page,
                per_page: 20,
                ...(selectedStatus && { status: selectedStatus }),
                ...(selectedState && { state: selectedState })
            };
            const response = await axios.get('/willingness/', { params });
            setData(response.data.willingness);
            setPagination(prev => ({
                ...prev,
                pages: response.data.pages,
                total: response.data.total
            }));
        } catch (error) {
            console.error('Error fetching willingness data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (nodeId, newStatus) => {
        try {
            await axios.put(`/willingness/${nodeId}`, { status: newStatus });
            fetchData();
            fetchStats();
        } catch (error) {
            console.error('Error updating willingness:', error);
            alert(error.response?.data?.error || 'Error updating willingness');
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            signed: 'badge-success',
            not_signed: 'badge-error',
            pending: 'badge-warning'
        };
        return badges[status] || 'badge-primary';
    };

    return (
        <div>
            {/* Stats Cards */}
            <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="stat-card success">
                    <div className="stat-icon success">
                        <FileCheck size={24} />
                    </div>
                    <div className="stat-value">{stats?.signed || 0}</div>
                    <div className="stat-label">Willingness Signed</div>
                </div>

                <div className="stat-card error">
                    <div className="stat-icon error">
                        <FileCheck size={24} />
                    </div>
                    <div className="stat-value">{stats?.not_signed || 0}</div>
                    <div className="stat-label">Not Signed</div>
                </div>

                <div className="stat-card warning">
                    <div className="stat-icon warning">
                        <FileCheck size={24} />
                    </div>
                    <div className="stat-value">{stats?.pending || 0}</div>
                    <div className="stat-label">Pending</div>
                </div>
            </div>

            {/* Filters */}
            <div className="filters-bar">
                <div className="filter-group">
                    <label className="filter-label">Status</label>
                    <select
                        className="form-select"
                        style={{ minWidth: '150px' }}
                        value={selectedStatus}
                        onChange={(e) => {
                            setSelectedStatus(e.target.value);
                            setPagination(prev => ({ ...prev, page: 1 }));
                        }}
                    >
                        <option value="">All Status</option>
                        <option value="signed">Signed</option>
                        <option value="not_signed">Not Signed</option>
                        <option value="pending">Pending</option>
                    </select>
                </div>

                <div className="filter-group">
                    <label className="filter-label">State</label>
                    <select
                        className="form-select"
                        style={{ minWidth: '150px' }}
                        value={selectedState}
                        onChange={(e) => {
                            setSelectedState(e.target.value);
                            setPagination(prev => ({ ...prev, page: 1 }));
                        }}
                    >
                        <option value="">All States</option>
                        {states.map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Results Count */}
            <div style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                Showing {data.length} of {pagination.total} records
            </div>

            {/* Table */}
            {loading ? (
                <div className="loading"><div className="spinner"></div></div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Venue Name</th>
                                <th>Zone</th>
                                <th>State</th>
                                <th>City</th>
                                <th>Current Status</th>
                                <th>Update Status</th>
                                <th>Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map(item => (
                                <tr key={item.id}>
                                    <td style={{ fontWeight: 500 }}>{item.node_name}</td>
                                    <td>{item.zone}</td>
                                    <td>{item.state}</td>
                                    <td>{item.city}</td>
                                    <td>
                                        <span className={`badge ${getStatusBadge(item.status)}`}>
                                            {item.status?.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td>
                                        <select
                                            className="form-select"
                                            style={{ minWidth: '120px' }}
                                            value={item.status}
                                            onChange={(e) => handleStatusChange(item.node_id, e.target.value)}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="signed">Signed</option>
                                            <option value="not_signed">Not Signed</option>
                                        </select>
                                    </td>
                                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {item.notes || '-'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination */}
            <div className="pagination">
                <button
                    className="pagination-btn"
                    disabled={pagination.page === 1}
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                >
                    <ChevronLeft size={18} />
                </button>
                <span style={{ color: 'var(--text-secondary)' }}>
                    Page {pagination.page} of {pagination.pages}
                </span>
                <button
                    className="pagination-btn"
                    disabled={pagination.page === pagination.pages}
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                >
                    <ChevronRight size={18} />
                </button>
            </div>

            {/* State-wise Stats */}
            {stats?.state_wise && stats.state_wise.length > 0 && (
                <div className="card" style={{ marginTop: '2rem' }}>
                    <div className="card-header">
                        <h3 className="card-title">State-wise Willingness Status</h3>
                    </div>
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>State</th>
                                    <th>Total</th>
                                    <th>Signed</th>
                                    <th>Not Signed</th>
                                    <th>Pending</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.state_wise.map((state, index) => (
                                    <tr key={index}>
                                        <td style={{ fontWeight: 500 }}>{state.state}</td>
                                        <td>{state.total}</td>
                                        <td><span className="badge badge-success">{state.signed}</span></td>
                                        <td><span className="badge badge-error">{state.not_signed}</span></td>
                                        <td><span className="badge badge-warning">{state.pending}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Willingness;
