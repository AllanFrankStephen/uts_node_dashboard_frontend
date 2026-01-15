import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, User, AlertCircle } from 'lucide-react';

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
        <div className="login-page">
            <div className="login-card">
                {/* Logo */}
                <div className="logo-container">
                    <img
                        src={`${import.meta.env.BASE_URL}logo.png`}
                        alt="Unique Technologies"
                        className="login-logo-img"
                    />
                </div>

                <h1 className="login-title">Venue Dashboard</h1>
                <p className="login-subtitle">Sign in to manage the venue</p>

                {error && (
                    <div className="error-message">
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="input-group">
                        <label>Username</label>
                        <div className="input-wrapper">
                            <User size={18} className="input-icon" />
                            <input
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <div className="input-wrapper">
                            <Lock size={18} className="input-icon" />
                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="login-btn" disabled={loading}>
                        {loading ? (
                            <div className="spinner"></div>
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>

                <div className="login-footer">
                    <p>Contact admin for access</p>
                </div>
            </div>

            <style>{`
                .login-page {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: url('${import.meta.env.BASE_URL}login-bg.jpg') center/cover no-repeat fixed;
                    padding: 1rem;
                }
                
                .login-card {
                    width: 100%;
                    max-width: 420px;
                    padding: 2.5rem;
                    background: rgba(0, 20, 30, 0.85);
                    backdrop-filter: blur(20px);
                    border-radius: 20px;
                    border: 1px solid rgba(139, 255, 100, 0.2);
                    box-shadow: 
                        0 0 40px rgba(0, 200, 150, 0.15),
                        0 0 80px rgba(0, 150, 200, 0.1),
                        inset 0 1px 0 rgba(255, 255, 255, 0.1);
                }
                
                .logo-container {
                    text-align: center;
                    margin-bottom: 1.5rem;
                }
                
                .login-logo-img {
                    max-width: 180px;
                    height: auto;
                    filter: drop-shadow(0 0 20px rgba(139, 255, 100, 0.4));
                }
                
                .login-title {
                    text-align: center;
                    font-size: 1.75rem;
                    font-weight: 700;
                    margin: 0 0 0.5rem 0;
                    background: linear-gradient(135deg, #00d4aa, #8bff64, #00c8ff);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                    text-shadow: 0 0 30px rgba(139, 255, 100, 0.3);
                }
                
                .login-subtitle {
                    text-align: center;
                    color: rgba(255, 255, 255, 0.6);
                    font-size: 0.9rem;
                    margin: 0 0 2rem 0;
                }
                
                .error-message {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.75rem 1rem;
                    background: rgba(255, 80, 80, 0.15);
                    border: 1px solid rgba(255, 80, 80, 0.3);
                    border-radius: 10px;
                    color: #ff6b6b;
                    font-size: 0.875rem;
                    margin-bottom: 1.5rem;
                }
                
                .login-form {
                    display: flex;
                    flex-direction: column;
                    gap: 1.25rem;
                }
                
                .input-group label {
                    display: block;
                    font-size: 0.85rem;
                    color: rgba(255, 255, 255, 0.7);
                    margin-bottom: 0.5rem;
                    font-weight: 500;
                }
                
                .input-wrapper {
                    position: relative;
                }
                
                .input-icon {
                    position: absolute;
                    left: 1rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: rgba(139, 255, 100, 0.5);
                    pointer-events: none;
                }
                
                .input-wrapper input {
                    width: 100%;
                    padding: 0.875rem 1rem 0.875rem 2.75rem;
                    background: rgba(0, 50, 60, 0.5);
                    border: 1px solid rgba(0, 200, 150, 0.2);
                    border-radius: 10px;
                    color: #fff;
                    font-size: 0.95rem;
                    transition: all 0.3s ease;
                    outline: none;
                }
                
                .input-wrapper input::placeholder {
                    color: rgba(255, 255, 255, 0.3);
                }
                
                .input-wrapper input:focus {
                    border-color: rgba(139, 255, 100, 0.6);
                    box-shadow: 
                        0 0 20px rgba(139, 255, 100, 0.15),
                        inset 0 0 10px rgba(139, 255, 100, 0.05);
                    background: rgba(0, 60, 70, 0.6);
                }
                
                .login-btn {
                    width: 100%;
                    padding: 1rem;
                    margin-top: 0.5rem;
                    background: linear-gradient(135deg, #00c896, #8bff64);
                    border: none;
                    border-radius: 10px;
                    color: #003320;
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 20px rgba(139, 255, 100, 0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .login-btn:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 30px rgba(139, 255, 100, 0.4);
                    background: linear-gradient(135deg, #00d4aa, #9fff70);
                }
                
                .login-btn:active:not(:disabled) {
                    transform: translateY(0);
                }
                
                .login-btn:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }
                
                .login-btn .spinner {
                    width: 20px;
                    height: 20px;
                    border: 2px solid rgba(0, 51, 32, 0.3);
                    border-top-color: #003320;
                    border-radius: 50%;
                    animation: spin 0.8s linear infinite;
                }
                
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                
                .login-footer {
                    margin-top: 2rem;
                    padding: 1rem;
                    background: rgba(0, 200, 150, 0.08);
                    border-radius: 10px;
                    border: 1px solid rgba(0, 200, 150, 0.15);
                    text-align: center;
                }
                
                .login-footer p {
                    margin: 0;
                    color: rgba(255, 255, 255, 0.5);
                    font-size: 0.85rem;
                }
                
                @media (max-width: 480px) {
                    .login-card {
                        padding: 1.5rem;
                    }
                    
                    .login-title {
                        font-size: 1.5rem;
                    }
                    
                    .login-logo-img {
                        max-width: 150px;
                    }
                }
            `}</style>
        </div>
    );
}

export default Login;
