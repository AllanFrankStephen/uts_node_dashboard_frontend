import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Edit, Trash2, Eye, X, ChevronLeft, ChevronRight } from 'lucide-react';

const CreatableSelect = ({ label, options, value, onChange }) => {
    const [isCustom, setIsCustom] = useState(false);

    // If value is present and NOT in options, show custom input by default
    useEffect(() => {
        if (value && options && !options.includes(value)) {
            setIsCustom(true);
        }
    }, [value, options]);

    return (
        <div className="form-group">
            <label className="form-label">{label}</label>
            {isCustom ? (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                        type="text"
                        className="form-input"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={`Enter new ${label}`}
                        autoFocus
                    />
                    <button
                        className="btn btn-secondary"
                        onClick={() => { setIsCustom(false); onChange(''); }}
                        title="Select from list"
                        type="button"
                    >
                        <X size={16} />
                    </button>
                </div>
            ) : (
                <select
                    className="form-select"
                    value={options.includes(value) ? value : ''}
                    onChange={(e) => {
                        if (e.target.value === '__add_new__') {
                            setIsCustom(true);
                            onChange('');
                        } else {
                            onChange(e.target.value);
                        }
                    }}
                >
                    <option value="">Select {label}...</option>
                    {options.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                    ))}
                    <option value="__add_new__" style={{ fontWeight: 'bold' }}>+ Add New {label}</option>
                </select>
            )}
        </div>
    );
};


function Nodes() {
    const { hasPermission, user } = useAuth();
    const [nodes, setNodes] = useState([]);
    const [filters, setFilters] = useState({ zones: [], states: [], cities: [] });
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

    const [search, setSearch] = useState('');
    const [selectedZone, setSelectedZone] = useState('');
    const [selectedState, setSelectedState] = useState('');
    const [selectedCity, setSelectedCity] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('view');
    const [selectedNode, setSelectedNode] = useState(null);
    const [formData, setFormData] = useState({});
    const [deleteConfirmation, setDeleteConfirmation] = useState({ show: false, nodeId: null, password: '' });

    const canEdit = hasPermission(['admin', 'superuser']);

    useEffect(() => {
        fetchFilters();
    }, []);

    useEffect(() => {
        fetchNodes();
    }, [pagination.page, search, selectedZone, selectedState, selectedCity]);

    const fetchFilters = async () => {
        try {
            const response = await axios.get('/nodes/filters');
            setFilters(response.data);
        } catch (error) {
            console.error('Error fetching filters:', error);
        }
    };

    const fetchNodes = async () => {
        setLoading(true);
        try {
            const params = {
                page: pagination.page,
                per_page: 20,
                ...(search && { search }),
                ...(selectedZone && { zone: selectedZone }),
                ...(selectedState && { state: selectedState }),
                ...(selectedCity && { city: selectedCity })
            };
            const response = await axios.get('/nodes/', { params });
            setNodes(response.data.nodes);
            setPagination(prev => ({
                ...prev,
                pages: response.data.pages,
                total: response.data.total
            }));
        } catch (error) {
            console.error('Error fetching nodes:', error);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text) => {
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            // Could add toast notification here
            console.log('Copied to clipboard');
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    };

    const handleView = (node) => {
        setSelectedNode(node);
        setModalMode('view');
        setShowModal(true);
    };

    const handleEdit = (node) => {
        setSelectedNode(node);
        setFormData(node);
        setModalMode('edit');
        setShowModal(true);
    };

    const handleCreate = () => {
        setSelectedNode(null);
        setFormData({});
        setModalMode('create');
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (modalMode === 'create') {
                await axios.post('/nodes/', formData);
            } else {
                await axios.put(`/nodes/${selectedNode.id}`, formData);
            }
            setShowModal(false);
            fetchNodes();
        } catch (error) {
            console.error('Error saving node:', error);
            alert(error.response?.data?.error || 'Error saving node');
        }
    };

    const handleDelete = (id) => {
        setDeleteConfirmation({ show: true, nodeId: id, password: '' });
    };

    const confirmDelete = async () => {
        if (!deleteConfirmation.password) {
            alert('Please enter your password to confirm deletion.');
            return;
        }

        try {
            // Verify password by attempting login (or verify-password if endpoint existed)
            // Using login as a proxy for password verification
            await axios.post('/auth/login', {
                username: user.username,
                password: deleteConfirmation.password
            });

            // If login success, proceed with delete
            await axios.delete(`/nodes/${deleteConfirmation.nodeId}`);

            setDeleteConfirmation({ show: false, nodeId: null, password: '' });
            fetchNodes(); // Refresh list
        } catch (error) {
            console.error('Error confirming delete:', error);
            if (error.response?.status === 401) {
                alert('Incorrect password. Deletion cancelled.');
            } else {
                alert(error.response?.data?.error || 'Error deleting node');
            }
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
            {/* Filters */}
            <div className="filters-bar">
                <div className="search-box" style={{ flex: 1, maxWidth: '300px' }}>
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search venues..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPagination(prev => ({ ...prev, page: 1 }));
                        }}
                    />
                </div>

                <div className="filter-group">
                    <label className="filter-label">Zone</label>
                    <select
                        className="form-select"
                        style={{ minWidth: '150px' }}
                        value={selectedZone}
                        onChange={(e) => {
                            setSelectedZone(e.target.value);
                            setPagination(prev => ({ ...prev, page: 1 }));
                        }}
                    >
                        <option value="">All Zones</option>
                        {filters.zones.map(z => (
                            <option key={z} value={z}>{z}</option>
                        ))}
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
                        {filters.states.map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label className="filter-label">City</label>
                    <select
                        className="form-select"
                        style={{ minWidth: '150px' }}
                        value={selectedCity}
                        onChange={(e) => {
                            setSelectedCity(e.target.value);
                            setPagination(prev => ({ ...prev, page: 1 }));
                        }}
                    >
                        <option value="">All Cities</option>
                        {filters.cities.map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>

                {canEdit && (
                    <button className="btn btn-primary" onClick={handleCreate} style={{ marginLeft: 'auto' }}>
                        <Plus size={18} />
                        Add Venue
                    </button>
                )}
            </div>

            {/* Results Count */}
            <div style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                Showing {nodes.length} of {pagination.total} venues
            </div>

            {/* Table */}
            {loading ? (
                <div className="loading"><div className="spinner"></div></div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>S.No</th>
                                <th>Venue Name</th>
                                <th>State</th>
                                <th>City</th>
                                <th>Max Nodes</th>
                                <th>Willingness</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {nodes.map(node => (
                                <tr key={node.id}>
                                    <td>{node.s_no}</td>
                                    <td style={{ fontWeight: 500 }}>{node.node_name}</td>
                                    <td>{node.state}</td>
                                    <td>{node.city}</td>
                                    <td>{node.max_nodes}</td>
                                    <td>
                                        <span className={`badge ${getStatusBadge(node.willingness_status)}`}>
                                            {node.willingness_status?.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button className="btn btn-icon btn-secondary" onClick={() => handleView(node)}>
                                                <Eye size={16} />
                                            </button>
                                            {canEdit && (
                                                <>
                                                    <button className="btn btn-icon btn-secondary" onClick={() => handleEdit(node)}>
                                                        <Edit size={16} />
                                                    </button>
                                                    <button className="btn btn-icon btn-danger" onClick={() => handleDelete(node.id)}>
                                                        <Trash2 size={16} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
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

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px' }}>
                        <div className="modal-header">
                            <h3 className="modal-title">
                                {modalMode === 'view' ? 'Venue Details' : modalMode === 'create' ? 'Create Venue' : 'Edit Venue'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            {modalMode === 'view' ? (
                                <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        {Object.entries(selectedNode || {}).map(([key, value]) => {
                                            if (key === 'contacts' && Array.isArray(value)) {
                                                return (
                                                    <div key={key} style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                                                        <h4 style={{ marginBottom: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Contact Details</h4>
                                                        {value.length > 0 ? (
                                                            <div className="table-container">
                                                                <table className="table">
                                                                    <thead>
                                                                        <tr>
                                                                            <th>Name</th>
                                                                            <th>Designation</th>
                                                                            <th>Phone</th>
                                                                            <th>Email</th>
                                                                            <th>Primary</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody>
                                                                        {value.map((c, i) => (
                                                                            <tr key={i}>
                                                                                <td>{c.name}</td>
                                                                                <td>{c.designation || '-'}</td>
                                                                                <td
                                                                                    onClick={() => copyToClipboard(c.phone)}
                                                                                    style={{ cursor: c.phone ? 'pointer' : 'default', textDecoration: c.phone ? 'underline' : 'none', textDecorationStyle: 'dotted' }}
                                                                                    title={c.phone ? "Click to copy" : ""}
                                                                                >
                                                                                    {c.phone || '-'}
                                                                                </td>
                                                                                <td
                                                                                    onClick={() => copyToClipboard(c.email)}
                                                                                    style={{ cursor: c.email ? 'pointer' : 'default', textDecoration: c.email ? 'underline' : 'none', textDecorationStyle: 'dotted' }}
                                                                                    title={c.email ? "Click to copy" : ""}
                                                                                >
                                                                                    {c.email || '-'}
                                                                                </td>
                                                                                <td>{c.is_primary ? 'Yes' : 'No'}</td>
                                                                            </tr>
                                                                        ))}
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        ) : (
                                                            <div style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No contact details available</div>
                                                        )}
                                                    </div>
                                                );
                                            }
                                            if (typeof value === 'object' && value !== null) return null;
                                            return (
                                                <div key={key}>
                                                    <label className="form-label">{key.replace(/_/g, ' ')}</label>
                                                    <div style={{ padding: '0.5rem', background: 'var(--bg-tertiary)', borderRadius: '6px', wordBreak: 'break-all' }}>
                                                        {value?.toString() || '-'}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '0.5rem' }}>
                                    <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Basic Details</h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                                        <div className="form-group">
                                            <label className="form-label">Venue Name</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={formData.node_name || ''}
                                                onChange={(e) => setFormData(prev => ({ ...prev, node_name: e.target.value }))}
                                            />
                                        </div>

                                        <CreatableSelect
                                            label="Zone"
                                            options={filters.zones || []}
                                            value={formData.zone || ''}
                                            onChange={(val) => setFormData(prev => ({ ...prev, zone: val }))}
                                        />

                                        <CreatableSelect
                                            label="State"
                                            options={filters.states || []}
                                            value={formData.state || ''}
                                            onChange={(val) => setFormData(prev => ({ ...prev, state: val }))}
                                        />

                                        <CreatableSelect
                                            label="City"
                                            options={filters.cities || []}
                                            value={formData.city || ''}
                                            onChange={(val) => setFormData(prev => ({ ...prev, city: val }))}
                                        />

                                        {['address', 'pin_code', 'max_nodes', 'city_tier', 'node_type', 'functionality_status', 'rating'].map(field => (
                                            <div key={field} className="form-group">
                                                <label className="form-label">{field.replace(/_/g, ' ')}</label>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    value={formData[field] || ''}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, [field]: e.target.value }))}
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                                        <h4 style={{ margin: 0 }}>Contact Details</h4>
                                        <button className="btn btn-sm btn-secondary" onClick={() => setFormData(prev => ({
                                            ...prev,
                                            contacts: [...(prev.contacts || []), { name: '', designation: '', phone: '', email: '', is_primary: false }]
                                        }))}>
                                            <Plus size={14} /> Add Contact
                                        </button>
                                    </div>

                                    {(formData.contacts || []).map((contact, index) => (
                                        <div key={index} style={{ background: 'var(--bg-tertiary)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', position: 'relative' }}>
                                            <button
                                                className="btn btn-icon btn-danger btn-sm"
                                                style={{ position: 'absolute', top: '0.5rem', right: '0.5rem' }}
                                                onClick={() => setFormData(prev => ({ ...prev, contacts: prev.contacts.filter((_, i) => i !== index) }))}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                                <div className="form-group">
                                                    <label className="form-label">Name *</label>
                                                    <input
                                                        type="text"
                                                        className="form-input"
                                                        value={contact.name}
                                                        placeholder="Contact Person Name"
                                                        onChange={e => {
                                                            const newContacts = [...formData.contacts];
                                                            newContacts[index].name = e.target.value;
                                                            setFormData(prev => ({ ...prev, contacts: newContacts }));
                                                        }}
                                                    />
                                                </div>
                                                <div className="form-group">
                                                    <label className="form-label">Designation</label>
                                                    <input type="text" className="form-input" value={contact.designation || ''} onChange={e => {
                                                        const newContacts = [...formData.contacts];
                                                        newContacts[index].designation = e.target.value;
                                                        setFormData(prev => ({ ...prev, contacts: newContacts }));
                                                    }} />
                                                </div>
                                                <div className="form-group">
                                                    <label className="form-label">Phone</label>
                                                    <input type="text" className="form-input" value={contact.phone || ''} onChange={e => {
                                                        const newContacts = [...formData.contacts];
                                                        newContacts[index].phone = e.target.value;
                                                        setFormData(prev => ({ ...prev, contacts: newContacts }));
                                                    }} />
                                                </div>
                                                <div className="form-group">
                                                    <label className="form-label">Email</label>
                                                    <input type="text" className="form-input" value={contact.email || ''} onChange={e => {
                                                        const newContacts = [...formData.contacts];
                                                        newContacts[index].email = e.target.value;
                                                        setFormData(prev => ({ ...prev, contacts: newContacts }));
                                                    }} />
                                                </div>
                                                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <input type="checkbox" checked={contact.is_primary || false} onChange={e => {
                                                        const newContacts = [...formData.contacts];
                                                        newContacts[index].is_primary = e.target.checked;
                                                        setFormData(prev => ({ ...prev, contacts: newContacts }));
                                                    }} />
                                                    <label className="form-label" style={{ marginBottom: 0 }}>Primary Contact</label>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {(!formData.contacts || formData.contacts.length === 0) && (
                                        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem' }}>
                                            No contacts added. Click "Add Contact" to add one.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        {modalMode !== 'view' && (
                            <div className="modal-footer">
                                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button className="btn btn-primary" onClick={handleSave}>
                                    Save
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmation.show && (
                <div className="modal-overlay" onClick={() => setDeleteConfirmation({ show: false, nodeId: null, password: '' })}>
                    <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
                        <div className="modal-header">
                            <h3 className="modal-title">Confirm Deletion</h3>
                            <button className="modal-close" onClick={() => setDeleteConfirmation({ show: false, nodeId: null, password: '' })}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p style={{ marginBottom: '1rem' }}>
                                Are you sure you want to delete this venue? This action cannot be undone.
                            </p>
                            <div className="form-group">
                                <label className="form-label">Enter Password to Confirm</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={deleteConfirmation.password}
                                    onChange={(e) => setDeleteConfirmation(prev => ({ ...prev, password: e.target.value }))}
                                    placeholder="Your Login Password"
                                    autoFocus
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setDeleteConfirmation({ show: false, nodeId: null, password: '' })}>
                                Cancel
                            </button>
                            <button className="btn btn-danger" onClick={confirmDelete}>
                                Confirm Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Nodes;
