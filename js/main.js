import { UI, updateDashboard, initFormDefaults, addMessageToChat, setChatLoading, startBreathingCycle, stopBreathingCycle, updateCoachPersonality } from './ui.js';
import { calculateStreak } from './utils.js';
import { generateNudge, sendChatMessage, getGroundingExercise, analyzeThought } from './api.js';

// Application State
const state = {
  userName: 'Bharat',
  currentHabit: 'Screen Time',
  logs: [],
  apiKey: '',
  theme: 'dark',
  activeCoach: 'cbt',
  chatHistory: []
};

// Cache API key globally in module
let geminiKey = '';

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
  state.userName = localStorage.getItem('mindshift_user_name') || '';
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

  state.currentHabit = localStorage.getItem('mindshift_habit') || 'Screen Time';
  if (UI.habitSelect) {
    UI.habitSelect.value = state.currentHabit;
  }
  
  const savedLogs = localStorage.getItem('mindshift_logs');
  state.logs = savedLogs ? JSON.parse(savedLogs) : [];
  
  geminiKey = localStorage.getItem('mindshift_api_key') || '';
  state.apiKey = geminiKey;
  if (UI.apiKeyInput) {
    UI.apiKeyInput.value = geminiKey;
    updateApiKeyStatus(!!geminiKey);
  }
  
  state.theme = localStorage.getItem('mindshift_theme') || 'dark';
  if (state.theme === 'light') {
    document.body.classList.add('light-theme');
    if (UI.themeToggle) {
      UI.themeToggle.innerHTML = '<i class="fa-solid fa-sun" aria-hidden="true"></i>';
    }
  }
}

/**
 * Updates API key indicator status
 */
function updateApiKeyStatus(hasKey) {
  if (!UI.apiStatus) return;
  if (hasKey) {
    UI.apiStatus.className = 'api-status-badge active';
    UI.apiStatus.innerHTML = '<i class="fa-solid fa-circle" aria-hidden="true"></i> Live AI Active';
  } else {
    UI.apiStatus.className = 'api-status-badge inactive';
    UI.apiStatus.innerHTML = '<i class="fa-solid fa-circle" aria-hidden="true"></i> Offline Mode';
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
    const reply = await sendChatMessage(geminiKey, mood, message, state.activeCoach, state.chatHistory);
    setChatLoading(false);
    
    // Add Coach message to screen & state history
    addMessageToChat('coach', reply);
    state.chatHistory.push({ sender: 'coach', text: reply });
  } catch (err) {
    setChatLoading(false);
    addMessageToChat('coach', "I apologize, but I had trouble processing that. Can you repeat it?");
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
      
      const name = UI.userNameInput.value.trim();
      const habit = UI.intakeHabitSelect.value;
      
      if (!name) return;
      
      state.userName = name;
      state.currentHabit = habit;
      
      localStorage.setItem('mindshift_user_name', name);
      localStorage.setItem('mindshift_habit', habit);
      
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
      localStorage.setItem('mindshift_habit', state.currentHabit);
      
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
        }
        
        UI.reframeLoader.classList.add('hidden');
        UI.reframeResults.classList.remove('hidden');
      } catch (err) {
        UI.reframeLoader.classList.add('hidden');
        alert("Failed to analyze thought. Please try again.");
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
      localStorage.setItem('mindshift_logs', JSON.stringify(state.logs));
      
      // Clear forms
      UI.logNotes.value = '';
      UI.logSlipped.checked = false;
      
      // Update
      const streak = calculateStreak(state.logs);
      updateDashboard(streak, state.currentHabit, state.logs);
      alert('Day logged successfully!');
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
      localStorage.setItem('mindshift_api_key', key);
      geminiKey = key;
      state.apiKey = key;
      updateApiKeyStatus(!!key);
      alert(key ? 'Gemini API Key saved successfully!' : 'API Key removed. Running in Offline Mode.');
      triggerNewNudge();
    });
  }

  // Theme Toggle
  if (UI.themeToggle) {
    UI.themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      const isLight = document.body.classList.contains('light-theme');
      state.theme = isLight ? 'light' : 'dark';
      localStorage.setItem('mindshift_theme', state.theme);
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
    const nudge = await generateNudge(geminiKey, state.currentHabit, urge, trigger);
    UI.nudgeContent.textContent = nudge;
    UI.nudgeLoader.classList.add('hidden');
    UI.nudgeContent.classList.remove('hidden');
  } catch (err) {
    UI.nudgeContent.textContent = "Take a deep breath. You are stronger than your cravings.";
    UI.nudgeLoader.classList.add('hidden');
    UI.nudgeContent.classList.remove('hidden');
  }
}

// Start application when DOM is fully loaded
window.addEventListener('DOMContentLoaded', init);
