import React from 'react';
import { getField } from '../utils/helpers';
import './Stats.css';

const Stats = ({ forecasts, stations }) => {
  const getStats = () => {
    const stats = {
      totalForecasts: forecasts.length,
      totalStations: stations.length,
      phenomena: {},
      confidence: {
        высокая: 0,
        средняя: 0,
        низкая: 0
      },
      avgTemperature: 0
    };

    let totalTemp = 0;
    let tempCount = 0;

    forecasts.forEach(forecast => {
      const phenomenon = getField(forecast, 'погодное_явление');
      const confidence = getField(forecast, 'уверенность_прогноза');
      const temp = parseFloat(getField(forecast, 'температура_средняя'));

      if (phenomenon) {
        stats.phenomena[phenomenon] = (stats.phenomena[phenomenon] || 0) + 1;
      }

      if (confidence) {
        const confLower = confidence.toLowerCase();
        if (confLower.includes('высок')) stats.confidence.высокая++;
        else if (confLower.includes('средн')) stats.confidence.средняя++;
        else if (confLower.includes('низк')) stats.confidence.низкая++;
      }

      if (!isNaN(temp)) {
        totalTemp += temp;
        tempCount++;
      }
    });

    if (tempCount > 0) {
      stats.avgTemperature = (totalTemp / tempCount).toFixed(2);
    }

    return stats;
  };

  const stats = getStats();

  return (
    <div className="stats-section">
      <h2>Статистика</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{stats.totalForecasts}</div>
          <div className="stat-label">Всего прогнозов</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🏢</div>
          <div className="stat-value">{stats.totalStations}</div>
          <div className="stat-label">Метеостанций</div>
        </div>
        
    
      </div>

      {Object.keys(stats.phenomena).length > 0 && (
        <div className="phenomena-stats">
          <h3>Погодные явления:</h3>
          <div className="phenomena-list">
            {Object.entries(stats.phenomena).map(([phenomenon, count]) => (
              <div key={phenomenon} className="phenomenon-item">
                <span className="phenomenon-name">{phenomenon}</span>
                <span className="phenomenon-count">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="confidence-stats">
        <h3>Уверенность прогнозов:</h3>
        <div className="confidence-bars">
          <div className="confidence-bar-item">
            <span className="confidence-label">Высокая</span>
            <div className="confidence-bar">
              <div 
                className="confidence-bar-fill high" 
                style={{ width: `${(stats.confidence.высокая / stats.totalForecasts) * 100}%` }}
              ></div>
            </div>
            <span className="confidence-value">{stats.confidence.высокая}</span>
          </div>
          <div className="confidence-bar-item">
            <span className="confidence-label">Средняя</span>
            <div className="confidence-bar">
              <div 
                className="confidence-bar-fill medium" 
                style={{ width: `${(stats.confidence.средняя / stats.totalForecasts) * 100}%` }}
              ></div>
            </div>
            <span className="confidence-value">{stats.confidence.средняя}</span>
          </div>
          <div className="confidence-bar-item">
            <span className="confidence-label">Низкая</span>
            <div className="confidence-bar">
              <div 
                className="confidence-bar-fill low" 
                style={{ width: `${(stats.confidence.низкая / stats.totalForecasts) * 100}%` }}
              ></div>
            </div>
            <span className="confidence-value">{stats.confidence.низкая}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
