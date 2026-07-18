import { escapeHTML, formatDate, calculateSavings, calculateTriggerStats } from './utils.js';

export const UI = {
  // Entrance overlay intake
  intakeOverlay: document.getElementById('intakeOverlay'),
  intakeForm: document.getElementById('intakeForm'),
  userNameInput: document.getElementById('userNameInput'),
  intakeHabitSelect: document.getElementById('intakeHabitSelect'),
  welcomeUserText: document.getElementById('welcomeUserText'),

  // Streaks & Metrics
  streakValue: document.getElementById('streakValue'),
  streakSuffix: document.getElementById('streakSuffix'),
  moneySaved: document.getElementById('moneySaved'),
  hoursSaved: document.getElementById('hoursSaved'),
  habitTitle: document.getElementById('habitTitle'),
  
  // Forms & Inputs
  habitSelect: document.getElementById('habitSelect'),
  urgeSlider: document.getElementById('urgeSlider'),
  urgeValueDisplay: document.getElementById('urgeValueDisplay'),
  triggerSelect: document.getElementById('triggerSelect'),
  nudgeContent: document.getElementById('nudgeContent'),
  nudgeLoader: document.getElementById('nudgeLoader'),
  
  // Log Form
  logForm: document.getElementById('logForm'),
  logDate: document.getElementById('logDate'),
  logSlipped: document.getElementById('logSlipped'),
  logNotes: document.getElementById('logNotes'),
  logsHistory: document.getElementById('logsHistory'),
  weeklyGrid: document.getElementById('weeklyGrid'),
  
  // Thought Reframer
  thoughtInput: document.getElementById('thoughtInput'),
  reframeBtn: document.getElementById('reframeBtn'),
  reframeLoader: document.getElementById('reframeLoader'),
  reframeResults: document.getElementById('reframeResults'),
  distortionBadge: document.getElementById('distortionBadge'),
  distortionExplanation: document.getElementById('distortionExplanation'),
  reframedThought: document.getElementById('reframedThought'),
  
  // Badges Milestone
  badgeShowcase: document.getElementById('badgeShowcase'),
  badgeDetails: document.getElementById('badgeDetails'),
  badgeDetailTitle: document.getElementById('badgeDetailTitle'),
  badgeDetailDesc: document.getElementById('badgeDetailDesc'),
  milestoneBadges: document.querySelectorAll('.milestone-badge'),
  
  // Trigger Analytics
  analyticsContainer: document.getElementById('analyticsContainer'),
  preventionTipText: document.getElementById('preventionTipText'),
  
  // Coach Hub
  coachTypeSelect: document.getElementById('coachTypeSelect'),
  coachNameTitle: document.getElementById('coachNameTitle'),
  coachStatusTitle: document.getElementById('coachStatusTitle'),
  coachAvatarIcon: document.getElementById('coachAvatarIcon'),
  coachIntroSender: document.getElementById('coachIntroSender'),
  coachIntroText: document.getElementById('coachIntroText'),
  
  coachChatBox: document.getElementById('coachChatBox'),
  coachMoodSelect: document.getElementById('coachMoodSelect'),
  coachMessageInput: document.getElementById('coachMessageInput'),
  coachSendBtn: document.getElementById('coachSendBtn'),
  chatTypingIndicator: document.getElementById('chatTypingIndicator'),
  predefinedQuestionBtns: document.querySelectorAll('.pill-btn'),
  
  // Grounding / Surfer Modal
  surfBtn: document.getElementById('surfBtn'),
  groundingModal: document.getElementById('groundingModal'),
  closeGroundingBtn: document.getElementById('closeGroundingBtn'),
  breathingCircle: document.getElementById('breathingCircle'),
  breathingPrompt: document.getElementById('breathingPrompt'),
  breathingTechnique: document.getElementById('breathingTechnique'),
  groundingSteps: document.getElementById('groundingSteps'),
  
  // API settings
  settingsBtn: document.getElementById('settingsBtn'),
  apiPanel: document.getElementById('apiPanel'),
  apiKeyInput: document.getElementById('apiKeyInput'),
  saveKeyBtn: document.getElementById('saveKeyBtn'),
  apiStatus: document.getElementById('apiStatus'),
  themeToggle: document.getElementById('themeToggle'),

  // Weekly Report elements
  generateReportBtn: document.getElementById('generateReportBtn'),
  reportLoader: document.getElementById('reportLoader'),
  reportContent: document.getElementById('reportContent'),
  reportMetricsText: document.getElementById('reportMetricsText'),
  reportInsightText: document.getElementById('reportInsightText'),
  reportDirectivesList: document.getElementById('reportDirectivesList'),
  reportPlaceholder: document.getElementById('reportPlaceholder'),

  // Distortion Original Text element
  distortionOriginalText: document.getElementById('distortionOriginalText')
};

// Breathing Cycle timer reference
let breathingTimeout = null;

// Biology data for streaks
const milestoneBiology = {
  1: {
    title: "Day 1: Spark of Willpower",
    desc: "Your prefrontal cortex (the brain's decision maker) is highly active. Resisting the first urges initiates cellular changes, starting the break away from automated routines."
  },
  3: {
    title: "Day 3: Dopamine Stabilization",
    desc: "As baseline dopamine levels temporarily drop, you may feel restless. Your brain is beginning to recalibrate its rewards center, preparing to downregulate over-stimulated receptors."
  },
  7: {
    title: "Day 7: Neuro-Plasty Activation",
    desc: "Brain-Derived Neurotrophic Factor (BDNF) synthesis increases, priming your neural pathways for rewiring. The old habit grooves are beginning to weaken."
  },
  14: {
    title: "Day 14: Habit Loop Repatterning",
    desc: "A new cellular default behavior path is establishing. Myelination of new behavioral choices increases signal speeds, making resisting urges feel more natural."
  }
};

/**
 * Initializes default form values like today's date.
 */
export function initFormDefaults() {
  if (UI.logDate) {
    const today = new Date().toISOString().split('T')[0];
    UI.logDate.value = today;
    UI.logDate.max = today;
  }
  
  // Set up milestone details click handlers
  UI.milestoneBadges.forEach(btn => {
    btn.addEventListener('click', () => {
      const milestone = btn.getAttribute('data-milestone');
      const bio = milestoneBiology[milestone];
      if (bio && UI.badgeDetails && UI.badgeDetailTitle && UI.badgeDetailDesc) {
        UI.badgeDetailTitle.textContent = bio.title;
        UI.badgeDetailDesc.textContent = bio.desc;
        UI.badgeDetails.classList.remove('hidden');
      }
    });
  });
}

/**
 * Customizes coach titles, subheadings, and introductory bubbles based on profile type.
 */
export function updateCoachPersonality(coachType) {
  if (!UI.coachNameTitle || !UI.coachStatusTitle || !UI.coachAvatarIcon || !UI.coachIntroSender || !UI.coachIntroText) return;
  
  if (coachType === 'accountability') {
    UI.coachNameTitle.textContent = "Sarge (Accountability)";
    UI.coachStatusTitle.textContent = "Tough-Love Motivator";
    UI.coachAvatarIcon.innerHTML = '<i class="fa-solid fa-person-military-pointing"></i>';
    UI.coachIntroSender.textContent = "Sarge";
    UI.coachIntroText.textContent = "I am Sarge, your accountability coach. No excuses, no coddling. What triggers are you facing today? Let's tackle them directly.";
  } else if (coachType === 'yogi') {
    UI.coachNameTitle.textContent = "Yogi Ram (Mindfulness)";
    UI.coachStatusTitle.textContent = "Zen Meditation Guide";
    UI.coachAvatarIcon.innerHTML = '<i class="fa-solid fa-peace"></i>';
    UI.coachIntroSender.textContent = "Yogi Ram";
    UI.coachIntroText.textContent = "Deep peace to you. I am Yogi Ram, your mindfulness guide. Let's practice presence. Tell me what cravings you are sensing in your body.";
  } else {
    // Default CBT
    UI.coachNameTitle.textContent = "CBT Therapist";
    UI.coachStatusTitle.textContent = "Adaptive Clinical Coach";
    UI.coachAvatarIcon.innerHTML = '<i class="fa-solid fa-user-doctor"></i>';
    UI.coachIntroSender.textContent = "MindShift Coach";
    UI.coachIntroText.textContent = "Hello! I am your CBT recovery coach. How are you navigating your goals today? Update your emotional state in the dropdown to customize my coaching approach.";
  }
}

/**
 * Updates UI dashboard elements based on application state.
 */
export function updateDashboard(streak, currentHabit, logs) {
  if (UI.streakValue) {
    UI.streakValue.textContent = streak;
    UI.streakSuffix.textContent = streak === 1 ? 'Day' : 'Days';
    
    // Add glowing pulse animation on change
    const badge = UI.streakValue.closest('.streak-badge-large');
    if (badge) {
      badge.classList.remove('streak-pulse');
      void badge.offsetWidth; // trigger reflow
      badge.classList.add('streak-pulse');
    }
  }
  
  if (UI.habitTitle) {
    UI.habitTitle.textContent = currentHabit;
  }
  
  // Calculate savings
  const savings = calculateSavings(currentHabit, streak);
  if (UI.moneySaved) {
    UI.moneySaved.textContent = `$${savings.moneySaved.toFixed(2)}`;
  }
  if (UI.hoursSaved) {
    UI.hoursSaved.textContent = `${savings.hoursSaved} hrs`;
  }
  
  renderWeeklyGrid(logs);
  renderLogsHistory(logs);
  renderMilestoneBadges(streak);
  renderTriggerAnalytics(logs);
}

/**
 * Renders weekly grid representation of habit status.
 */
function renderWeeklyGrid(logs) {
  if (!UI.weeklyGrid) return;
  UI.weeklyGrid.innerHTML = '';
  
  // Get last 7 days starting from today backwards
  const days = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }

  days.forEach((dayStr, index) => {
    const logForDay = logs.find(l => l.date === dayStr);
    const dayName = new Date(dayStr).toLocaleDateString('en-US', { weekday: 'narrow' });
    
    const block = document.createElement('div');
    block.className = 'grid-day-block';
    block.style.animation = `slideUpIn 0.4s ease ${index * 0.05}s both`;
    
    let statusClass = 'empty';
    let statusText = 'No entry';
    
    if (logForDay) {
      if (logForDay.slipped) {
        statusClass = 'slip';
        statusText = 'Setback';
      } else {
        statusClass = 'clean';
        statusText = 'Clean Day';
      }
    }
    
    block.innerHTML = `
      <span class="day-label" aria-hidden="true">${dayName}</span>
      <div class="block-indicator ${statusClass}" aria-label="${formatDate(dayStr)}: ${statusText}"></div>
    `;
    UI.weeklyGrid.appendChild(block);
  });
}

/**
 * Renders list of logged entries securely.
 */
function renderLogsHistory(logs) {
  if (!UI.logsHistory) return;
  UI.logsHistory.innerHTML = '';
  
  if (logs.length === 0) {
    UI.logsHistory.innerHTML = '<div class="no-logs">No logged history yet. Start tracking above!</div>';
    return;
  }
  
  // Sort logs by date descending
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  sortedLogs.forEach(log => {
    const logItem = document.createElement('div');
    logItem.className = `log-history-item ${log.slipped ? 'slip' : 'clean'}`;
    
    const badge = log.slipped 
      ? '<span class="status-badge slip"><i class="fa-solid fa-triangle-exclamation"></i> Setback</span>' 
      : '<span class="status-badge clean"><i class="fa-solid fa-circle-check"></i> Clean</span>';
      
    logItem.innerHTML = `
      <div class="history-item-header">
        <span class="history-date">${formatDate(log.date)}</span>
        ${badge}
      </div>
      <p class="history-notes">${escapeHTML(log.notes || 'No notes logged.')}</p>
    `;
    UI.logsHistory.appendChild(logItem);
  });
}

/**
 * Updates milestone badges visual locks based on streak
 */
function renderMilestoneBadges(streak) {
  UI.milestoneBadges.forEach(btn => {
    const milestone = parseInt(btn.getAttribute('data-milestone'));
    if (streak >= milestone) {
      btn.className = "milestone-badge unlocked";
      btn.removeAttribute('aria-disabled');
    } else {
      btn.className = "milestone-badge locked";
      btn.setAttribute('aria-disabled', 'true');
    }
  });
}

/**
 * Renders horizontal statistics bar charts for trigger average craving levels
 */
function renderTriggerAnalytics(logs) {
  if (!UI.analyticsContainer) return;
  UI.analyticsContainer.innerHTML = '';
  
  const stats = calculateTriggerStats(logs);
  
  if (stats.length === 0) {
    UI.analyticsContainer.innerHTML = '<div class="no-logs">No trigger analytics available yet. Save daily logs to trace trends!</div>';
    if (UI.preventionTipText) {
      UI.preventionTipText.textContent = "Log at least 3 entries with different triggers to generate customized preventive strategies.";
    }
    return;
  }

  // Draw chart rows
  stats.forEach(stat => {
    const row = document.createElement('div');
    row.className = 'analytics-bar-row';
    
    const percentage = stat.avgUrge * 10; // scale 1-10 to 10-100%
    let urgeClass = 'low';
    if (stat.avgUrge >= 7.5) urgeClass = 'high';
    else if (stat.avgUrge >= 4.5) urgeClass = 'medium';
    
    row.innerHTML = `
      <div class="analytics-bar-label">
        <span>${escapeHTML(stat.trigger)}</span>
        <span class="count">${stat.avgUrge}/10 urge average (${stat.count} logs)</span>
      </div>
      <div class="analytics-bar-bg">
        <div class="analytics-bar-fill ${urgeClass}" role="progressbar" aria-valuenow="${stat.avgUrge}" aria-valuemin="1" aria-valuemax="10"></div>
      </div>
    `;
    UI.analyticsContainer.appendChild(row);
    
    // Animate width from 0 to target in next tick
    setTimeout(() => {
      const fill = row.querySelector('.analytics-bar-fill');
      if (fill) fill.style.width = `${percentage}%`;
    }, 50);
  });

  // Calculate highest trigger for customized preventative tips
  if (UI.preventionTipText) {
    const highest = [...stats].sort((a, b) => b.avgUrge - a.avgUrge)[0];
    UI.preventionTipText.textContent = getPreventionTipText(highest.trigger);
  }
}

function getPreventionTipText(trigger) {
  switch (trigger) {
    case 'Stress':
      return "Stress triggers cause your peak cravings. Establish a routine of taking three 2-minute breathing spaces at 11 AM, 3 PM, and 6 PM. Grounding physically stops cortisol spikes before a craving takes hold.";
    case 'Boredom':
      return "Boredom is your primary trigger. Identify three 'low-friction replacement activities' (e.g. playing a quick instrument riff, solving a quick puzzle, stretching). Keep these materials visible and immediate.";
    case 'Social pressure':
      return "Social triggers are highly active. Plan your refusal script ahead of time (e.g. 'No thanks, I am on a detox challenge this month'). Having a prepared card removes cognitive friction during temptation.";
    case 'Fatigue':
      return "Fatigue drains your prefrontal cortex of willpower. Enforce a strict sleep window. When exhausted, bypass choices by going directly to sleep or meditating rather than browsing or snacking.";
    case 'Loneliness':
      return "Loneliness prompts cravings. Plan list activities to connect: call a supportive friend, walk in a crowded park, or write a detailed self-reflection log to process your thoughts.";
    default:
      return "Understand your cues. Write down exactly what triggers your cravings, and prepare an 'If-Then' statement (e.g. 'If I feel stressed, then I will immediately do box breathing').";
  }
}

/**
 * Appends a message bubble safely inside the chatbot layout.
 */
export function addMessageToChat(sender, text) {
  if (!UI.coachChatBox) return;
  
  const msgBubble = document.createElement('div');
  msgBubble.className = `chat-bubble ${sender === 'user' ? 'user-msg' : 'coach-msg'}`;
  
  // Secure HTML output using sanitized escapeHTML
  msgBubble.innerHTML = `
    <div class="msg-sender">${sender === 'user' ? 'You' : 'Coach'}</div>
    <div class="msg-text">${escapeHTML(text)}</div>
  `;
  
  UI.coachChatBox.appendChild(msgBubble);
  UI.coachChatBox.scrollTop = UI.coachChatBox.scrollHeight;
}

/**
 * Toggles chatbot typing animation state.
 */
export function setChatLoading(isLoading) {
  if (!UI.chatTypingIndicator) return;
  if (isLoading) {
    UI.chatTypingIndicator.classList.remove('hidden');
    UI.coachChatBox.scrollTop = UI.coachChatBox.scrollHeight;
  } else {
    UI.chatTypingIndicator.classList.add('hidden');
  }
}

/**
 * Triggers Urge Surf modal breathing cycle animation loop.
 */
export function startBreathingCycle() {
  if (!UI.breathingCircle || !UI.breathingPrompt || !UI.breathingTechnique) return;
  
  let phase = 0;
  
  const runCycle = () => {
    const technique = UI.breathingTechnique.value;
    let duration = 4000;
    
    if (technique === 'box') {
      // Box Breathing: Inhale 4s -> Hold 4s -> Exhale 4s -> Hold 4s
      const stages = [
        { text: "Breathe In...", class: "inhale" },
        { text: "Hold...", class: "hold" },
        { text: "Breathe Out...", class: "exhale" },
        { text: "Hold...", class: "hold" }
      ];
      const current = stages[phase % 4];
      UI.breathingPrompt.textContent = current.text;
      UI.breathingCircle.className = 'breathing-circle';
      UI.breathingCircle.classList.add(current.class);
      phase++;
      duration = 4000;
    } else if (technique === 'relax') {
      // 4-7-8 Breathing: Inhale 4s -> Hold 7s -> Exhale 8s
      const stages = [
        { text: "Breathe In...", class: "inhale", time: 4000 },
        { text: "Hold...", class: "hold", time: 7000 },
        { text: "Breathe Out...", class: "exhale", time: 8000 }
      ];
      const current = stages[phase % 3];
      UI.breathingPrompt.textContent = current.text;
      UI.breathingCircle.className = 'breathing-circle';
      UI.breathingCircle.classList.add(current.class);
      
      // We need to dynamically adjust transition speeds in CSS dynamically!
      UI.breathingCircle.style.transitionDuration = `${current.time}ms`;
      
      duration = current.time;
      phase++;
    } else {
      // Equal Breathing: Inhale 4s -> Exhale 4s
      const stages = [
        { text: "Breathe In...", class: "inhale" },
        { text: "Breathe Out...", class: "exhale" }
      ];
      const current = stages[phase % 2];
      UI.breathingPrompt.textContent = current.text;
      UI.breathingCircle.className = 'breathing-circle';
      UI.breathingCircle.classList.add(current.class);
      phase++;
      duration = 4000;
    }
    
    breathingTimeout = setTimeout(runCycle, duration);
  };
  
  runCycle();
}

/**
 * Safely stops breathing animation loop.
 */
export function stopBreathingCycle() {
  if (breathingTimeout) {
    clearTimeout(breathingTimeout);
    breathingTimeout = null;
  }
  if (UI.breathingCircle) {
    UI.breathingCircle.className = 'breathing-circle';
    UI.breathingCircle.style.transitionDuration = '4s'; // reset
  }
}
