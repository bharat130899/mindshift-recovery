/**
 * MindShift API module
 *
 * Calls the /api/gemini Vercel serverless proxy instead of calling
 * the Gemini API directly from the browser.  This means:
 *   - No API key is ever exposed in the client bundle.
 *   - If the user pastes their own key in the Settings panel, it
 *     is forwarded to the proxy as `userApiKey` (BYOK mode).
 *   - If no key is provided, the proxy uses the server-side env var.
 *   - If the proxy is unavailable, the rich local response library is used.
 */
import {
  getSmartResponse,
  getSmartNudge,
  getSmartGrounding,
  getSmartThoughtAnalysis
} from './responses.js';

/** Resolved proxy endpoint (relative when served by Vercel, absolute otherwise). */
const PROXY_URL = '/api/gemini';

/** Default model – overridden by user selection saved in localStorage. */
const DEFAULT_MODEL = 'gemini-1.5-flash';

/**
 * Internal helper: POST to the proxy with a 5-second timeout.
 * @param {string} prompt
 * @param {string} systemInstruction
 * @param {string} userApiKey  - Optional BYOK key
 * @param {string} model       - Gemini model identifier
 * @returns {Promise<string>} Generated text
 */
async function callProxy(prompt, systemInstruction, userApiKey = '', model = DEFAULT_MODEL) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000); // 5-second hard timeout

  try {
    const response = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, systemInstruction, model, userApiKey: userApiKey || '' }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    const data = await response.json();

    if (!response.ok) {
      if (data.offline) throw new Error('OFFLINE'); // server has no key → use fallback
      throw new Error(data.error || 'Proxy request failed');
    }

    return data.text;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') throw new Error('OFFLINE'); // timeout → treat as offline
    throw err;
  }
}

/* ─────────────────────────────────────────────────────────────────────────
   Public API functions
   ───────────────────────────────────────────────────────────────────────── */

/**
 * Generates an intelligent, real-time nudge based on current urge and trigger.
 * @param {string} userApiKey
 * @param {string} habit
 * @param {number} urgeLevel
 * @param {string} trigger
 * @param {string} model
 */
export async function generateNudge(userApiKey, habit, urgeLevel, trigger, model) {
  const systemPrompt =
    'You are a supportive behavior coach. Write a single, punchy 2-sentence nudge encouraging the user to stay clean. ' +
    'Avoid generic statements; personalize the tip to their specific habit, urge level (1-10 scale), and situational trigger.';
  const prompt = `Habit to overcome: ${habit}\nCurrent craving level: ${urgeLevel}/10\nTrigger: ${trigger}`;

  try {
    return await callProxy(prompt, systemPrompt, userApiKey, model);
  } catch (err) {
    if (err.message !== 'OFFLINE') console.warn('Nudge proxy failed, using local fallback:', err.message);
    return getSmartNudge(habit, urgeLevel, trigger);
  }
}

/**
 * Sends a chat message to the coaching AI with personality support.
 * @param {string} userApiKey
 * @param {string} mood
 * @param {string} message
 * @param {string} coachType  - 'cbt' | 'accountability' | 'yogi'
 * @param {Array}  history    - Previous chat messages
 * @param {string} model
 */
export async function sendChatMessage(userApiKey, mood, message, coachType = 'cbt', history = [], model) {
  let systemPrompt = '';

  if (coachType === 'accountability') {
    systemPrompt =
      `You are "Sarge", a tough-love Accountability Coach. Hold the user 100% accountable to break their habit. ` +
      `Be direct, bold, and high-energy. Call out excuse making immediately. Adapt to mood: "${mood}". Under 3 sentences.`;
  } else if (coachType === 'yogi') {
    systemPrompt =
      `You are "Yogi Ram", a gentle Mindfulness & Zen guide. Help the user find inner peace through sensory awareness and breathing. ` +
      `Speak in a peaceful, slow tone. Adapt to mood: "${mood}". Under 3 sentences.`;
  } else {
    systemPrompt =
      `You are "MindShift Coach", an expert Cognitive Behavioral Therapy (CBT) therapist. ` +
      `Help the user trace cognitive distortions and reframe thoughts logically. ` +
      `Adapt tone to mood: "${mood}". Stressed/Anxious → calming. Tempted → firm. Motivated → praise. ` +
      `Concise, conversational, under 3 sentences.`;
  }

  // Limit history to last 10 messages to avoid token bloat
  const recentHistory = history.slice(-10);
  const historyText = recentHistory
    .map(item => `${item.sender === 'user' ? 'User' : 'Coach'}: ${item.text}`)
    .join('\n');
  const prompt = `${historyText}\nUser (feeling ${mood}): ${message}\nCoach:`;

  try {
    return await callProxy(prompt, systemPrompt, userApiKey, model);
  } catch (err) {
    if (err.message !== 'OFFLINE') console.warn('Chat proxy failed, using local fallback:', err.message);
    return getSmartResponse(mood, message, coachType);
  }
}

/**
 * Generates crisis grounding text for the panic overlay.
 * @param {string} userApiKey
 * @param {string} habit
 * @param {string} model
 */
export async function getGroundingExercise(userApiKey, habit, model) {
  const systemPrompt =
    'You are a crisis therapist. Give a quick 3-step grounding exercise ' +
    '(e.g. 5-4-3-2-1 technique or progressive muscle relaxation) tailored to help someone ' +
    'surf through an intense urge to slip. Be structured, calm, and actionable.';
  const prompt = `I am feeling an overwhelming urge related to my habit: ${habit}. Help me now.`;

  try {
    return await callProxy(prompt, systemPrompt, userApiKey, model);
  } catch (err) {
    if (err.message !== 'OFFLINE') {
      console.warn('Grounding proxy failed, using local fallback:', err.message);
    }
    return getSmartGrounding(habit);
  }
}

/**
 * Analyzes a negative thought, detects a cognitive distortion, and reframes it.
 * Returns a structured { distortionType, explanation, reframed } object.
 * @param {string} userApiKey
 * @param {string} thought
 * @param {string} model
 */
export async function analyzeThought(userApiKey, thought, model) {
  const systemPrompt =
    `You are a clinical CBT thought analyst. Analyze the user's negative thought. ` +
    `Identify the primary Cognitive Distortion (e.g., All-or-Nothing Thinking, Catastrophizing, ` +
    `Overgeneralization, Labeling, Disqualifying the Positive). ` +
    `Explain briefly why the thought is a distortion, then provide a realistic, balanced, positive reframed alternative. ` +
    `Respond strictly in this JSON format:\n` +
    `{"distortionType":"Distortion Name","explanation":"Why this is a distortion.","reframed":"Constructive reframed thought."}`;

  try {
    const jsonText = await callProxy(thought, systemPrompt, userApiKey, model);
    const clean = jsonText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(clean);
  } catch (err) {
    if (err.message !== 'OFFLINE') {
      console.warn('Thought analysis proxy failed, using local fallback:', err.message);
    }
    return getSmartThoughtAnalysis(thought);
  }
}

/**
 * Generates an AI-driven Weekly Recovery Report.
 * Returns a structured JSON: { metricsText, insightText, directivesList }
 * @param {string} userApiKey
 * @param {string} habit
 * @param {Array} logs
 * @param {number} streak
 * @param {string} model
 */
export async function generateWeeklyReport(userApiKey, habit, logs, streak, model) {
  const logSummary = logs.map(l => `Date: ${l.date}, Status: ${l.slipped ? 'Setback' : 'Clean'}, Urge: ${l.urge}/10, Trigger: ${l.trigger}`).join('\n');
  const systemPrompt =
    `You are a clinical recovery program compiler. Analyze the user's weekly logs. ` +
    `Output a comprehensive recovery review containing statistical reviews, behavioral insights, and CBT recovery directives. ` +
    `Respond strictly in this JSON format:\n` +
    `{"metricsText":"Statistical summary of clean days vs setbacks.","insightText":"Clinical analysis of their active emotional trigger patterns.","directivesList":["Actionable directive 1","Actionable directive 2","Actionable directive 3"]}`;
  
  const prompt = `Habit: ${habit}\nStreak: ${streak} days\nWeekly logs:\n${logSummary || 'No logs entered yet.'}`;

  try {
    const jsonText = await callProxy(prompt, systemPrompt, userApiKey, model);
    const clean = jsonText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(clean);
  } catch (err) {
    if (err.message !== 'OFFLINE') {
      console.warn('Weekly report proxy failed, using local fallback:', err.message);
    }
    return getLocalWeeklyReport(habit, logs, streak);
  }
}

/* ─────────────────────────────────────────────────────────────────────────
   Local fallbacks — delegate to the rich responses.js library
   ───────────────────────────────────────────────────────────────────────── */

function localNudge(habit, urgeLevel, trigger) {
  return getSmartNudge(habit, urgeLevel, trigger);
}

function localCoachResponse(mood, message, coachType) {
  return getSmartResponse(mood, message, coachType);
}

/**
 * Computes a smart local weekly report fallback using logs and streak stats.
 */
function getLocalWeeklyReport(habit, logs, streak) {
  const total = logs.length;
  const slips = logs.filter(l => l.slipped).length;
  const clean = total - slips;
  
  // Calculate top trigger
  const triggerMap = {};
  logs.forEach(l => {
    if (l.trigger) {
      triggerMap[l.trigger] = (triggerMap[l.trigger] || 0) + 1;
    }
  });
  const topTrigger = Object.keys(triggerMap).sort((a, b) => triggerMap[b] - triggerMap[a])[0] || 'N/A';

  const metricsText = `Over your last ${total} logs, you successfully maintained ${clean} Clean Days with ${slips} reported setbacks. Your current recovery streak is active at ${streak} consecutive days.`;

  const insights = {
    'Stress': `Your log history indicates a strong susceptibility to Stress-triggered urges. When your neural cortisol levels spike, your brain defaults to seeking dopamine release via ${habit}. Practicing physical grounding is necessary to disrupt this pathway.`,
    'Boredom': `Boredom triggers are prompting automated craving routines. The lack of sensory stimulation makes your brain seek instant rewards via ${habit}. Establishing low-friction offline replacement habits is highly recommended.`,
    'Social pressure': `Social environmental cues are prompting habit activation. Refusal practice and pre-planning your boundary scripts will build confidence to override peer triggers.`,
    'Fatigue': `Physical exhaustion is weakening your prefrontal cortex's executive control system. Prioritize consistent sleep cycles to restore cognitive willpower and resist urges.`,
    'Loneliness': `Urges occur frequently during isolation. Connect with peers, log reflections, or establish social check-in schedules to reduce loneliness-driven dopamine search paths.`,
    'N/A': `Establish more daily logs to help the AI detect pattern matches and trigger correlations in your recovery habits.`
  };

  const insightText = insights[topTrigger] || insights['N/A'];

  const directives = {
    'Smoking': [
      "Keep standard oral replacements (sugar-free gum, mints, cold water) immediately on hand.",
      "Executepursued-lip deep breathing for 5 rounds when nicotine craving peaks (replaces oral ritual).",
      "Remove all environmental triggers (ashtrays, old lighters) from your immediate personal spaces."
    ],
    'Screen Time': [
      "Install a physical lock box or set grayscale mode on device screens to reduce visual attraction.",
      "Establish an 'Offline Zone' in your bedroom: no screens allowed past 9:30 PM.",
      "Plan 3 screen-free, high-engagement physical replacement activities (e.g. read, stretch, journal)."
    ],
    'Junk Food / Sugar': [
      "Clear your kitchen of highly processed snacks to eliminate impulse snacking friction.",
      "Drink a large glass of water and wait 15 minutes whenever a sweet craving occurs.",
      "Keep nutrient-dense, high-protein snacks (nuts, yogurt) prepped for hunger cues."
    ],
    'Procrastination': [
      "Use the '5-Minute Rule': Commit to starting the task for just 5 minutes with no further obligations.",
      "Break complex tasks down into micro-checkbox lists of single actions under 10 minutes.",
      "Lock away distractions (phone, tabs) before initiating a focused working sprint."
    ],
    'default': [
      "Document triggers instantly in your logs to build cognitive awareness of cues.",
      "Practice Box Breathing (4s Inhale, 4s Hold, 4s Exhale, 4s Hold) during sudden urges.",
      "Reconnect to your recovery 'Why' statement daily before starting your dashboard activities."
    ]
  };

  const directivesList = directives[habit] || directives['default'];

  return { metricsText, insightText, directivesList };
}

