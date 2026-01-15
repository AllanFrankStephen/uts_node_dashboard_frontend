import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Search, Send } from 'lucide-react';

function Chat() {
    const { user } = useAuth();
    const [nodes, setNodes] = useState([]);
    const [projects, setProjects] = useState([]);
    const [selectedType, setSelectedType] = useState('node');
    const [selectedId, setSelectedId] = useState(null);
    const [selectedName, setSelectedName] = useState('');
    const [chats, setChats] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedId) {
            fetchChats();
        }
    }, [selectedId, selectedType]);

    const fetchData = async () => {
        try {
            const [nodesRes, projectsRes] = await Promise.all([
                axios.get('/nodes/all'),
                axios.get('/projects')
            ]);
            setNodes(nodesRes.data);
            setProjects(projectsRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchChats = async () => {
        setLoading(true);
        try {
            const endpoint = selectedType === 'node'
                ? `/chats/node/${selectedId}`
                : `/chats/project/${selectedId}`;
            const response = await axios.get(endpoint);
            setChats(response.data.chats || []);
        } catch (error) {
            console.error('Error fetching chats:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedId) return;
        try {
            const endpoint = selectedType === 'node'
                ? `/chats/node/${selectedId}`
                : `/chats/project/${selectedId}`;
            await axios.post(endpoint, { message: newMessage });
            setNewMessage('');
            fetchChats();
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    const handleSelect = (id, name) => {
        setSelectedId(id);
        setSelectedName(name);
    };

    const filteredNodes = nodes.filter(n =>
        n.node_name?.toLowerCase().includes(search.toLowerCase()) ||
        n.state?.toLowerCase().includes(search.toLowerCase()) ||
        n.city?.toLowerCase().includes(search.toLowerCase())
    );

    const filteredProjects = projects.filter(p =>
        p.project_name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '1.5rem', height: 'calc(100vh - 200px)' }}>
            {/* Sidebar */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Tabs */}
                <div className="tabs" style={{ borderBottom: '1px solid var(--border-color)', padding: '0 1rem' }}>
                    <button
                        className={`tab ${selectedType === 'node' ? 'active' : ''}`}
                        onClick={() => { setSelectedType('node'); setSelectedId(null); }}
                    >
                        Nodes
                    </button>
                    <button
                        className={`tab ${selectedType === 'project' ? 'active' : ''}`}
                        onClick={() => { setSelectedType('project'); setSelectedId(null); }}
                    >
                        Projects
                    </button>
                </div>

                {/* Search */}
                <div style={{ padding: '1rem' }}>
                    <div className="search-box" style={{ maxWidth: '100%' }}>
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            className="search-input"
                            placeholder={`Search ${selectedType}s...`}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* List */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '0 0.5rem' }}>
                    {selectedType === 'node' ? (
                        filteredNodes.map(node => (
                            <div
                                key={node.id}
                                onClick={() => handleSelect(node.id, node.node_name)}
                                style={{
                                    padding: '0.75rem 1rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    background: selectedId === node.id ? 'var(--bg-hover)' : 'transparent',
                                    borderLeft: selectedId === node.id ? '3px solid var(--primary)' : '3px solid transparent',
                                    marginBottom: '0.25rem'
                                }}
                            >
                                <div style={{ fontWeight: 500 }}>{node.node_name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    {node.state}, {node.city}
                                </div>
                            </div>
                        ))
                    ) : (
                        filteredProjects.map(project => (
                            <div
                                key={project.id}
                                onClick={() => handleSelect(project.id, project.project_name)}
                                style={{
                                    padding: '0.75rem 1rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    background: selectedId === project.id ? 'var(--bg-hover)' : 'transparent',
                                    borderLeft: selectedId === project.id ? '3px solid var(--primary)' : '3px solid transparent',
                                    marginBottom: '0.25rem'
                                }}
                            >
                                <div style={{ fontWeight: 500 }}>{project.project_name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    {project.node_count} nodes • {project.status}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="card chat-container" style={{ height: '100%' }}>
                {selectedId ? (
                    <>
                        <div className="card-header" style={{ borderBottom: '1px solid var(--border-color)' }}>
                            <h3 className="card-title">
                                <MessageSquare size={18} style={{ marginRight: '0.5rem' }} />
                                {selectedName}
                            </h3>
                            <span className="badge badge-primary">
                                {selectedType === 'node' ? 'Node Chat' : 'Project Chat'}
                            </span>
                        </div>

                        <div className="chat-messages" style={{ flex: 1 }}>
                            {loading ? (
                                <div className="loading"><div className="spinner"></div></div>
                            ) : (
                                <>
                                    {chats.length === 0 ? (
                                        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                                            <MessageSquare size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                                            <div>No messages yet</div>
                                            <div style={{ fontSize: '0.875rem' }}>Start the conversation!</div>
                                        </div>
                                    ) : (
                                        chats.slice().reverse().map(chat => (
                                            <div
                                                key={chat.id}
                                                className={`chat-message ${chat.user_id === user?.id ? 'own' : ''}`}
                                            >
                                                <div className="chat-message-header">
                                                    <span style={{ fontWeight: 500 }}>{chat.username}</span>
                                                    <span>{new Date(chat.created_at).toLocaleString()}</span>
                                                </div>
                                                <div>{chat.message}</div>
                                            </div>
                                        ))
                                    )}
                                </>
                            )}
                        </div>

                        <div className="chat-input-container">
                            <input
                                type="text"
                                className="form-input chat-input"
                                placeholder="Type your message..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            />
                            <button className="btn btn-primary" onClick={handleSendMessage}>
                                <Send size={18} />
                            </button>
                        </div>
                    </>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                        <div style={{ textAlign: 'center' }}>
                            <MessageSquare size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                            <div>Select a {selectedType} to start chatting</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Chat;
