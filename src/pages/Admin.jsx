import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit, Trash2, X, Users, Shield } from 'lucide-react';

function Admin() {
    const { hasPermission, user } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'user'
    });

    const isAdmin = hasPermission('admin');

    useEffect(() => {
        if (isAdmin) {
            fetchUsers();
        }
    }, [isAdmin]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/users/');
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setSelectedUser(null);
        setFormData({ username: '', password: '', role: 'user' });
        setModalMode('create');
        setShowModal(true);
    };

    const handleEdit = (u) => {
        setSelectedUser(u);
        setFormData({ username: u.username, password: '', role: u.role });
        setModalMode('edit');
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (modalMode === 'create') {
                await axios.post('/users/', formData);
            } else {
                const updateData = { role: formData.role };
                if (formData.password) {
                    updateData.password = formData.password;
                }
                await axios.put(`/users/${selectedUser.id}`, updateData);
            }
            setShowModal(false);
            fetchUsers();
        } catch (error) {
            console.error('Error saving user:', error);
            alert(error.response?.data?.error || 'Error saving user');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            await axios.delete(`/users/${id}`);
            fetchUsers();
        } catch (error) {
            console.error('Error deleting user:', error);
            alert(error.response?.data?.error || 'Error deleting user');
        }
    };

    const getRoleBadge = (role) => {
        const badges = {
            admin: 'badge-error',
            pm: 'badge-warning',
            superuser: 'badge-info',
            user: 'badge-primary'
        };
        return badges[role] || 'badge-primary';
    };

    const getRoleLabel = (role) => {
        const labels = {
            admin: 'Admin',
            pm: 'Project Manager',
            superuser: 'Super User',
            user: 'User'
        };
        return labels[role] || role;
    };

    if (!isAdmin) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
                <Shield size={64} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
                <h2>Access Denied</h2>
                <p style={{ color: 'var(--text-secondary)' }}>
                    You do not have permission to access this page.
                </p>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Users size={24} />
                        User Management
                    </h2>
                    <div style={{ color: 'var(--text-secondary)' }}>
                        {users.length} users registered
                    </div>
                </div>
                <button className="btn btn-primary" onClick={handleCreate}>
                    <Plus size={18} />
                    Add User
                </button>
            </div>

            {/* Stats */}
            <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="stat-card error">
                    <div className="stat-value">{users.filter(u => u.role === 'admin').length}</div>
                    <div className="stat-label">Admins</div>
                </div>
                <div className="stat-card warning">
                    <div className="stat-value">{users.filter(u => u.role === 'pm').length}</div>
                    <div className="stat-label">Project Managers</div>
                </div>
                <div className="stat-card info">
                    <div className="stat-value">{users.filter(u => u.role === 'superuser').length}</div>
                    <div className="stat-label">Super Users</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{users.filter(u => u.role === 'user').length}</div>
                    <div className="stat-label">Users</div>
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div className="loading"><div className="spinner"></div></div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Role</th>
                                <th>Created At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td>{u.id}</td>
                                    <td style={{ fontWeight: 500 }}>
                                        {u.username}
                                        {u.id === user?.id && (
                                            <span className="badge badge-success" style={{ marginLeft: '0.5rem' }}>You</span>
                                        )}
                                    </td>
                                    <td>
                                        <span className={`badge ${getRoleBadge(u.role)}`}>
                                            {getRoleLabel(u.role)}
                                        </span>
                                    </td>
                                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button className="btn btn-icon btn-secondary" onClick={() => handleEdit(u)}>
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                className="btn btn-icon btn-danger"
                                                onClick={() => handleDelete(u.id)}
                                                disabled={u.id === user?.id}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">
                                {modalMode === 'create' ? 'Create User' : 'Edit User'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Username *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={formData.username}
                                    onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                                    disabled={modalMode === 'edit'}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    Password {modalMode === 'edit' ? '(leave empty to keep current)' : '*'}
                                </label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={formData.password}
                                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                                    required={modalMode === 'create'}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Role *</label>
                                <select
                                    className="form-select"
                                    value={formData.role}
                                    onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                                >
                                    <option value="user">User</option>
                                    <option value="superuser">Super User</option>
                                    <option value="pm">Project Manager</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                    <strong>Roles:</strong><br />
                                    • Admin: Full control, user management<br />
                                    • Project Manager: Create projects, set targets, export<br />
                                    • Super User: Add new node data, all updates<br />
                                    • User: Chat, update willingness/project status
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={handleSave}>
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Admin;
