import { UI, updateDashboard, initFormDefaults, addMessageToChat, setChatLoading, startBreathingCycle, stopBreathingCycle, updateCoachPersonality } from './ui.js';
import { calculateStreak, escapeHTML } from './utils.js';
import { generateNudge, sendChatMessage, getGroundingExercise, analyzeThought, generateWeeklyReport } from './api.js';

// Extend UI refs for new settings elements
UI.modelSelect   = document.getElementById('modelSelect');
UI.clearKeyBtn   = document.getElementById('clearKeyBtn');
UI.keyModeBadge  = document.getElementById('keyModeBadge');
UI.modelInfoText = document.getElementById('modelInfoText');

// Application State
const state = {
  userName: 'Bharat',
  currentHabit: 'Screen Time',
  logs: [],
  apiKey: '',
  selectedModel: 'gemini-1.5-flash',
  theme: 'dark',
  activeCoach: 'cbt',
  chatHistory: []
};

// Cache API key globally in module
let geminiKey = '';

/**
 * Safely retrieves an item from localStorage.
 * @param {string} key - The localStorage key.
 * @param {string} fallback - The fallback value if key does not exist or throws.
 * @returns {string} The stored value or fallback.
 */
function safeGetItem(key, fallback = '') {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch (e) {
    console.warn(`Failed to read key "${key}" from localStorage:`, e);
    return fallback;
  }
}

/**
 * Safely writes an item to localStorage.
 * @param {string} key - The localStorage key.
 * @param {string} value - The value to store.
 */
function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.warn(`Failed to write key "${key}" to localStorage:`, e);
  }
}

/**
 * Safely removes an item from localStorage.
 * @param {string} key - The localStorage key.
 */
function safeRemoveItem(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn(`Failed to remove key "${key}" from localStorage:`, e);
  }
}

/**
 * Initializes Application
 */
function init() {
  loadLocalStorage();
  initFormDefaults();
  bindEvents();
  
  // Initial Dashboard Render
  const streak = calculateStreak(state.logs);
  updateDashboard(streak, state.currentHabit, state.logs);
  
  // Load Initial Nudge
  triggerNewNudge();
}

/**
 * Loads values from LocalStorage or sets defaults
 */
function loadLocalStorage() {
  state.userName = safeGetItem('mindshift_user_name', '');
  if (state.userName) {
    if (UI.welcomeUserText) {
      UI.welcomeUserText.textContent = state.userName;
    }
    if (UI.intakeOverlay) {
      UI.intakeOverlay.classList.add('hidden');
    }
  } else {
    if (UI.intakeOverlay) {
      UI.intakeOverlay.classList.remove('hidden');
    }
  }

  state.currentHabit = safeGetItem('mindshift_habit', 'Screen Time');
  if (UI.habitSelect) {
    UI.habitSelect.value = state.currentHabit;
  }
  
  const savedLogs = safeGetItem('mindshift_logs', '');
  state.logs = savedLogs ? JSON.parse(savedLogs) : [];
  
  geminiKey = safeGetItem('mindshift_api_key', '');
  state.apiKey = geminiKey;
  if (UI.apiKeyInput) {
    UI.apiKeyInput.value = geminiKey;
  }
  updateKeyModeBadge();

  // Load saved model
  state.selectedModel = safeGetItem('mindshift_model', 'gemini-1.5-flash');
  if (UI.modelSelect) {
    UI.modelSelect.value = state.selectedModel;
  }
  updateModelInfo(state.selectedModel);
  
  state.theme = safeGetItem('mindshift_theme', 'dark');
  if (state.theme === 'light') {
    document.body.classList.add('light-theme');
    if (UI.themeToggle) {
      UI.themeToggle.innerHTML = '<i class="fa-solid fa-sun" aria-hidden="true"></i>';
    }
  }
}

/**
 * Updates the header API status badge — always shows 'Live AI Active'
 * because the server proxy handles requests even without a user key.
 */
function updateKeyModeBadge() {
  if (!UI.apiStatus) return;
  // Always mark as live — proxy provides server-side key as fallback
  UI.apiStatus.className = 'api-status-badge active';
  UI.apiStatus.innerHTML = '<i class="fa-solid fa-circle" aria-hidden="true"></i> Live AI Active';

  const hasUserKey = !!(geminiKey && geminiKey.trim());
  if (UI.keyModeBadge) {
    if (hasUserKey) {
      UI.keyModeBadge.className = 'key-mode-badge byok';
      UI.keyModeBadge.innerHTML = '<i class="fa-solid fa-user-shield"></i> Using Your Key (BYOK)';
    } else {
      UI.keyModeBadge.className = 'key-mode-badge server';
      UI.keyModeBadge.innerHTML = '<i class="fa-solid fa-server"></i> Using Server Key';
    }
  }
  if (UI.clearKeyBtn) {
    if (hasUserKey) {
      UI.clearKeyBtn.classList.remove('hidden');
    } else {
      UI.clearKeyBtn.classList.add('hidden');
    }
  }
}

/** Model description helper */
const MODEL_INFO = {
  'gemini-1.5-flash': 'Gemini 1.5 Flash: Best balance of speed and quality for real-time coaching.',
  'gemini-1.5-pro':   'Gemini 1.5 Pro: Highest reasoning quality — ideal for complex thought reframing.',
  'gemini-2.0-flash': 'Gemini 2.0 Flash: Newest model — ultra-fast with improved instruction following.'
};

function updateModelInfo(model) {
  if (UI.modelInfoText) {
    UI.modelInfoText.textContent = MODEL_INFO[model] || '';
  }
}

/**
 * Submits a chat message to the coach personality
 */
async function handleChatSubmission(customText = '') {
  const message = customText ? customText.trim() : (UI.coachMessageInput ? UI.coachMessageInput.value.trim() : '');
  if (!message) return;
  
  const mood = UI.coachMoodSelect ? UI.coachMoodSelect.value : 'Calm';
  
  // Add User Message to screen
  addMessageToChat('user', message);
  if (!customText && UI.coachMessageInput) {
    UI.coachMessageInput.value = '';
  }
  
  // Save in local state chat history
  state.chatHistory.push({ sender: 'user', text: message });
  
  // Set typing state
  setChatLoading(true);
  
  try {
    const reply = await sendChatMessage(geminiKey, mood, message, state.activeCoach, state.chatHistory, state.selectedModel);
    addMessageToChat('coach', reply);
    state.chatHistory.push({ sender: 'coach', text: reply });
  } catch (err) {
    // This should never fire since sendChatMessage catches internally,
    // but just in case — show a helpful message
    addMessageToChat('coach', 'You are stronger than your cravings. Keep going — one moment at a time.');
  } finally {
    // ALWAYS stop the loading indicator no matter what
    setChatLoading(false);
  }
}

/**
 * Binds Event Handlers
 */
function bindEvents() {
  // Intake Form Submission
  if (UI.intakeForm) {
    UI.intakeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = escapeHTML(UI.userNameInput.value.trim());
      const habit = UI.intakeHabitSelect.value;
      if (!name) return;
      
      state.userName = name;
      state.currentHabit = habit;
      
      safeSetItem('mindshift_user_name', name);
      safeSetItem('mindshift_habit', habit);
      
      if (UI.welcomeUserText) {
        UI.welcomeUserText.textContent = name;
      }
      if (UI.habitSelect) {
        UI.habitSelect.value = habit;
      }
      
      // Hide Entrance Overlay screen
      if (UI.intakeOverlay) {
        UI.intakeOverlay.classList.add('hidden');
      }
      
      // Refresh Dashboard
      const streak = calculateStreak(state.logs);
      updateDashboard(streak, state.currentHabit, state.logs);
      triggerNewNudge();
    });
  }

  // Habit Selector change
  if (UI.habitSelect) {
    UI.habitSelect.addEventListener('change', (e) => {
      state.currentHabit = e.target.value;
      safeSetItem('mindshift_habit', state.currentHabit);
      
      const streak = calculateStreak(state.logs);
      updateDashboard(streak, state.currentHabit, state.logs);
      triggerNewNudge();
    });
  }

  // Coach Personality Select Box change
  if (UI.coachTypeSelect) {
    UI.coachTypeSelect.addEventListener('change', (e) => {
      state.activeCoach = e.target.value;
      state.chatHistory = []; // Reset message history for new coach profile
      
      // Remove all dynamic messages, keeping only the typing indicator
      const chatBox = UI.coachChatBox;
      if (chatBox) {
        chatBox.innerHTML = `
          <div class="chat-bubble coach-msg" id="coachIntroBubble">
            <div class="msg-sender" id="coachIntroSender">MindShift Coach</div>
            <div class="msg-text" id="coachIntroText">...</div>
          </div>
          <div id="chatTypingIndicator" class="chat-bubble coach-msg hidden" aria-hidden="true">
            <div class="typing-dots">
              <span></span><span></span><span></span>
            </div>
          </div>
        `;
        
        // Re-bind elements nested inside chat box
        UI.coachIntroSender = document.getElementById('coachIntroSender');
        UI.coachIntroText = document.getElementById('coachIntroText');
        UI.chatTypingIndicator = document.getElementById('chatTypingIndicator');
      }
      
      updateCoachPersonality(state.activeCoach);
    });
  }

  // Predefined Question Pill buttons
  UI.predefinedQuestionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const question = btn.getAttribute('data-question');
      if (question) {
        handleChatSubmission(question);
      }
    });
  });

  // Urge slider change
  if (UI.urgeSlider && UI.urgeValueDisplay) {
    UI.urgeSlider.addEventListener('input', (e) => {
      UI.urgeValueDisplay.textContent = e.target.value;
    });
    UI.urgeSlider.addEventListener('change', () => {
      triggerNewNudge();
    });
  }

  // Trigger select change
  if (UI.triggerSelect) {
    UI.triggerSelect.addEventListener('change', () => {
      triggerNewNudge();
    });
  }

  // CBT thought Reframer
  if (UI.reframeBtn && UI.thoughtInput) {
    UI.reframeBtn.addEventListener('click', async () => {
      const thought = UI.thoughtInput.value.trim();
      if (!thought) return;
      
      UI.reframeResults.classList.add('hidden');
      UI.reframeLoader.classList.remove('hidden');
      
      try {
        const analysis = await analyzeThought(geminiKey, thought);
        
        if (UI.distortionBadge && UI.distortionExplanation && UI.reframedThought) {
          UI.distortionBadge.textContent = analysis.distortionType;
          UI.distortionExplanation.textContent = analysis.explanation;
          UI.reframedThought.textContent = analysis.reframed;
          if (UI.distortionOriginalText) {
            UI.distortionOriginalText.textContent = `"${thought}"`;
          }
        }
        
        UI.reframeLoader.classList.add('hidden');
        UI.reframeResults.classList.remove('hidden');
      } catch (err) {
        UI.reframeLoader.classList.add('hidden');
        showToast("⚠️ Failed to analyze thought. Please try again.");
      }
    });
  }

  // Log Form submit
  if (UI.logForm) {
    UI.logForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const date = UI.logDate.value;
      const slipped = UI.logSlipped.checked;
      const notes = UI.logNotes.value.trim();
      const urge = parseFloat(UI.urgeSlider.value);
      const trigger = UI.triggerSelect.value;
      
      // Prevent duplicate log dates
      state.logs = state.logs.filter(l => l.date !== date);
      
      state.logs.push({ date, slipped, notes, urge, trigger });
      safeSetItem('mindshift_logs', JSON.stringify(state.logs));
      
      // Clear forms
      UI.logNotes.value = '';
      UI.logSlipped.checked = false;
      
      // Update
      const streak = calculateStreak(state.logs);
      updateDashboard(streak, state.currentHabit, state.logs);
      showToast('✅ Day logged successfully!');
    });
  }

  // Coaching Chat Message send button
  if (UI.coachSendBtn) {
    UI.coachSendBtn.addEventListener('click', () => handleChatSubmission());
  }

  if (UI.coachMessageInput) {
    UI.coachMessageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleChatSubmission();
      }
    });
  }

  // Settings Panel Toggle
  if (UI.settingsBtn && UI.apiPanel) {
    UI.settingsBtn.addEventListener('click', () => {
      UI.apiPanel.classList.toggle('hidden');
    });
  }

  // Save API Key
  if (UI.saveKeyBtn && UI.apiKeyInput) {
    UI.saveKeyBtn.addEventListener('click', () => {
      const key = UI.apiKeyInput.value.trim();
      safeSetItem('mindshift_api_key', key);
      geminiKey = key;
      state.apiKey = key;
      updateKeyModeBadge();
      showToast(key ? '✅ Personal key saved — BYOK mode active.' : '🔄 Key cleared. Using server key.');
      triggerNewNudge();
    });
  }

  // Clear API Key
  if (UI.clearKeyBtn) {
    UI.clearKeyBtn.addEventListener('click', () => {
      safeRemoveItem('mindshift_api_key');
      geminiKey = '';
      state.apiKey = '';
      if (UI.apiKeyInput) UI.apiKeyInput.value = '';
      updateKeyModeBadge();
      showToast('🔄 Key cleared. Using server key.');
    });
  }

  // Model selector change
  if (UI.modelSelect) {
    UI.modelSelect.addEventListener('change', (e) => {
      state.selectedModel = e.target.value;
      safeSetItem('mindshift_model', state.selectedModel);
      updateModelInfo(state.selectedModel);
      showToast(`🤖 Model switched to ${e.target.options[e.target.selectedIndex].text.split('—')[0].trim()}`);
    });
  }

  // Theme Toggle
  if (UI.themeToggle) {
    UI.themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      const isLight = document.body.classList.contains('light-theme');
      state.theme = isLight ? 'light' : 'dark';
      safeSetItem('mindshift_theme', state.theme);
      UI.themeToggle.innerHTML = isLight 
        ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>' 
        : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
    });
  }

  // Breathing technique dropdown selection change
  if (UI.breathingTechnique) {
    UI.breathingTechnique.addEventListener('change', () => {
      stopBreathingCycle();
      startBreathingCycle();
    });
  }

  // Urge Surfer / Grounding modal
  if (UI.surfBtn && UI.groundingModal) {
    UI.surfBtn.addEventListener('click', async () => {
      UI.groundingModal.classList.remove('hidden');
      UI.groundingModal.removeAttribute('aria-hidden');
      
      // Start breathing loop
      startBreathingCycle();
      
      // Fetch grounding instructions
      if (UI.groundingSteps) {
        UI.groundingSteps.innerHTML = '<div class="grounding-loader"><i class="fa-solid fa-circle-notch fa-spin"></i> Synthesizing urgent mindfulness guidelines...</div>';
      }
      
      try {
        const text = await getGroundingExercise(geminiKey, state.currentHabit);
        
        // Parse markdown lists to bullet points securely
        const lines = text.split('\n').filter(l => l.trim() !== '');
        const listItems = lines.map(line => {
          // Remove numbering/asterisks
          const cleanLine = line.replace(/^\d+\.\s*/, '').replace(/^\*\s*/, '').replace(/^\#\s*/, '').replace(/\*\*/g, '');
          return `<li>${cleanLine}</li>`;
        }).join('');
        
        UI.groundingSteps.innerHTML = `<ul>${listItems}</ul>`;
      } catch (err) {
        UI.groundingSteps.innerHTML = '<ul><li>Ground your feet on the floor. Feeling the solid support beneath you.</li><li>Slow down your breathing: inhale for 4 seconds, hold for 4, exhale for 4.</li><li>Remember: the urge is just a sensation. It will peak and pass.</li></ul>';
      }
    });
  }

  // Close Grounding Modal
  if (UI.closeGroundingBtn) {
    UI.closeGroundingBtn.addEventListener('click', () => {
      UI.groundingModal.classList.add('hidden');
      UI.groundingModal.setAttribute('aria-hidden', 'true');
      stopBreathingCycle();
    });
  }

  // Generate Weekly AI Report
  if (UI.generateReportBtn) {
    UI.generateReportBtn.addEventListener('click', async () => {
      if (state.logs.length === 0) {
        showToast('⚠️ Please log at least 1 day in your Reflection Log first.');
        return;
      }
      
      UI.reportPlaceholder.classList.add('hidden');
      UI.reportContent.classList.add('hidden');
      UI.reportLoader.classList.remove('hidden');
      
      try {
        const report = await generateWeeklyReport(
          geminiKey, 
          state.currentHabit, 
          state.logs, 
          calculateStreak(state.logs),
          state.selectedModel
        );
        
        if (UI.reportMetricsText && UI.reportInsightText && UI.reportDirectivesList) {
          UI.reportMetricsText.textContent = report.metricsText;
          UI.reportInsightText.textContent = report.insightText;
          
          UI.reportDirectivesList.innerHTML = '';
          report.directivesList.forEach(dir => {
            const li = document.createElement('li');
            li.textContent = dir;
            UI.reportDirectivesList.appendChild(li);
          });
        }
        
        UI.reportLoader.classList.add('hidden');
        UI.reportContent.classList.remove('hidden');
        showToast('📊 Weekly AI Report generated successfully!');
      } catch (err) {
        UI.reportLoader.classList.add('hidden');
        UI.reportPlaceholder.classList.remove('hidden');
        showToast('⚠️ Failed to compile Weekly Report. Try again.');
      }
    });
  }
}

/**
 * Shows a brief toast notification.
 * @param {string} message
 */
function showToast(message) {
  const existing = document.getElementById('ms-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'ms-toast';
  toast.className = 'ms-toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => toast.classList.add('ms-toast--visible'));

  // Auto-remove after 3s
  setTimeout(() => {
    toast.classList.remove('ms-toast--visible');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

/**
 * Triggers a new AI nudge in the background
 */
async function triggerNewNudge() {
  if (!UI.nudgeContent || !UI.nudgeLoader) return;
  
  const urge = UI.urgeSlider ? UI.urgeSlider.value : 5;
  const trigger = UI.triggerSelect ? UI.triggerSelect.value : 'Boredom';
  
  UI.nudgeContent.classList.add('hidden');
  UI.nudgeLoader.classList.remove('hidden');
  
  try {
    const nudge = await generateNudge(geminiKey, state.currentHabit, urge, trigger, state.selectedModel);
    UI.nudgeContent.textContent = nudge;
  } catch (err) {
    UI.nudgeContent.textContent = 'Take a deep breath. You are stronger than your cravings.';
  } finally {
    // ALWAYS hide loader and show content
    UI.nudgeLoader.classList.add('hidden');
    UI.nudgeContent.classList.remove('hidden');
  }
}

// Start application when DOM is fully loaded
window.addEventListener('DOMContentLoaded', init);
