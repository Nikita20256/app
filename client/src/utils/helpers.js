// Helper function to safely get field value from database response
// PostgreSQL может возвращать поля с кавычками или без них
export const getField = (obj, field) => {
  if (!obj) return '';
  
  // Пробуем разные варианты имени поля
  return obj[field] || 
         obj[`"${field}"`] || 
         obj[field.toLowerCase()] || 
         obj[field.toUpperCase()] || 
         '';
};

// Форматирование даты
export const formatDate = (dateString) => {
  if (!dateString) return 'Не указано';
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      return dateString; // Возвращаем исходную строку, если дата невалидна
    }
    
    return date.toLocaleString('ru-RU', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch (e) {
    return dateString;
  }
};

// Форматирование температуры
export const formatTemperature = (temp) => {
  if (temp === null || temp === undefined || temp === '') {
    return 'Не указано';
  }
  return `${temp} °C`;
};

// Получение класса для уверенности прогноза
export const getConfidenceClass = (confidence) => {
  if (!confidence) return '';
  
  const lower = confidence.toLowerCase();
  if (lower.includes('высок')) return 'высокая';
  if (lower.includes('средн')) return 'средняя';
  if (lower.includes('низк')) return 'низкая';
  
  return lower;
};
