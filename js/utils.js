/**
 * Utility functions for sanitization, mathematical calculation, and formatting.
 */

/**
 * Escapes HTML special characters to prevent Cross-Site Scripting (XSS).
 * @param {string} str - Raw string
 * @returns {string} Sanitized string
 */
export function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>"']/g, (tag) => {
    const chars = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return chars[tag] || tag;
  });
}

/**
 * Calculates current streak of clean days from logs.
 * @param {Array} logs - List of logs, e.g. [{ date: '2026-07-18', slipped: false }]
 * @returns {number} Consecutive days free of habit
 */
export function calculateStreak(logs) {
  if (!Array.isArray(logs) || logs.length === 0) return 0;
  
  // Sort logs by date descending
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let expectedDate = today;

  for (let i = 0; i < sortedLogs.length; i++) {
    const logDate = new Date(sortedLogs[i].date);
    logDate.setHours(0, 0, 0, 0);
    
    // Check if there is a gap of more than 1 day from the expected date
    const diffTime = expectedDate - logDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (sortedLogs[i].slipped) {
      break; // Streak reset on slip
    }
    
    if (diffDays <= 1) {
      streak++;
      expectedDate = logDate;
    } else {
      break; // Gap in logging breaks the streak
    }
  }
  
  return streak;
}

/**
 * Estimates savings based on the type of habit and number of clean days.
 * @param {string} habit - Habit name
 * @param {number} daysClean - Days free of habit
 * @returns {Object} { moneySaved: number, hoursSaved: number }
 */
export function calculateSavings(habit, daysClean) {
  const defaults = {
    "Screen Time": { costPerDay: 0, hoursPerDay: 4 },
    "Junk Food / Sugar": { costPerDay: 8, hoursPerDay: 1 },
    "Smoking": { costPerDay: 12, hoursPerDay: 1.5 },
    "Procrastination": { costPerDay: 0, hoursPerDay: 3.5 },
    "Shopping / Spending": { costPerDay: 15, hoursPerDay: 1.2 }
  };

  const config = defaults[habit] || { costPerDay: 5, hoursPerDay: 1 };
  
  return {
    moneySaved: parseFloat((config.costPerDay * daysClean).toFixed(2)),
    hoursSaved: parseFloat((config.hoursPerDay * daysClean).toFixed(1))
  };
}

/**
 * Computes the average urge level for each trigger.
 * @param {Array} logs - List of logs containing urge and trigger fields
 * @returns {Array} List of stats e.g. [{ trigger: 'Stress', avgUrge: 7.5, count: 3 }]
 */
export function calculateTriggerStats(logs) {
  if (!Array.isArray(logs) || logs.length === 0) return [];
  
  const map = {};
  logs.forEach(log => {
    // Ensure log has trigger and urge fields
    if (log.trigger && log.urge !== undefined) {
      if (!map[log.trigger]) {
        map[log.trigger] = { sum: 0, count: 0 };
      }
      map[log.trigger].sum += parseFloat(log.urge);
      map[log.trigger].count += 1;
    }
  });

  return Object.keys(map).map(trigger => ({
    trigger,
    avgUrge: parseFloat((map[trigger].sum / map[trigger].count).toFixed(1)),
    count: map[trigger].count
  }));
}

/**
 * Formats a Date object or string into a clean user-friendly format.
 * @param {string|Date} dateVal - Date value
 * @returns {string} Formatted date (e.g., "Jul 18, 2026")
 */
export function formatDate(dateVal) {
  const dateObj = new Date(dateVal);
  if (isNaN(dateObj.getTime())) return '';
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
