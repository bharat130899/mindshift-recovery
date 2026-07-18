/**
 * MindShift API module - Connects to Gemini 1.5 Flash API with local heuristic fallbacks.
 */

const GEMINI_MODEL = 'gemini-1.5-flash';

/**
 * Direct POST request helper to the Gemini API.
 */
async function callGemini(apiKey, prompt, systemInstruction) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
  
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 300
    }
  };

  if (systemInstruction) {
    body.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`Gemini API Error: ${response.statusText} (${response.status})`);
  }

  const data = await response.json();
  if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts) {
    return data.candidates[0].content.parts[0].text;
  }
  throw new Error("Invalid response format from Gemini API");
}

/**
 * Generates an intelligent, real-time nudge based on current urge and trigger.
 */
export async function generateNudge(apiKey, habit, urgeLevel, trigger) {
  if (!apiKey) {
    return getLocalNudge(habit, urgeLevel, trigger);
  }

  const systemPrompt = "You are a supportive behavior coach. Write a single, punchy 2-sentence nudge encouraging the user to stay clean. Avoid generic statements; personalize the tip to their specific habit, urge level (1-10 scale), and emotional/situational trigger.";
  const prompt = `Habit to overcome: ${habit}
Current craving level: ${urgeLevel}/10
Trigger: ${trigger}`;

  try {
    return await callGemini(apiKey, prompt, systemPrompt);
  } catch (error) {
    console.warn("Gemini nudge failed, using local engine: ", error);
    return getLocalNudge(habit, urgeLevel, trigger);
  }
}

/**
 * Core Adaptive Coaching Chat interaction supporting multiple personalities.
 */
export async function sendChatMessage(apiKey, mood, message, coachType = 'cbt', history = []) {
  if (!apiKey) {
    return getLocalCoachResponse(mood, message, coachType);
  }

  let systemPrompt = "";
  
  if (coachType === 'accountability') {
    systemPrompt = `You are "Sarge", a tough-love Accountability Coach. Your mission is to hold the user 100% accountable to break their habit.
Be direct, bold, and high-energy. Call out excuse making immediately. Push them to stay strong, use active directives, and don't coddle them.
Adapt to their current mood: "${mood}". Keep responses under 3 sentences.`;
  } else if (coachType === 'yogi') {
    systemPrompt = `You are "Yogi Ram", a gentle Mindfulness & Zen meditation guide. Help the user find inner peace and calm cravings through sensory awareness.
Speak in a peaceful, soothing, slow tone. Recommend breathing patterns, physical stretches, and connecting with nature.
Adapt to their current mood: "${mood}". Keep responses under 3 sentences.`;
  } else {
    // Default CBT Therapist
    systemPrompt = `You are "MindShift Coach", an expert Cognitive Behavioral Therapy (CBT) therapist. Help the user trace cognitive distortions (rationalizations) and reframe thoughts logically.
Adapt your coaching tone to the user's current mood: "${mood}".
- If Stressed/Anxious: Be calming, grounding, and offer quick mindfulness tips.
- If Tempted: Be firm, list immediate consequences of slipping, and ask them to wait 10 minutes.
- If Motivated: Praise progress and reinforce their momentum.
Keep responses concise, conversational, and under 3 sentences.`;
  }

  const promptHistory = history.map(item => `${item.sender === 'user' ? 'User' : 'Coach'}: ${item.text}`).join('\n');
  const prompt = `${promptHistory}\nUser (feeling ${mood}): ${message}\nCoach:`;

  try {
    return await callGemini(apiKey, prompt, systemPrompt);
  } catch (error) {
    console.warn("Gemini chat failed, using local engine: ", error);
    return getLocalCoachResponse(mood, message, coachType);
  }
}

/**
 * Generates crisis grounding text for the panic overlay.
 */
export async function getGroundingExercise(apiKey, habit) {
  if (!apiKey) {
    return getLocalGrounding(habit);
  }

  const systemPrompt = "You are a crisis therapist. Give a quick, 3-step grounding exercise (e.g. 5-4-3-2-1 technique or muscle relaxation) tailored to help someone surf through an intense urge to slip.";
  const prompt = `I am feeling an overwhelming urge to engage in my habit: ${habit}. Help me now.`;

  try {
    return await callGemini(apiKey, prompt, systemPrompt);
  } catch (error) {
    console.warn("Gemini grounding failed, using local engine: ", error);
    return getLocalGrounding(habit);
  }
}

/**
 * Analyzes a negative thought, detects cognitive distortions, and reframes it.
 */
export async function analyzeThought(apiKey, thought) {
  if (!apiKey) {
    return getLocalThoughtAnalysis(thought);
  }

  const systemPrompt = `You are a clinical CBT thought analyst. Analyze the user's negative thought. 
Identify the primary Cognitive Distortion (e.g., All-or-Nothing Thinking, Catastrophizing, Overgeneralization, Labeling, Disqualifying the Positive).
Explain briefly why the thought is a distortion, and then provide a realistic, balanced, and positive reframed alternative.
Respond strictly in this JSON format:
{
  "distortionType": "Distortion Name",
  "explanation": "Why this thought is a distortion.",
  "reframed": "Constructive reframed thought."
}`;

  try {
    const jsonText = await callGemini(apiKey, thought, systemPrompt);
    const cleanJson = jsonText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson);
  } catch (error) {
    console.warn("Gemini thought analysis failed, using local engine: ", error);
    return getLocalThoughtAnalysis(thought);
  }
}

/* --- LOCAL HEURISTIC FALLBACKS --- */

function getLocalNudge(habit, urgeLevel, trigger) {
  const level = parseInt(urgeLevel);
  let action = "Try drinking a glass of water and stepping away for 5 minutes.";
  if (habit === "Screen Time") {
    action = "Lock your phone in a drawer and take a 5-minute stretch outside.";
  } else if (habit === "Smoking") {
    action = "Grab a piece of sugar-free gum and take 10 slow, deep breaths.";
  } else if (habit === "Junk Food / Sugar") {
    action = "Eat a handful of nuts or a piece of fruit, and wait 15 minutes.";
  }

  return `You're sensing a level ${level} urge triggered by "${trigger}". Remember your commitment to breaking ${habit}. ${action}`;
}

function getLocalCoachResponse(mood, message, coachType) {
  const msg = message.toLowerCase();
  
  if (coachType === 'accountability') {
    if (msg.includes("slip") || msg.includes("relapse") || msg.includes("failed")) {
      return "Listen to me: a slip is an excuse. Reset the timer, face the reality of what triggered you, and commit 100% to starting again. No excuses now. What is your immediate recovery action?";
    }
    return "Cravings are just weakness leaving your system. Focus on your goals. You have complete control over your choices right now. Do not fold. What is the next task you will complete instead of slipping?";
  }

  if (coachType === 'yogi') {
    return "Deep peace to you. Let the urge exist inside you without reacting to it. Close your eyes and count five slow breaths, focusing on the cold air entering your nostrils. This moment will pass.";
  }
  
  // Default CBT Therapist
  if (mood === "Stressed" || mood === "Anxious") {
    return "I hear you, and it is completely normal to feel stressed. Let's start by releasing tension in your shoulders. Can you take a slow, deep breath in... and let it go?";
  }
  
  if (mood === "Tempted") {
    return "This craving is temporary and will peak and fade within 10-15 minutes. Focus on *why* you started this journey. Can we agree to wait just 10 minutes before making any decision?";
  }

  if (mood === "Motivated") {
    return "Outstanding energy! Celebrate this momentum—you are building new neural pathways every time you successfully resist an urge. Keep pushing forward!";
  }

  if (msg.includes("slip") || msg.includes("relapse") || msg.includes("failed")) {
    return "A slip is a data point, not a failure. It helps us understand what trigger caught you off guard. Let's learn from it together without judgment—what was happening right before the slip?";
  }

  return "Thank you for sharing that. Changing habits is a journey of small daily choices. What is one tiny action you can take right now to align with the person you want to become?";
}

function getLocalGrounding(habit) {
  return `1. **Acknowledge the Urge**: Close your eyes and locate where the craving lives in your body (tight throat, restless hands). Don't fight it, just observe it.
2. **5-4-3-2-1 Grounding**: Look around your room right now. Name 5 things you can see, 4 things you can physically touch, 3 things you can hear, 2 things you can smell, and 1 positive statement about yourself.
3. **Delayed Action**: Your brain is tricking you into thinking you *need* ${habit} right now. Tell yourself: "I will wait 10 minutes." Usually, the craving will subside.`;
}

function getLocalThoughtAnalysis(thought) {
  const t = thought.toLowerCase();
  
  let distortionType = "All-or-Nothing Thinking";
  let explanation = "You are looking at things in black-and-white categories. Because you slipped or felt an urge, you view yourself as a complete failure, ignoring your overall efforts.";
  let reframed = "A slip is a temporary bump on a long road. I have made progress, and I can choose to start fresh right now.";

  if (t.includes("never") || t.includes("always")) {
    distortionType = "Overgeneralization";
    explanation = "You are viewing a single negative event as a never-ending pattern of defeat by using absolute words like 'always' or 'never'.";
    reframed = "Just because I struggled this time does not mean I will never succeed. I will take this one choice at a time.";
  } else if (t.includes("worst") || t.includes("terrible") || t.includes("disaster")) {
    distortionType = "Catastrophizing";
    explanation = "You are magnifying the difficulty of resisting cravings, convincing yourself that the outcome will be an absolute disaster.";
    reframed = "Cravings are uncomfortable, but they are not dangerous and will pass. I can tolerate this discomfort.";
  }

  return {
    distortionType,
    explanation,
    reframed
  };
}
