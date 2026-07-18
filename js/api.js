/**
 * MindShift API module
 *
 * Calls the /api/gemini Vercel serverless proxy instead of calling
 * the Gemini API directly from the browser.  This means:
 *   - No API key is ever exposed in the client bundle.
 *   - If the user pastes their own key in the Settings panel, it
 *     is forwarded to the proxy as `userApiKey` (BYOK mode).
 *   - If no key is provided, the proxy uses the server-side env var.
 */

/** Resolved proxy endpoint (relative when served by Vercel, absolute otherwise). */
const PROXY_URL = '/api/gemini';

/** Default model – overridden by user selection saved in localStorage. */
const DEFAULT_MODEL = 'gemini-1.5-flash';

/**
 * Internal helper: POST to the proxy.
 * @param {string} prompt
 * @param {string} systemInstruction
 * @param {string} userApiKey  - Optional BYOK key
 * @param {string} model       - Gemini model identifier
 * @returns {Promise<string>} Generated text
 */
async function callProxy(prompt, systemInstruction, userApiKey = '', model = DEFAULT_MODEL) {
  const response = await fetch(PROXY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, systemInstruction, model, userApiKey: userApiKey || '' })
  });

  const data = await response.json();

  if (!response.ok) {
    if (data.offline) throw new Error('OFFLINE'); // server has no key → use fallback
    throw new Error(data.error || 'Proxy request failed');
  }

  return data.text;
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
    if (err.message === 'OFFLINE') return getLocalNudge(habit, urgeLevel, trigger);
    console.warn('Nudge proxy failed, using local fallback:', err.message);
    return getLocalNudge(habit, urgeLevel, trigger);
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
    if (err.message === 'OFFLINE') return getLocalCoachResponse(mood, message, coachType);
    console.warn('Chat proxy failed, using local fallback:', err.message);
    return getLocalCoachResponse(mood, message, coachType);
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
    if (err.message === 'OFFLINE') return getLocalGrounding(habit);
    console.warn('Grounding proxy failed, using local fallback:', err.message);
    return getLocalGrounding(habit);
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
    return getLocalThoughtAnalysis(thought);
  }
}

/* ─────────────────────────────────────────────────────────────────────────
   Local heuristic fallbacks (used when proxy is unavailable)
   ───────────────────────────────────────────────────────────────────────── */

function getLocalNudge(habit, urgeLevel, trigger) {
  const level = parseInt(urgeLevel);
  const actions = {
    'Screen Time': 'Lock your phone away and take a 5-minute walk outside.',
    'Smoking': 'Grab a piece of sugar-free gum and take 10 slow deep breaths.',
    'Junk Food / Sugar': 'Eat a handful of nuts or fruit, then wait 15 minutes.',
    'Procrastination': 'Set a 2-minute timer and begin just the very first step of your task.',
    'Shopping / Spending': 'Add to a wishlist instead. Revisit in 24 hours — you likely won\'t want it.'
  };
  const action = actions[habit] || 'Step away for 5 minutes and drink a glass of water.';
  return `You're sensing a level ${level} urge triggered by "${trigger}". Remember your commitment. ${action}`;
}

function getLocalCoachResponse(mood, message, coachType) {
  const msg = message.toLowerCase();

  if (coachType === 'accountability') {
    if (msg.includes('slip') || msg.includes('relapse') || msg.includes('failed')) {
      return "A slip is an excuse you're using against yourself. Reset the timer right now, identify the trigger, and commit 100%. What is your immediate recovery action?";
    }
    return "Cravings are weakness leaving your system. You have complete control right now. Don't fold. What task will you complete instead of slipping?";
  }

  if (coachType === 'yogi') {
    return "Deep peace to you. Let the urge exist without reacting to it. Close your eyes and count five slow breaths, feeling cool air enter your nostrils. This moment will pass.";
  }

  // CBT Therapist
  if (mood === 'Stressed' || mood === 'Anxious') {
    return "It's completely normal to feel stressed. Let's release tension — drop your shoulders and take one slow, full breath. You're doing better than you think.";
  }
  if (mood === 'Tempted') {
    return "This craving will peak and fade within 10–15 minutes. Focus on why you started this journey. Can we agree to wait just 10 minutes before making any decision?";
  }
  if (mood === 'Motivated') {
    return "Excellent! Every time you resist an urge, you're literally rewiring your brain's neural pathways. Keep this momentum — what's your next micro-goal today?";
  }
  if (msg.includes('slip') || msg.includes('relapse') || msg.includes('failed')) {
    return "A slip is a data point, not a verdict. What was the trigger? Let's analyze it together so your next response is stronger.";
  }
  return "Thank you for sharing. Habit change happens one small, daily choice at a time. What is one micro-action you can take right now toward the person you want to become?";
}

function getLocalGrounding(habit) {
  return [
    `1. Acknowledge: Close your eyes and find where the craving lives in your body — tight chest, restless hands. Don't fight it; just observe it like a wave.`,
    `2. 5-4-3-2-1 Technique: Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 positive thing about yourself.`,
    `3. Delay: Your brain is creating urgency around "${habit}". Tell yourself: "I will wait 10 minutes." Urges almost always subside within that window.`
  ].join('\n');
}

function getLocalThoughtAnalysis(thought) {
  const t = thought.toLowerCase();
  if (t.includes('never') || t.includes('always')) {
    return {
      distortionType: 'Overgeneralization',
      explanation: "You're using absolute words like 'always' or 'never', turning one event into a permanent pattern of defeat.",
      reframed: "Just because I struggled this time doesn't mean I'll never succeed. I'll take this one choice at a time."
    };
  }
  if (t.includes('worst') || t.includes('terrible') || t.includes('disaster')) {
    return {
      distortionType: 'Catastrophizing',
      explanation: "You're magnifying discomfort into a catastrophe. Cravings are uncomfortable, not dangerous.",
      reframed: "This feeling is temporary and manageable. I have handled difficult moments before and I can handle this."
    };
  }
  return {
    distortionType: 'All-or-Nothing Thinking',
    explanation: "You're viewing the situation in black-and-white: either perfect success or total failure, ignoring the middle ground.",
    reframed: "A setback doesn't erase my progress. I can acknowledge this moment and choose differently right now."
  };
}
