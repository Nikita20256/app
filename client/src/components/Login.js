import React, { useState } from 'react';
import { authAPI } from '../utils/api';
import './Login.css';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Predefined users from database
  const predefinedUsers = [
    { name: 'Смирнов Алексей Викторович', password: '111' },
    { name: 'Козлова Анна Дмитриевна', password: '123' },
    { name: 'Николаев Денис Сергеевич', password: '321' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Валидация
    if (!username.trim()) {
      setError('Введите имя пользователя');
      return;
    }
    
    if (!password.trim()) {
      setError('Введите пароль');
      return;
    }
    
    setLoading(true);

    try {
      const response = await authAPI.login(username.trim(), password.trim());

      if (response.success) {
        onLogin(response.user, { 
          username: username.trim(), 
          password: password.trim() 
        });
      }
    } catch (err) {
      let errorMessage = 'Ошибка входа. Проверьте логин и пароль.';
      
      if (err.response) {
        // Сервер вернул ошибку
        errorMessage = err.response.data?.message || err.response.data?.error || errorMessage;
      } else if (err.request) {
        // Запрос был отправлен, но ответа не получено
        errorMessage = 'Не удалось подключиться к серверу. Проверьте подключение к интернету.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (user) => {
    setUsername(user.name);
    setPassword(user.password);
    setError(''); // Очищаем ошибки при быстром входе
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Метеорологическая станция</h1>
        <h2>Вход в систему</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Имя пользователя:</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Введите имя пользователя"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Пароль:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading} className="login-button">
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>

        <div className="quick-login">
          <h3>Быстрый вход:</h3>
          <div className="quick-login-buttons">
            {predefinedUsers.map((user, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleQuickLogin(user)}
                className="quick-login-btn"
              >
                {user.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
