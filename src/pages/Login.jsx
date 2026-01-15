import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, User, AlertCircle, Cpu, Wifi, Database } from 'lucide-react';

function Login() {
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(username, password);
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container" style={{ position: 'relative', overflow: 'hidden' }}>
            {/* Tech background elements */}
            <div className="tech-bg">
                <div className="tech-grid"></div>
                <div className="floating-icon" style={{ top: '10%', left: '10%', animationDelay: '0s' }}>
                    <Cpu size={40} strokeWidth={1} />
                </div>
                <div className="floating-icon" style={{ top: '20%', right: '15%', animationDelay: '1s' }}>
                    <Wifi size={35} strokeWidth={1} />
                </div>
                <div className="floating-icon" style={{ bottom: '25%', left: '8%', animationDelay: '2s' }}>
                    <Database size={38} strokeWidth={1} />
                </div>
                <div className="floating-icon" style={{ bottom: '15%', right: '10%', animationDelay: '0.5s' }}>
                    <Cpu size={45} strokeWidth={1} />
                </div>
            </div>

            <div className="login-card" style={{
                backdropFilter: 'blur(10px)',
                background: 'rgba(30, 32, 40, 0.85)',
                border: '1px solid rgba(139, 92, 246, 0.2)',
                boxShadow: '0 0 40px rgba(139, 92, 246, 0.15), 0 0 80px rgba(139, 92, 246, 0.05)'
            }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <img
                        src={`${import.meta.env.BASE_URL}logo.png`}
                        alt="Unique Technologies"
                        style={{
                            maxWidth: '200px',
                            height: 'auto',
                            filter: 'drop-shadow(0 0 10px rgba(139, 92, 246, 0.3))'
                        }}
                    />
                </div>

                <h1 className="login-logo" style={{
                    background: 'linear-gradient(135deg, #8b5cf6, #06b6d4)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                }}>Venue Dashboard</h1>
                <p className="login-subtitle">Sign in to manage the venue</p>

                {error && (
                    <div className="toast error" style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <AlertCircle size={18} />
                            {error}
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <div style={{ position: 'relative' }}>
                            <User
                                size={18}
                                style={{
                                    position: 'absolute',
                                    left: '1rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    color: 'var(--text-muted)'
                                }}
                            />
                            <input
                                type="text"
                                className="form-input"
                                style={{
                                    paddingLeft: '2.75rem',
                                    background: 'rgba(0, 0, 0, 0.3)',
                                    border: '1px solid rgba(139, 92, 246, 0.3)',
                                    transition: 'all 0.3s ease'
                                }}
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock
                                size={18}
                                style={{
                                    position: 'absolute',
                                    left: '1rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    color: 'var(--text-muted)'
                                }}
                            />
                            <input
                                type="password"
                                className="form-input"
                                style={{
                                    paddingLeft: '2.75rem',
                                    background: 'rgba(0, 0, 0, 0.3)',
                                    border: '1px solid rgba(139, 92, 246, 0.3)',
                                    transition: 'all 0.3s ease'
                                }}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{
                            width: '100%',
                            padding: '0.875rem',
                            marginTop: '1rem',
                            background: 'linear-gradient(135deg, #8b5cf6, #06b6d4)',
                            border: 'none',
                            boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)',
                            transition: 'all 0.3s ease'
                        }}
                        disabled={loading}
                    >
                        {loading ? (
                            <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>

                <div style={{
                    marginTop: '2rem',
                    padding: '1rem',
                    background: 'rgba(139, 92, 246, 0.1)',
                    borderRadius: '8px',
                    border: '1px solid rgba(139, 92, 246, 0.2)',
                    textAlign: 'center'
                }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                        Contact admin for access
                    </p>
                </div>
            </div>

            <style>{`
                .tech-bg {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    pointer-events: none;
                    z-index: 0;
                }
                
                .tech-grid {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-image: 
                        linear-gradient(rgba(139, 92, 246, 0.03) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(139, 92, 246, 0.03) 1px, transparent 1px);
                    background-size: 50px 50px;
                }
                
                .floating-icon {
                    position: absolute;
                    color: rgba(139, 92, 246, 0.15);
                    animation: float 6s ease-in-out infinite;
                }
                
                @keyframes float {
                    0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.15; }
                    50% { transform: translateY(-20px) rotate(5deg); opacity: 0.25; }
                }
                
                .login-card {
                    position: relative;
                    z-index: 1;
                }
                
                .form-input:focus {
                    border-color: rgba(139, 92, 246, 0.6) !important;
                    box-shadow: 0 0 15px rgba(139, 92, 246, 0.2) !important;
                }
                
                .btn-primary:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(139, 92, 246, 0.5) !important;
                }
            `}</style>
        </div>
    );
}

export default Login;
