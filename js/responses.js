/**
 * MindShift Rich Response Library
 * 50+ curated, clinically-informed coaching responses.
 * Organized by coach type, mood, and keyword triggers.
 * Used as the primary response engine when the API proxy is unavailable.
 */

/* ── THOUGHT REFRAMING EXAMPLES ─────────────────────────────────────── */
export const THOUGHT_EXAMPLES = [
  {
    distortionType: 'All-or-Nothing Thinking',
    explanation: "You're viewing this as a complete success or total failure with no middle ground. One slip doesn't erase weeks of hard work.",
    reframed: "I had a setback, but that doesn't define my entire journey. Every day I choose recovery is a victory, and I can start fresh right now."
  },
  {
    distortionType: 'Catastrophizing',
    explanation: "You're predicting the absolute worst outcome as if it's certain. Discomfort from cravings is temporary and manageable — not a catastrophe.",
    reframed: "This feeling is uncomfortable, not dangerous. It will peak and pass within minutes. I have handled difficult feelings before and I can handle this."
  },
  {
    distortionType: 'Overgeneralization',
    explanation: "Using 'always' or 'never' turns one event into a permanent pattern. That's not accurate — your past shows you CAN resist.",
    reframed: "Just because I struggled this time doesn't mean I always will. I am building a new pattern one choice at a time."
  },
  {
    distortionType: 'Emotional Reasoning',
    explanation: "You're treating a feeling as a fact. Feeling weak doesn't mean you ARE weak — feelings are not reality.",
    reframed: "I feel the urge, but urges are just brain signals — not commands. I am in control of my actions even when I don't control my feelings."
  },
  {
    distortionType: 'Mind Reading',
    explanation: "You're assuming you know what others think about your struggle. Most people are focused on their own challenges, not judging you.",
    reframed: "I don't actually know what others think, and most people are rooting for me. I'm doing this for myself, not for anyone's approval."
  },
  {
    distortionType: 'Should Statements',
    explanation: "Rigid 'should' rules create shame and guilt when broken, which ironically increases relapse risk.",
    reframed: "I don't 'have to' be perfect — I choose to grow. Each imperfect step forward still moves me in the right direction."
  }
];

/* ── GROUNDING EXERCISES ─────────────────────────────────────────────── */
export const GROUNDING_EXERCISES = {
  default: `**Step 1 — Acknowledge Without Fighting:**\nClose your eyes. Locate where the craving lives in your body — tight chest, restless hands, dry mouth. Don't fight it. Name it: "This is a craving. It is temporary."\n\n**Step 2 — The 5-4-3-2-1 Technique:**\nOpen your eyes. Name 5 things you can SEE around you right now. Touch 4 physical objects. Listen for 3 sounds. Notice 2 smells. Say 1 positive statement about yourself out loud.\n\n**Step 3 — The 10-Minute Rule:**\nYour brain is manufacturing urgency. Tell yourself firmly: "I will wait exactly 10 minutes before making any decision." Set a timer. The craving will subside — they always do within 10-20 minutes.`,

  'Screen Time': `**Step 1 — Physical Interruption:**\nPut your phone or device face-down and physically stand up. The act of standing breaks the neural loop that's driving the urge.\n\n**Step 2 — Sensory Reset:**\nSplash cold water on your face and wrists. Look out a window at something 20+ feet away for 20 seconds to reset your focus system.\n\n**Step 3 — Redirect with Purpose:**\nPick up a physical object — a book, a pen, a stress ball. Give your hands something tangible to do. Your screen urge is really a boredom signal — answer it with real stimulation.`,

  'Smoking': `**Step 1 — The Breath Replacement:**\nThe oral and breathing ritual of smoking is what your body craves. Mimic it: inhale slowly for 4 counts through pursed lips, hold for 2, exhale for 6. Repeat 5 times.\n\n**Step 2 — Mouth Engagement:**\nThe oral fixation is real. Drink a large glass of cold water, chew sugar-free gum, or eat a crunchy piece of celery. Engage your mouth with something healthy.\n\n**Step 3 — Time the Urge:**\nNicotine cravings last an average of 3-5 minutes. Set a timer for 5 minutes and commit to doing anything else until it goes off. You will outlast this urge every time.`,

  'Junk Food / Sugar': `**Step 1 — Delay and Hydrate:**\nDrink a full glass of water immediately. Many food cravings are actually dehydration signals misread by the brain.\n\n**Step 2 — The Craving Inspection:**\nAsk yourself: Am I physically hungry, or emotionally triggered? Identify the emotion — boredom, stress, loneliness — and name it out loud.\n\n**Step 3 — Substitute Strategically:**\nEat something with a similar sensory profile but healthy: craving sweet? Try a date or apple. Craving crunchy? Try nuts or carrots. Satisfying the sensory need without the harm breaks the cycle.`
};

/* ── NUDGE MESSAGES ──────────────────────────────────────────────────── */
export const NUDGES = {
  'Screen Time': {
    low:    ["Your future self is being built right now — one offline hour at a time.", "Real life is happening outside the screen. Step into it."],
    medium: ["That scroll won't fill the void — it will deepen it. Put the device down for 15 minutes and notice how much better you feel.", "Your attention is your most valuable resource. Don't give it away for free."],
    high:   ["You are about to pick up the device again. PAUSE. Name the emotion driving this urge — boredom? anxiety? loneliness? Address that directly.", "The dopamine hit from scrolling lasts seconds. The regret lasts hours. Is it worth it?"]
  },
  'Smoking': {
    low:    ["Every cigarette not smoked adds 11 minutes back to your life. You're winning.", "Your lungs are healing right now. Don't interrupt the process."],
    medium: ["That craving is nicotine lying to you — telling you it's necessary when it's not. Take 10 deep breaths. You don't need it.", "The urge peaks at 3 minutes and fades. You are stronger than a 3-minute chemical signal."],
    high:   ["STOP. The cravings will pass. They always pass. Pick up your phone and walk outside — change your environment NOW.", "This is the hardest moment, which means this is the most important moment. Win this one and the next will be easier."]
  },
  'Junk Food / Sugar': {
    low:    ["Your body is craving nutrients, not sugar. Give it water and something whole.", "One healthy choice creates momentum for the next. Keep the chain going."],
    medium: ["The sugar crash after a binge is worse than the craving right now. Your future self thanks you for resisting.", "Eat an apple, drink water, wait 20 minutes. If you still want it, the craving won, not willpower — but you'll probably forget about it."],
    high:   ["Name the emotion behind this craving — stress? boredom? loneliness? That emotion needs attention, not sugar.", "Your brain is hijacked right now. Walk away from the kitchen. Change rooms. Give yourself 10 minutes."]
  },
  'Procrastination': {
    low:    ["Action creates motivation — not the other way around. Do just the first 2 minutes.", "The task feels bigger in your mind than it is in reality. Start and it will shrink."],
    medium: ["You're not lazy — you're avoidant. Ask yourself: What specifically am I afraid of with this task?", "The discomfort of starting is temporary. The regret of not starting follows you all day."],
    high:   ["Set a 5-minute timer. Work only until it rings. No commitment beyond that. Begin NOW.", "Future You is begging Present You to start. Be the person Future You needed."]
  },
  'Shopping / Spending': {
    low:    ["Add it to a wishlist and revisit in 48 hours. 80% of the time you won't want it.", "Financial freedom is bought with a thousand small 'no' moments. This is one of them."],
    medium: ["Calculate how many hours of work this purchase represents. Is it worth that many hours of your life?", "The excitement of buying fades within days. The financial stress stays for months."],
    high:   ["Close the tab. Log out. Walk away from the device. The purchase will still exist tomorrow if you truly need it.", "You've already won by pausing. Most impulse purchases happen in under 30 seconds of 'thinking'. You've already broken that pattern."]
  }
};

/* ── COACH RESPONSE LIBRARY ──────────────────────────────────────────── */
export const COACH_RESPONSES = {

  /* ── CBT THERAPIST ── */
  cbt: {
    mood: {
      Stressed: [
        "Stress activates our brain's threat system and makes cravings feel 10x more intense — that's neuroscience, not weakness. Let's start with one slow breath together. Can you drop your shoulders and exhale fully right now?",
        "I hear you. Stress is the #1 trigger for relapse, which means you're dealing with the hardest version of this. What specifically is causing the stress? Let's name it so we can address it directly.",
        "When we're stressed, our prefrontal cortex — the part that makes rational decisions — goes partially offline. That's why resisting feels impossible right now. The antidote is slowing your breathing to re-engage it. 4 counts in, 6 counts out.",
        "You reached out instead of acting on the urge. That's actually a huge win. Stress craving is your brain asking for relief — let's find it in a way that doesn't cost you your progress."
      ],
      Anxious: [
        "Anxiety and cravings share the same nervous system pathway, which is why one triggers the other. The fastest way to interrupt anxiety is cold water on your wrists. Try it right now while we talk.",
        "Your nervous system is in overdrive. Progressive muscle relaxation works in minutes: tense your fists as tight as you can for 10 seconds, then release completely. Notice the wave of calm. Do it 3 times.",
        "Anxiety lies. It tells you that giving in will bring relief — but the opposite is true. Giving in intensifies anxiety over time. The only way through is through. I'm here with you.",
        "Let's get grounded. Look around and name 5 things you can see right now. This activates the parasympathetic nervous system and literally calms your brain chemistry within seconds."
      ],
      Tempted: [
        "This craving will peak in the next 3-5 minutes and then begin fading. That's not a guess — that's how dopamine-driven cravings biologically work. Your only job is to outlast those minutes.",
        "You're tempted, which means you're at the most important decision point of your recovery. Every time you resist here, you're literally building a stronger neural pathway. This is where growth happens.",
        "Tell me your 'why' — the real reason you started this journey. Not the surface reason, but the deep one. Reconnecting to that right now is more powerful than any willpower technique.",
        "The craving feels like a need, but it's just a strong want. You've survived difficult moments before. What's one thing you can do in the next 10 minutes that isn't related to the habit?"
      ],
      Motivated: [
        "This energy is gold — let's use it to build systems, not just willpower. What's one specific trigger you can remove from your environment today while you feel this strong?",
        "Motivation is the rarest fuel in recovery. You're feeling it right now, which means this is the perfect moment to set a concrete goal. What does your next milestone look like?",
        "Outstanding! Your brain is literally changing right now. Every motivated choice reinforces the new neural pathway. What's the one habit that replaced your old one that you're most proud of?",
        "Celebrate this feeling — you earned it. Now let's talk about what to do when motivation drops, because it will. Building a crisis plan NOW, while you feel strong, is the most powerful thing you can do."
      ],
      Bored: [
        "Boredom is massively underrated as a relapse trigger. Your brain is seeking stimulation, and the old habit was quick stimulation. Let's find a healthy replacement that actually engages you.",
        "The uncomfortable feeling you're calling 'boredom' is actually your brain recalibrating to find pleasure in non-addictive things. This phase passes — but it requires tolerating the discomfort short-term.",
        "What did you enjoy before this habit took hold? There's usually something underneath the boredom that got suppressed. Now is actually a good time to rediscover it.",
        "Boredom is a signal, not a sentence. It's telling you your current environment isn't meeting your needs. What's one engaging activity you could start in the next 5 minutes?"
      ],
      Calm: [
        "A calm moment is the perfect time to build your toolkit. Tell me about a recent win — even a small one. Let's analyze what worked so you can repeat it.",
        "Use this peace productively. What's one trigger you haven't addressed yet? Understanding triggers in calm moments gives you power over them in difficult ones.",
        "Calm is a great state for reflection. On a scale of 1-10, how confident do you feel about your recovery right now? What would move that number up by one point?",
        "This is the state you're fighting to maintain. Savor it. What choices today created this feeling? Let's make those choices a daily habit."
      ]
    },

    keywords: {
      slip: [
        "A slip is not a relapse — it's a data point. The most important question isn't 'why did I slip' but 'what can I learn from it?' Tell me what happened right before the slip.",
        "First: self-compassion. The research on habit change is clear — shame and self-criticism increase the likelihood of continued relapse. Take a breath and release the guilt.",
        "Every person who has ever successfully changed a habit has slipped multiple times. The difference between those who recover and those who don't is getting back up immediately — which is exactly what you're doing right now.",
        "A slip means you tried, and trying is the only path forward. Reset your counter, identify the trigger that caught you off-guard, and tell me one thing you'll do differently next time."
      ],
      relapse: [
        "Relapse is a recognized part of the change process — it doesn't mean you've failed, it means you're human. What matters is your very next decision, not what happened before.",
        "The brain patterns of addiction are strong, and one moment of weakness doesn't erase the progress you've made. Your neural pathways are still changed. Let's rebuild from here.",
        "I'm glad you came here instead of continuing. That's the most important choice you could have made. Let's not focus on the relapse — let's focus on the next 24 hours. What's your plan?"
      ],
      help: [
        "You asked for help — that's the bravest thing you can do in recovery. I'm here. Tell me what's happening right now and we'll work through it together.",
        "Reaching out takes more strength than people realize. You're not alone in this. What's the specific challenge you're facing right now?"
      ],
      craving: [
        "The craving you're feeling right now is temporary — even though it doesn't feel that way. Cravings follow a wave pattern: they build, peak, and break. You just need to surf it.",
        "Cravings are your old neural pathway firing, not a sign that you need the habit. Ride it out. Drink water. Change your location. The craving will pass within 10-15 minutes."
      ],
      strong: [
        "You ARE strong — the fact that you're here proves it. Strength in recovery isn't about never feeling the urge. It's about making a different choice in spite of the urge.",
        "Building strength is exactly what you're doing every time you resist. Your brain is physically growing new connections with each choice you make."
      ],
      why: [
        "Your 'why' is your anchor. When the urge hits hard, your reason for changing has to be more emotionally powerful than the craving. Tell me your deepest reason for doing this.",
        "Reconnecting to your purpose is one of the most powerful recovery tools. What was the moment you decided enough was enough? What are you fighting for?"
      ]
    }
  },

  /* ── ACCOUNTABILITY COACH (SARGE) ── */
  accountability: {
    mood: {
      Stressed:     ["Listen — stress is just discomfort, and discomfort is temporary. What's NOT temporary is the consequences of giving in. Handle the stress. Don't use it as an excuse."],
      Anxious:      ["Anxiety means you're about to do something brave. Use that energy. Channel it. Don't let it send you back to old habits that made everything worse."],
      Tempted:      ["STOP. Right now. You did NOT come this far to only come this far. That craving is a test and YOU are going to pass it. What is your next action?"],
      Motivated:    ["YES. Lock in this energy. This is who you really are. Now make one irreversible commitment today that proves it."],
      Bored:        ["Boredom is a weakness that habits exploit. Fill every idle moment with purpose. What productive thing will you do in the next 10 minutes?"],
      Calm:         ["Good. Now use this clarity to war-game your next challenge. When the urge hits again, what exactly will you do? Plan it NOW while you're calm."]
    },
    keywords: {
      slip:    ["A slip is not a failure — quitting after a slip is. Get up. Reset. What is your immediate action plan starting RIGHT NOW?"],
      relapse: ["Relapse is a detour, not a destination. You chose to reach out instead of continuing — that's the most important choice. Now what are you going to do differently?"],
      help:    ["You're asking for help. Good. That means you haven't given up. Here's my question back: what are YOU going to do right now?"],
      default: ["Cravings are weakness leaving your system. You have complete control over your next action. Don't fold. What task will you complete right now instead of giving in?"]
    }
  },

  /* ── YOGI RAM ── */
  yogi: {
    mood: {
      Stressed:     ["Peace, friend. Stress is just energy moving through you. Close your eyes, place your hand on your heart, and feel it beating — steady, strong, present. You are safe."],
      Anxious:      ["The anxious mind is a time traveler — always in the future. Come back to now. Feel the ground beneath your feet. Breathe in... and let everything go on the exhale."],
      Tempted:      ["The urge is a cloud passing through your sky. You are the sky — vast, unchanging, clear. Let the cloud pass. Do not become the cloud."],
      Motivated:    ["This light you feel is your true nature shining through. Honor it with one mindful act of self-care today."],
      Bored:        ["Boredom is the mind's resistance to stillness. In stillness there is wisdom. Sit with the emptiness for five minutes. You may be surprised what you find there."],
      Calm:         ["In this calm, you touch your truest self — the one who was always whole, always enough. Rest here as long as you need."]
    },
    keywords: {
      slip:    ["Compassion, dear one. The river sometimes changes course — it does not stop flowing. You have not failed. You have learned. Begin again with gentleness."],
      relapse: ["Even the lotus grows from mud. This moment is not a setback — it is soil for your growth. Breathe. Forgive. Begin again."],
      help:    ["You reached out, and in that reaching you showed great wisdom. You are not alone. Let's breathe together first."],
      default: ["Deep peace to you. The urge exists, but you are larger than it. Breathe in calm... breathe out the craving. This moment will pass, and you will remain."]
    }
  }
};

/* ── QUICK QUESTION CHIPS ─────────────────────────────────────────────── */
export const QUICK_QUESTIONS = [
  { emoji: '🔥', label: 'Motivate me!',          text: 'I need motivation to keep going right now.' },
  { emoji: '😰', label: "I'm craving",            text: "I'm having a strong craving and I don't know what to do." },
  { emoji: '😔', label: 'Feeling like giving up', text: "I feel like giving up on my recovery journey." },
  { emoji: '😢', label: 'I just slipped',          text: 'I slipped today and feel really bad about it.' },
  { emoji: '😤', label: "I'm stressed",            text: "I'm really stressed and it's making everything harder." },
  { emoji: '💡', label: 'Give me a coping tip',    text: 'Give me a practical coping tip I can use right now.' },
  { emoji: '🧘', label: 'Help me calm down',       text: 'Help me calm my mind and body right now.' },
  { emoji: '🏆', label: 'What is my progress?',   text: "Tell me something positive about my recovery progress." }
];

/* ── SMART MATCHING ENGINE ───────────────────────────────────────────── */

/**
 * Picks the best response from the library based on coach type, mood, and message.
 * @param {string} mood
 * @param {string} message
 * @param {string} coachType
 * @returns {string}
 */
export function getSmartResponse(mood, message, coachType = 'cbt') {
  const coach = COACH_RESPONSES[coachType] || COACH_RESPONSES.cbt;
  const msg = message.toLowerCase();

  // 1. Check keyword matches first (highest priority)
  const keywords = coach.keywords || {};
  const keywordMap = {
    slip:    ['slip', 'slipped', 'fell off'],
    relapse: ['relapse', 'relapsed', 'went back', 'started again'],
    craving: ['craving', 'urge', 'really want', 'need it'],
    help:    ['help', 'don\'t know', 'not sure', 'what do i'],
    strong:  ['strong', 'strength', 'can i do', 'able to'],
    why:     ['why', 'reason', 'purpose', 'point'],
    default: []
  };

  for (const [key, patterns] of Object.entries(keywordMap)) {
    if (key === 'default') continue;
    if (patterns.some(p => msg.includes(p))) {
      const pool = keywords[key] || keywords.default;
      if (pool && pool.length) return pickRandom(pool);
    }
  }

  // 2. Fall back to mood-based responses
  const moodPool = coach.mood?.[mood];
  if (moodPool && moodPool.length) return pickRandom(moodPool);

  // 3. Ultimate fallback
  const fallbacks = coach.keywords?.default || COACH_RESPONSES.cbt.keywords?.help;
  return fallbacks ? pickRandom(fallbacks) : "You're doing better than you think. Keep going — one choice at a time.";
}

/**
 * Gets a nudge message for the given habit and urge level.
 */
export function getSmartNudge(habit, urgeLevel, trigger) {
  const level = parseInt(urgeLevel);
  const tier  = level <= 3 ? 'low' : level <= 7 ? 'medium' : 'high';
  const pool  = NUDGES[habit]?.[tier] || NUDGES['Procrastination'][tier];
  return `${pickRandom(pool)}\n\n*Trigger detected: "${trigger}"* — address the root feeling, not the symptom.`;
}

/**
 * Gets a grounding exercise for the given habit.
 */
export function getSmartGrounding(habit) {
  return GROUNDING_EXERCISES[habit] || GROUNDING_EXERCISES.default;
}

/**
 * Gets a thought analysis using keyword detection.
 */
export function getSmartThoughtAnalysis(thought) {
  const t = thought.toLowerCase();

  if (t.includes('never') || t.includes('always') || t.includes('every time')) {
    return THOUGHT_EXAMPLES[2]; // Overgeneralization
  }
  if (t.includes('worst') || t.includes('terrible') || t.includes('disaster') || t.includes('ruined')) {
    return THOUGHT_EXAMPLES[1]; // Catastrophizing
  }
  if (t.includes('feel') && (t.includes('weak') || t.includes('worthless') || t.includes('failure'))) {
    return THOUGHT_EXAMPLES[3]; // Emotional Reasoning
  }
  if (t.includes('think') && (t.includes('they') || t.includes('people') || t.includes('everyone'))) {
    return THOUGHT_EXAMPLES[4]; // Mind Reading
  }
  if (t.includes('should') || t.includes('must') || t.includes('have to')) {
    return THOUGHT_EXAMPLES[5]; // Should Statements
  }
  return THOUGHT_EXAMPLES[0]; // All-or-Nothing (default)
}

/** Picks a random item from an array */
function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
