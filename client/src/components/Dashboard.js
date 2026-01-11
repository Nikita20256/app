import React, { useState, useEffect } from 'react';
import { dataAPI } from '../utils/api';
import { getField, formatDate, getConfidenceClass } from '../utils/helpers'; // убрали formatTemperature
import Stats from './Stats';
import './Dashboard.css';

const Dashboard = ({ user, credentials, onLogout }) => {
  const [forecasts, setForecasts] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const [forecastsData, stationsData] = await Promise.all([
        dataAPI.getForecasts(credentials),
        dataAPI.getStations(credentials)
      ]);

      setForecasts(forecastsData);
      setStations(stationsData);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Ошибка загрузки данных';
      setError(errorMessage);
      console.error('Error fetching data:', err);
      
      // Если ошибка авторизации, разлогинить пользователя
      if (err.response?.status === 401) {
        setTimeout(() => {
          onLogout();
        }, 2000);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchData(true);
  };


  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Метеослужба</h1>
          <div className="user-info">
            <span className="username">{credentials.username}</span>
            <button onClick={onLogout} className="logout-button">
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-content">
        {loading ? (
          <div className="loading">Загрузка данных...</div>
        ) : error ? (
          <div className="error">{error}</div>
        ) : (
          <>
            <Stats forecasts={forecasts} stations={stations} />
            
            <section className="data-section">
              <h2>Прогнозы погоды</h2>
              {forecasts.length === 0 ? (
                <p className="no-data">Нет доступных прогнозов</p>
              ) : (
                <div className="forecasts-grid">
                  {forecasts.map((forecast) => {
                    const id = getField(forecast, 'ID_прогноза');
                    const phenomenon = getField(forecast, 'погодное_явление');
                    const confidence = getField(forecast, 'уверенность_прогноза');
                    const meteorologistId = getField(forecast, 'ID_метеоролога');
                    const dateTime = getField(forecast, 'Дата_и_время_составления');
                    const Temp = getField(forecast, 'температура_среды');
                    
                    const confidenceClass = getConfidenceClass(confidence);
                    
                    return (
                      <div key={id} className="forecast-card">
                        <div className="forecast-header">
                          <h3>{phenomenon || 'Не указано'}</h3>
                          {confidence && (
                            <span className={`confidence confidence-${confidenceClass}`}>
                              {confidence}
                            </span>
                          )}
                        </div>
                        <div className="forecast-body">
                        <div className="forecast-item">
                            <span className="label">температура среды:</span>
                            <span className="value">{(Temp)}</span>
                          </div>
                          <div className="forecast-item">
                            <span className="label">Дата составления:</span>
                            <span className="value">{formatDate(dateTime)}</span>
                          </div>
                         
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="data-section">
              <h2>Метеостанции</h2>
              {stations.length === 0 ? (
                <p className="no-data">Нет доступных станций</p>
              ) : (
                <div className="stations-list">
                  {stations.map((station, index) => {
                    const name = getField(station, 'Название_станции');
                    return (
                      <div key={index} className="station-card">
                        <h3>{name || 'Не указано'}</h3>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;