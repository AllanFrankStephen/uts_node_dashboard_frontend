import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Plus, X, MessageSquare, Download } from 'lucide-react';

function ProjectDetail() {
    const { id } = useParams();
    const { hasPermission, user } = useAuth();
    const [project, setProject] = useState(null);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [availableNodes, setAvailableNodes] = useState([]);
    const [selectedNodeId, setSelectedNodeId] = useState('');
    const [costPerNode, setCostPerNode] = useState('');
    const [assignedNodeCount, setAssignedNodeCount] = useState('');
    const [chats, setChats] = useState([]);
    const [newMessage, setNewMessage] = useState('');

    const canManage = hasPermission(['admin', 'pm']);

    useEffect(() => {
        fetchProject();
        fetchStats();
        fetchChats();
    }, [id]);

    const fetchProject = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`/projects/${id}`);
            setProject(response.data);
        } catch (error) {
            console.error('Error fetching project:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await axios.get(`/projects/${id}/stats`);
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const fetchChats = async () => {
        try {
            const response = await axios.get(`/chats/project/${id}`);
            setChats(response.data.chats || []);
        } catch (error) {
            console.error('Error fetching chats:', error);
        }
    };

    const fetchAvailableNodes = async () => {
        try {
            const response = await axios.get('/nodes/all');
            setAvailableNodes(response.data);
        } catch (error) {
            console.error('Error fetching nodes:', error);
        }
    };

    const handleAssign = async () => {
        if (!selectedNodeId) return;
        try {
            await axios.post(`/projects/${id}/nodes`, {
                node_id: parseInt(selectedNodeId),
                cost_per_node: costPerNode ? parseFloat(costPerNode) : null,
                assigned_node_count: assignedNodeCount ? parseInt(assignedNodeCount) : 0
            });
            setShowAssignModal(false);
            setSelectedNodeId('');
            setCostPerNode('');
            setAssignedNodeCount('');
            fetchProject();
            fetchStats();
        } catch (error) {
            console.error('Error assigning node:', error);
            alert(error.response?.data?.error || 'Error assigning node');
        }
    };

    const handleStatusChange = async (nodeId, newStatus) => {
        try {
            await axios.put(`/projects/${id}/nodes/${nodeId}`, { status: newStatus });
            fetchProject();
            fetchStats();
        } catch (error) {
            console.error('Error updating status:', error);
            alert(error.response?.data?.error || 'Error updating status');
        }
    };

    const handleRemoveNode = async (nodeId) => {
        if (!confirm('Remove this venue from the project?')) return;
        try {
            await axios.delete(`/projects/${id}/nodes/${nodeId}`);
            fetchProject();
            fetchStats();
        } catch (error) {
            console.error('Error removing node:', error);
        }
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim()) return;
        try {
            await axios.post(`/chats/project/${id}`, { message: newMessage });
            setNewMessage('');
            fetchChats();
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    const handleExport = async (type) => {
        try {
            const response = await axios.get(`/export/${type}/${id}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${type}_${id}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Error exporting:', error);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'badge-warning',
            communicating: 'badge-info',
            accepted: 'badge-success',
            denied: 'badge-error'
        };
        return badges[status] || 'badge-primary';
    };

    if (loading) {
        return <div className="loading"><div className="spinner"></div></div>;
    }

    if (!project) {
        return <div>Project not found</div>;
    }

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Link to="/projects" className="btn btn-icon btn-secondary">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h2 style={{ fontWeight: 600 }}>{project.project_name}</h2>
                        <div style={{ color: 'var(--text-secondary)' }}>{project.description}</div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {canManage && (
                        <>
                            <button className="btn btn-secondary" onClick={() => handleExport('project-tc')}>
                                <Download size={16} />
                                Export Project
                            </button>
                            <button className="btn btn-secondary" onClick={() => handleExport('cost-tc')}>
                                <Download size={16} />
                                Export Cost
                            </button>
                            <button className="btn btn-primary" onClick={() => { fetchAvailableNodes(); setShowAssignModal(true); }}>
                                <Plus size={18} />
                                Assign Venue
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Stats */}
            <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="stat-card">
                    <div className="stat-value">{stats?.total_nodes || 0}</div>
                    <div className="stat-label">Assigned Venues</div>
                </div>
                <div className="stat-card success">
                    <div className="stat-value">{stats?.accepted || 0}</div>
                    <div className="stat-label">Accepted</div>
                </div>
                <div className="stat-card info">
                    <div className="stat-value">{stats?.communicating || 0}</div>
                    <div className="stat-label">Communicating</div>
                </div>
                <div className="stat-card error">
                    <div className="stat-value">{stats?.denied || 0}</div>
                    <div className="stat-label">Denied</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                {/* Nodes Table */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Assigned Nodes</h3>
                    </div>
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Venue Name</th>
                                    <th>State</th>
                                    <th>City</th>
                                    <th>Status</th>
                                    <th>Cost/Node</th>
                                    <th>Count</th>
                                    <th>Total Cost</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {project.nodes?.map(node => (
                                    <tr key={node.id}>
                                        <td style={{ fontWeight: 500 }}>{node.node_name}</td>
                                        <td>{node.node_state}</td>
                                        <td>{node.node_city}</td>
                                        <td>
                                            <select
                                                className="form-select"
                                                style={{ minWidth: '130px' }}
                                                value={node.status}
                                                onChange={(e) => handleStatusChange(node.node_id, e.target.value)}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="communicating">Communicating</option>
                                                <option value="accepted">Accepted</option>
                                                <option value="denied">Denied</option>
                                            </select>
                                        </td>
                                        <td>{node.cost_per_node ? `₹${node.cost_per_node}` : '-'}</td>
                                        <td>{node.assigned_node_count || '-'}</td>
                                        <td style={{ fontWeight: 500 }}>
                                            {node.cost_per_node && node.assigned_node_count
                                                ? `₹${(node.cost_per_node * node.assigned_node_count).toLocaleString()}`
                                                : '-'}
                                        </td>
                                        <td>
                                            {canManage && (
                                                <button className="btn btn-icon btn-danger btn-sm" onClick={() => handleRemoveNode(node.node_id)}>
                                                    <X size={14} />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {(!project.nodes || project.nodes.length === 0) && (
                                    <tr>
                                        <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                            No venues assigned yet
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Chat */}
                <div className="card chat-container">
                    <div className="card-header">
                        <h3 className="card-title">
                            <MessageSquare size={18} style={{ marginRight: '0.5rem' }} />
                            Project Chat
                        </h3>
                    </div>
                    <div className="chat-messages">
                        {chats.map(chat => (
                            <div
                                key={chat.id}
                                className={`chat-message ${chat.user_id === user?.id ? 'own' : ''}`}
                            >
                                <div className="chat-message-header">
                                    <span>{chat.username}</span>
                                    <span>{new Date(chat.created_at).toLocaleTimeString()}</span>
                                </div>
                                <div>{chat.message}</div>
                            </div>
                        ))}
                        {chats.length === 0 && (
                            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                No messages yet
                            </div>
                        )}
                    </div>
                    <div className="chat-input-container">
                        <input
                            type="text"
                            className="form-input chat-input"
                            placeholder="Type a message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                        <button className="btn btn-primary" onClick={handleSendMessage}>
                            Send
                        </button>
                    </div>
                </div>
            </div>

            {/* Assign Modal */}
            {showAssignModal && (
                <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Assign Venue to Project</h3>
                            <button className="modal-close" onClick={() => setShowAssignModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Select Venue</label>
                                <select
                                    className="form-select"
                                    value={selectedNodeId}
                                    onChange={(e) => setSelectedNodeId(e.target.value)}
                                >
                                    <option value="">Select a venue...</option>
                                    {availableNodes.map(node => (
                                        <option key={node.id} value={node.id}>
                                            {node.node_name} - {node.state}, {node.city}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Cost per Node (₹)</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    placeholder="Enter cost..."
                                    value={costPerNode}
                                    onChange={(e) => setCostPerNode(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Assigned Node Count (Booking)</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    placeholder="Enter booking count..."
                                    value={assignedNodeCount}
                                    onChange={(e) => setAssignedNodeCount(e.target.value)}
                                />
                            </div>
                            {costPerNode && assignedNodeCount && (
                                <div style={{
                                    padding: '1rem',
                                    background: 'var(--bg-tertiary)',
                                    borderRadius: '8px',
                                    marginTop: '1rem',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Cost</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--primary)' }}>
                                        ₹{(parseFloat(costPerNode) * parseInt(assignedNodeCount)).toLocaleString()}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowAssignModal(false)}>
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={handleAssign}>
                                Assign
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProjectDetail;
