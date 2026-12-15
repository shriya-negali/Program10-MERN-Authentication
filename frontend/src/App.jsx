
import { useState } from 'react';
import './App.css';

function App() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [token, setToken] = useState('');
    const [message, setMessage] = useState('');
    const [profile, setProfile] = useState(null);

    const register = async () => {
        const res = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        setMessage(data.message || data.error);
    };

    const login = async () => {
        const res = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (data.token) {
            setToken(data.token);
            localStorage.setItem('token', data.token);
            setMessage('Login successful!');
        } else {
            setMessage(data.error);
        }
    };

    const getProfile = async () => {
        const res = await fetch('http://localhost:5000/api/profile', {
            headers: { Authorization: `Bearer ${token}` }
        });

        const data = await res.json();
        setProfile(data);
    };

    const logout = () => {
        setToken('');
        setProfile(null);
        localStorage.removeItem('token');
        setMessage('Logged out');
    };

    return (
        <div className="container">
            <h1>MERN Authentication</h1>

            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
            />

            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
            />

            <div className="buttons">
                <button onClick={register}>Register</button>
                <button onClick={login}>Login</button>
            </div>

            {token && (
                <div className="buttons">
                    <button onClick={getProfile}>View Profile</button>
                    <button onClick={logout}>Logout</button>
                </div>
            )}

            <p>{message}</p>

            {profile && (
                <div className="profile">
                    <h2>User Profile</h2>
                    <p>Email: {profile.email}</p>
                    <p>ID: {profile._id}</p>
                </div>
            )}
        </div>
    );
}

export default App;
