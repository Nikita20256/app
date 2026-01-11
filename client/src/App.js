import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [credentials, setCredentials] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('user');
    const savedCredentials = localStorage.getItem('credentials');
    if (savedUser && savedCredentials) {
      setUser(JSON.parse(savedUser));
      setCredentials(JSON.parse(savedCredentials));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (userData, userCredentials) => {
    setUser(userData);
    setCredentials(userCredentials);
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('credentials', JSON.stringify(userCredentials));
  };

  const handleLogout = () => {
    setUser(null);
    setCredentials(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
    localStorage.removeItem('credentials');
  };

  return (
    <div className="App">
      {!isAuthenticated ? (
        <Login onLogin={handleLogin} />
      ) : (
        <Dashboard user={user} credentials={credentials} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
