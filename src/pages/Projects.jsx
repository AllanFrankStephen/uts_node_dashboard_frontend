import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit, Trash2, Eye, X, FolderKanban } from 'lucide-react';

function Projects() {
    const { hasPermission } = useAuth();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [selectedProject, setSelectedProject] = useState(null);
    const [formData, setFormData] = useState({
        project_name: '',
        description: '',
        targets: []
    });
    const [states, setStates] = useState([]);

    const canCreate = hasPermission(['admin', 'pm']);

    useEffect(() => {
        fetchProjects();
        fetchStates();
    }, []);

    const fetchStates = async () => {
        try {
            const response = await axios.get('/nodes/filters');
            setStates(response.data.states);
        } catch (error) {
            console.error('Error fetching states:', error);
        }
    };

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/projects/');
            setProjects(response.data);
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setSelectedProject(null);
        setFormData({ project_name: '', description: '', targets: [] });
        setModalMode('create');
        setShowModal(true);
    };

    const handleEdit = (project) => {
        setSelectedProject(project);
        setFormData({
            project_name: project.project_name,
            description: project.description || '',
            targets: project.targets || []
        });
        setModalMode('edit');
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (modalMode === 'create') {
                await axios.post('/projects/', formData);
            } else {
                await axios.put(`/projects/${selectedProject.id}`, formData);
            }
            setShowModal(false);
            fetchProjects();
        } catch (error) {
            console.error('Error saving project:', error);
            alert(error.response?.data?.error || 'Error saving project');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this project?')) return;
        try {
            await axios.delete(`/projects/${id}`);
            fetchProjects();
        } catch (error) {
            console.error('Error deleting project:', error);
            alert(error.response?.data?.error || 'Error deleting project');
        }
    };

    const addTarget = () => {
        setFormData(prev => ({
            ...prev,
            targets: [...prev.targets, { state: '', city: '', target_count: 0 }]
        }));
    };

    const updateTarget = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            targets: prev.targets.map((t, i) => i === index ? { ...t, [field]: value } : t)
        }));
    };

    const removeTarget = (index) => {
        setFormData(prev => ({
            ...prev,
            targets: prev.targets.filter((_, i) => i !== index)
        }));
    };

    const getStatusBadge = (status) => {
        const badges = {
            active: 'badge-success',
            completed: 'badge-info',
            cancelled: 'badge-error'
        };
        return badges[status] || 'badge-primary';
    };

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ color: 'var(--text-secondary)' }}>
                    {projects.length} projects found
                </div>
                {canCreate && (
                    <button className="btn btn-primary" onClick={handleCreate}>
                        <Plus size={18} />
                        Create Project
                    </button>
                )}
            </div>

            {/* Projects Grid */}
            {loading ? (
                <div className="loading"><div className="spinner"></div></div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                    {projects.map(project => (
                        <div key={project.id} className="card" style={{ position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
                                <span className={`badge ${getStatusBadge(project.status)}`}>
                                    {project.status}
                                </span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                                <div className="stat-icon primary">
                                    <FolderKanban size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontWeight: 600, fontSize: '1.125rem' }}>{project.project_name}</h3>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                        {project.node_count} nodes assigned
                                    </div>
                                </div>
                            </div>

                            {project.description && (
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                                    {project.description}
                                </p>
                            )}

                            {project.targets && project.targets.length > 0 && (
                                <div style={{ marginBottom: '1rem' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                                        TARGETS
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {project.targets.map((t, i) => (
                                            <span key={i} className="badge badge-primary">
                                                {t.state}{t.city ? ` - ${t.city}` : ''}: {t.target_count}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                                <Link to={`/projects/${project.id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                                    <Eye size={16} />
                                    View Details
                                </Link>
                                {canCreate && (
                                    <>
                                        <button className="btn btn-icon btn-secondary btn-sm" onClick={() => handleEdit(project)}>
                                            <Edit size={16} />
                                        </button>
                                        <button className="btn btn-icon btn-danger btn-sm" onClick={() => handleDelete(project.id)}>
                                            <Trash2 size={16} />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">
                                {modalMode === 'create' ? 'Create Project' : 'Edit Project'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Project Name *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={formData.project_name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, project_name: e.target.value }))}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea
                                    className="form-textarea"
                                    rows={3}
                                    value={formData.description}
                                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                />
                            </div>

                            <div className="form-group">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                    <label className="form-label" style={{ marginBottom: 0 }}>Target Counts</label>
                                    <button className="btn btn-sm btn-secondary" onClick={addTarget}>
                                        <Plus size={14} />
                                        Add Target
                                    </button>
                                </div>

                                {formData.targets.map((target, index) => (
                                    <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                                        <select
                                            className="form-select"
                                            style={{ flex: 2 }}
                                            value={target.state}
                                            onChange={(e) => updateTarget(index, 'state', e.target.value)}
                                        >
                                            <option value="">Select State</option>
                                            {states.map(s => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                        <input
                                            type="text"
                                            className="form-input"
                                            style={{ flex: 2 }}
                                            placeholder="City (optional)"
                                            value={target.city || ''}
                                            onChange={(e) => updateTarget(index, 'city', e.target.value)}
                                        />
                                        <input
                                            type="number"
                                            className="form-input"
                                            style={{ flex: 1 }}
                                            placeholder="Count"
                                            value={target.target_count}
                                            onChange={(e) => updateTarget(index, 'target_count', parseInt(e.target.value) || 0)}
                                        />
                                        <button className="btn btn-icon btn-danger btn-sm" onClick={() => removeTarget(index)}>
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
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

export default Projects;
