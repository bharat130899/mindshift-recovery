import { escapeHTML, calculateStreak, calculateSavings, calculateTriggerStats, formatDate } from '../js/utils.js';

describe('Sanitization & Security Utilities', () => {
  test('escapeHTML should replace all HTML tags and attributes to prevent XSS', () => {
    const rawInput = '<script>alert("XSS")</script>';
    const expected = '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;';
    expect(escapeHTML(rawInput)).toBe(expected);
  });

  test('escapeHTML should handle nested quotes and ampersands correctly', () => {
    const rawInput = 'John & "Doe"\'s code';
    const expected = 'John &amp; &quot;Doe&quot;&#39;s code';
    expect(escapeHTML(rawInput)).toBe(expected);
  });

  test('escapeHTML should return an empty string for non-string types', () => {
    expect(escapeHTML(null)).toBe('');
    expect(escapeHTML(undefined)).toBe('');
    expect(escapeHTML(123)).toBe('');
  });
});

describe('Streak Calculation Algorithms', () => {
  test('should return 0 for empty logs list', () => {
    expect(calculateStreak([])).toBe(0);
    expect(calculateStreak(null)).toBe(0);
  });

  test('should compute correct streak for consecutive clean days', () => {
    const today = new Date().toISOString().split('T')[0];
    
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toISOString().split('T')[0];
    
    const logs = [
      { date: today, slipped: false },
      { date: yesterday, slipped: false }
    ];
    
    expect(calculateStreak(logs)).toBe(2);
  });

  test('should break streak immediately on a slip-up day', () => {
    const today = new Date().toISOString().split('T')[0];
    
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toISOString().split('T')[0];
    
    const logs = [
      { date: today, slipped: false },
      { date: yesterday, slipped: true }
    ];
    
    expect(calculateStreak(logs)).toBe(1);
  });

  test('should break streak if there is a gap in logging clean days', () => {
    const today = new Date().toISOString().split('T')[0];
    
    // 3 days ago (gap of 2 days in between)
    const gapDate = new Date();
    gapDate.setDate(gapDate.getDate() - 3);
    const gapDay = gapDate.toISOString().split('T')[0];
    
    const logs = [
      { date: today, slipped: false },
      { date: gapDay, slipped: false }
    ];
    
    expect(calculateStreak(logs)).toBe(1);
  });
});

describe('Mathematical Savings Calculators', () => {
  test('should correctly estimate hours and money saved for Smoking', () => {
    const habit = 'Smoking';
    const daysClean = 10;
    const savings = calculateSavings(habit, daysClean);
    
    // Smoking: $12 per day, 1.5 hours per day
    expect(savings.moneySaved).toBe(120.00);
    expect(savings.hoursSaved).toBe(15.0);
  });

  test('should estimate correct values for Procrastination', () => {
    const habit = 'Procrastination';
    const daysClean = 5;
    const savings = calculateSavings(habit, daysClean);
    
    // Procrastination: $0 per day, 3.5 hours per day
    expect(savings.moneySaved).toBe(0.00);
    expect(savings.hoursSaved).toBe(17.5);
  });
});

describe('Trigger Analytics Calculators', () => {
  test('should return empty list for invalid logs list', () => {
    expect(calculateTriggerStats([])).toEqual([]);
    expect(calculateTriggerStats(null)).toEqual([]);
  });

  test('should compute correct average urge levels for triggers', () => {
    const logs = [
      { date: '2026-07-18', urge: 8, trigger: 'Stress' },
      { date: '2026-07-17', urge: 6, trigger: 'Stress' },
      { date: '2026-07-16', urge: 4, trigger: 'Boredom' }
    ];
    const stats = calculateTriggerStats(logs);
    
    expect(stats).toHaveLength(2);
    const stressStat = stats.find(s => s.trigger === 'Stress');
    const boredomStat = stats.find(s => s.trigger === 'Boredom');
    
    expect(stressStat.avgUrge).toBe(7.0);
    expect(stressStat.count).toBe(2);
    expect(boredomStat.avgUrge).toBe(4.0);
    expect(boredomStat.count).toBe(1);
  });
});

describe('Data Formatting Utilities', () => {
  test('formatDate should return user-friendly string format', () => {
    const input = '2026-07-18';
    const output = formatDate(input);
    expect(output).toContain('Jul 18, 2026');
  });

  test('formatDate should return empty string for invalid dates', () => {
    expect(formatDate('invalid-date')).toBe('');
  });
});
