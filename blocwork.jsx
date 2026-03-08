import { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ============================================================
// NEIL GRESHAM 16-WEEK CLIMBING TRAINING APP — v2
// ============================================================

const PHASES = [
  { id: 1, name: "Base", weeks: 4, repeat: 4, desc: "Build foundational strength and endurance" },
  { id: 2, name: "Strength", weeks: 4, repeat: 4, desc: "Develop max pulling power and lock-off strength" },
  { id: 3, name: "Power-Endurance", weeks: 1, repeat: 1, desc: "Sustain power through continuous intervals" },
  { id: 4, name: "Deload", weeks: 1, repeat: 1, desc: "Active recovery and system reset" },
  { id: 5, name: "Power", weeks: 3, repeat: 3, desc: "Explosive movement and dynamic bouldering" },
  { id: 6, name: "Skills", weeks: 3, repeat: 3, desc: "Refine technique and send projects" },
];

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const PHASE_DAYS = {
  1: [
    { label: "Rest + Cardio & Flexibility", sessions: [{ name: "Conditioning - Cardio & Flexibility - Dynamic", type: "A" }] },
    { label: "Hangboard + Arms & Core", sessions: [{ name: "Base Strength - Hangboard - Grip Rotations", type: "C" }, { name: "Base Strength - Arms & Core - Fixed Isometric", type: "C" }] },
    { label: "Rest + Conditioning", sessions: [{ name: "Conditioning - Supportive - Base Strength Fixed Isometric", type: "C" }] },
    { label: "Bouldering Pyramid", sessions: [{ name: "Base Strength - Bouldering - Pyramid", type: "B" }] },
    { label: "Rest + HIIT", sessions: [{ name: "Conditioning - HIIT Tabata Style 1", type: "A" }] },
    { label: "Freestyle / Pyramid / Hangboard", sessions: [{ name: "Skills - Freestyle Session", type: "B", optional: true }, { name: "Base Strength - Bouldering - Pyramid", type: "B", optional: true }, { name: "Base Strength - Hangboard - Grip Rotations", type: "C", optional: true }] },
    { label: "Rest + SACC + Conditioning", sessions: [{ name: "SACC - Circuits Fixed", type: "C", optional: true }, { name: "Conditioning - Supportive - Base Strength Fixed Isometric", type: "C" }] },
  ],
  2: [
    { label: "Rest + Cardio & Flexibility", sessions: [{ name: "Conditioning - Cardio & Flexibility - Dynamic", type: "A" }] },
    { label: "Hangboard Density + Arms & Core", sessions: [{ name: "Max Strength - Hangboard - Density", type: "C" }, { name: "Max Strength - Arms & Core - Pyramid Dynamic", type: "C" }] },
    { label: "Rest + Conditioning", sessions: [{ name: "Conditioning - Supportive - Max Strength Pyramid Dynamic", type: "C" }] },
    { label: "Limit Bouldering", sessions: [{ name: "Max Strength - Projects - Limit - Varied Angle", type: "B" }] },
    { label: "Rest + Cardio & Flexibility", sessions: [{ name: "Conditioning - Cardio & Flexibility - Dynamic", type: "A" }] },
    { label: "Freestyle / Limit Bouldering", sessions: [{ name: "Skills - Freestyle Session", type: "B", optional: true }, { name: "Max Strength - Projects - Limit - Varied Angle", type: "B", optional: true }] },
    { label: "Rest + SACC + Conditioning", sessions: [{ name: "SACC - Circuits Fixed", type: "C", optional: true }, { name: "Conditioning - Supportive - Max Strength Pyramid Dynamic", type: "C" }] },
  ],
  3: [
    { label: "Rest + Cardio & Flexibility", sessions: [{ name: "Conditioning - Cardio & Flexibility - Dynamic", type: "A" }] },
    { label: "Boulder Intervals - Triples", sessions: [{ name: "Power Endurance - Boulder Intervals - Triples", type: "B" }] },
    { label: "Rest + Conditioning", sessions: [{ name: "Conditioning - Supportive - Endurance Fixed Dynamic", type: "C" }] },
    { label: "Boulder Intervals - Triples", sessions: [{ name: "Power Endurance - Boulder Intervals - Triples", type: "B" }] },
    { label: "Rest + HIIT", sessions: [{ name: "Conditioning - HIIT Tabata Style 1", type: "A" }] },
    { label: "Freestyle / Triples", sessions: [{ name: "Skills - Freestyle Session", type: "B", optional: true }, { name: "Power Endurance - Boulder Intervals - Triples", type: "B", optional: true }] },
    { label: "Rest + SACC + Conditioning", sessions: [{ name: "SACC - Circuits Fixed", type: "C", optional: true }, { name: "Conditioning - Supportive - Endurance Fixed Dynamic", type: "C" }] },
  ],
  4: [
    { label: "Rest + Cardio & Flexibility", sessions: [{ name: "Conditioning - Cardio & Flexibility - Dynamic", type: "A" }] },
    { label: "Active Rest", sessions: [{ name: "SACC - Circuits Fixed", type: "C", optional: true }] },
    { label: "Rest + Conditioning", sessions: [{ name: "Conditioning - Supportive - Base Strength Fixed Isometric", type: "C" }] },
    { label: "Active Rest", sessions: [{ name: "SACC - Circuits Fixed", type: "C", optional: true }] },
    { label: "Rest + Conditioning", sessions: [{ name: "Conditioning - Supportive - Base Strength Fixed Isometric", type: "C", optional: true }] },
    { label: "Freestyle Session", sessions: [{ name: "Skills - Freestyle Session", type: "B" }] },
    { label: "Rest + Cardio & Flexibility", sessions: [{ name: "Conditioning - Cardio & Flexibility - Dynamic", type: "A" }] },
  ],
  5: [
    { label: "Rest + Cardio & Flexibility", sessions: [{ name: "Conditioning - Cardio & Flexibility - Dynamic", type: "A" }] },
    { label: "System Drills + Dynamic Boulders", sessions: [{ name: "Power - Bouldering - System Drills + Dynamic", type: "B" }] },
    { label: "Rest + Conditioning", sessions: [{ name: "Conditioning - Supportive - Max Strength Pyramid Dynamic", type: "C" }] },
    { label: "System Drills + Dynamic Boulders", sessions: [{ name: "Power - Bouldering - System Drills + Dynamic", type: "B" }] },
    { label: "Rest + Cardio & Flexibility", sessions: [{ name: "Conditioning - Cardio & Flexibility - Dynamic", type: "A" }] },
    { label: "Freestyle / Power Bouldering", sessions: [{ name: "Skills - Freestyle Session", type: "B", optional: true }, { name: "Power - Bouldering - System Drills + Dynamic", type: "B", optional: true }] },
    { label: "Active Rest + Conditioning", sessions: [{ name: "Conditioning - Supportive - Max Strength Pyramid Dynamic", type: "C" }] },
  ],
  6: [
    { label: "Rest + Cardio & Flexibility", sessions: [{ name: "Conditioning - Cardio & Flexibility - Dynamic", type: "A" }] },
    { label: "Tuning Session", sessions: [{ name: "Skills - Bouldering - Tuning Session", type: "B" }] },
    { label: "Rest + Conditioning", sessions: [{ name: "Conditioning - Supportive - Base Strength Fixed Isometric", type: "C" }] },
    { label: "Tuning Session", sessions: [{ name: "Skills - Bouldering - Tuning Session", type: "B" }] },
    { label: "Rest + Cardio & Flexibility", sessions: [{ name: "Conditioning - Cardio & Flexibility - Dynamic", type: "A" }] },
    { label: "Freestyle / Limit Bouldering", sessions: [{ name: "Skills - Freestyle Session", type: "B", optional: true }, { name: "Max Strength - Projects - Limit - Varied Angle", type: "B", optional: true }] },
    { label: "Rest + SACC + Conditioning", sessions: [{ name: "SACC - Circuits Fixed", type: "C", optional: true }, { name: "Conditioning - Supportive - Base Strength Fixed Isometric", type: "C" }] },
  ],
};

// --- TYPE A DATA ---
const FLEXIBILITY_EXERCISES = [
  { name: "Light Cardio", desc: "15-30 min run, bike, or rowing", workTime: 0, restTime: 0, sets: 1, isStopwatch: true, icon: "🏃" },
  { name: "Frog Stretch", desc: "Wide squat position, rock side to side", workTime: 20, restTime: 30, sets: 3, icon: "🐸" },
  { name: "Hip Openers", desc: "Standing hip circles, one leg at a time", workTime: 20, restTime: 30, sets: 3, perSide: true, icon: "🔄" },
  { name: "Hamstring A", desc: "Standing, move foot in and out", workTime: 20, restTime: 30, sets: 3, perSide: true, icon: "🦵" },
  { name: "Hamstring B", desc: "Hold leg with arm 10s, release and maintain 10s", workTime: 20, restTime: 30, sets: 3, perSide: true, icon: "🦿" },
  { name: "Calf Stretch", desc: "10s hold, push up, 10s hold", workTime: 20, restTime: 30, sets: 3, perSide: true, icon: "🦶" },
  { name: "Forearm/Shoulder/Pec Stretch", desc: "Static stretch — hold position", workTime: 20, restTime: 30, sets: 2, icon: "💪" },
  { name: "Shoulder Behind Head", desc: "Static stretch — reach behind head", workTime: 20, restTime: 30, sets: 2, icon: "🙆" },
  { name: "Lats Stretch", desc: "Static stretch — side bend with reach", workTime: 20, restTime: 30, sets: 2, icon: "↗" },
  { name: "Lower Back Stretch", desc: "Static stretch — gentle spinal flexion", workTime: 20, restTime: 30, sets: 2, icon: "🔃" },
  { name: "Shoulder Side Stretch", desc: "Static stretch — arm across chest", workTime: 20, restTime: 30, sets: 2, icon: "↔" },
];

const HIIT_EXERCISES = [
  { name: "Bicycles", desc: "Alternating bicycle crunches", workTime: 20, restTime: 10, icon: "🚴" },
  { name: "Squats", desc: "Bodyweight squats — full depth", workTime: 20, restTime: 10, icon: "🏋" },
  { name: "Knee-to-Elbow Planks", desc: "Plank, alternate knee to elbow", workTime: 20, restTime: 10, icon: "🧱" },
  { name: "Run on Spot, High Knees", desc: "Sprint in place with high knees", workTime: 20, restTime: 10, icon: "🏃" },
];

const HIIT_INTENSITIES = {
  Medium: { rounds: 4, blockRest: 300 },
  Hard: { rounds: 6, blockRest: 240 },
  "Very Hard": { rounds: 8, blockRest: 180 },
};

const WARMUP_FLOOR = [
  { name: "Pulse Raiser", desc: "Burpees or skipping", workTime: 45, restTime: 45, sets: 3, icon: "❤️‍🔥" },
  { name: "Arm Circles", desc: "Forward and backward", workTime: 30, restTime: 30, sets: 2, icon: "⭕" },
  { name: "Scapula Activations", desc: "Protract and retract", workTime: 30, restTime: 30, sets: 2, icon: "🦴" },
  { name: "Spinal Twists", desc: "Controlled rotations", workTime: 30, restTime: 30, sets: 2, icon: "🌀" },
  { name: "Leg Swings", desc: "Front-to-back and side-to-side", workTime: 30, restTime: 30, sets: 2, icon: "🦵" },
  { name: "X-Planks", desc: "Wide stance, alternating reaches", workTime: 30, restTime: 30, sets: 2, icon: "✖" },
  { name: "Band Side-Raise", desc: "Lateral raises with band", workTime: 15, restTime: 30, sets: 2, perSide: true, icon: "↕" },
  { name: "Band Rotator Cuff", desc: "External rotations", workTime: 15, restTime: 30, sets: 2, perSide: true, icon: "🔁" },
];

const WARMUP_BOULDERING = [
  { name: "3× V0", desc: "Easy warm-up boulders", restTime: 30, sets: 3, isClimb: true, icon: "🧗" },
  { name: "2× V1", desc: "Building intensity", restTime: 45, sets: 2, isClimb: true, icon: "🧗" },
  { name: "2× V2", desc: "Moderate warm-up", restTime: 60, sets: 2, isClimb: true, icon: "🧗" },
  { name: "2× V3", desc: "Approaching session grade", restTime: 90, sets: 2, isClimb: true, icon: "🧗" },
];

const WARMDOWN_EXERCISES = [
  { name: "Easy Climbing / Hangboard", desc: "Easy pull-ups or gentle climbing", workTime: 0, restTime: 0, sets: 1, isManual: true, icon: "🧗" },
  { name: "Forearm/Shoulder/Pec Stretch", desc: "Static — hold and breathe", workTime: 20, restTime: 30, sets: 2, icon: "💪" },
  { name: "Shoulder Behind Head", desc: "Static — reach behind", workTime: 20, restTime: 30, sets: 2, icon: "🙆" },
  { name: "Shoulder Across Chest", desc: "Static — arm across", workTime: 20, restTime: 30, sets: 2, icon: "↔" },
  { name: "Lats Stretch", desc: "Static — side bend reach", workTime: 20, restTime: 30, sets: 2, icon: "↗" },
];

// --- TYPE B ---
const BOULDERING_SESSIONS = {
  "Base Strength - Bouldering - Pyramid": {
    description: "Pyramid: grade blocks with timed attempts, rest between boulders AND between blocks",
    blocks: [
      { grade: "V4", count: 3, timeLimit: 600, restPerBoulder: 240, restAfterBlock: 420 },
      { grade: "V5", count: 3, timeLimit: 720, restPerBoulder: 300, restAfterBlock: 420 },
      { grade: "V6", count: 3, timeLimit: 900, restPerBoulder: 360, restAfterBlock: 420 },
      { grade: "V5", count: 3, timeLimit: 720, restPerBoulder: 300, restAfterBlock: 420 },
      { grade: "V4", count: 3, timeLimit: 600, restPerBoulder: 240, restAfterBlock: 0 },
    ],
  },
  "Max Strength - Projects - Limit - Varied Angle": {
    description: "Project-level boulders on varied angles. Full rest.",
    blocks: [
      { grade: "V6", count: 2, timeLimit: 900, restPerBoulder: 360, restAfterBlock: 480 },
      { grade: "V7", count: 2, timeLimit: 900, restPerBoulder: 420, restAfterBlock: 480 },
      { grade: "V6", count: 2, timeLimit: 900, restPerBoulder: 360, restAfterBlock: 0 },
    ],
  },
  "Power Endurance - Boulder Intervals - Triples": {
    description: "3 boulders back-to-back, minimal rest. 8 blocks.",
    isTriples: true,
    blocks: Array(8).fill(null).map((_, i) => ({ grade: "V3-4", count: 3, timeLimit: 0, restPerBoulder: 8, restAfterBlock: 360, label: `Block ${i + 1}` })),
  },
  "Power - Bouldering - System Drills + Dynamic": {
    description: "System board drills and dynamic boulders.",
    blocks: [
      { grade: "V4", count: 3, timeLimit: 600, restPerBoulder: 300, restAfterBlock: 480 },
      { grade: "V5", count: 3, timeLimit: 720, restPerBoulder: 300, restAfterBlock: 480 },
      { grade: "V4", count: 3, timeLimit: 600, restPerBoulder: 300, restAfterBlock: 0 },
    ],
  },
  "Skills - Freestyle Session": {
    description: "Open session — climb what you want.",
    blocks: [{ grade: "Any", count: 6, timeLimit: 0, restPerBoulder: 240, restAfterBlock: 0 }],
    isFreeStyle: true,
  },
  "Skills - Bouldering - Tuning Session": {
    description: "Dial in technique on familiar grades.",
    blocks: [
      { grade: "V4", count: 3, timeLimit: 600, restPerBoulder: 240, restAfterBlock: 360 },
      { grade: "V5", count: 3, timeLimit: 720, restPerBoulder: 300, restAfterBlock: 360 },
      { grade: "V4", count: 3, timeLimit: 600, restPerBoulder: 240, restAfterBlock: 0 },
    ],
  },
};

// --- TYPE C ---
const STRENGTH_SESSIONS = {
  "Base Strength - Hangboard - Grip Rotations": {
    description: "Hangboard grip rotations + 5×5 protocol. Auto-timed hang sequences.",
    isHangboardSession: true,
    exercises: [
      {
        name: "Focus: Half-Crimp",
        desc: "7s ON → 3s OFF × 3. One set.",
        sets: 1, restTime: 240, defaultLoad: "Bodyweight", edge: "30mm", isAutoHang: true,
        hangSteps: [
          { label: "HANG — Half-crimp", duration: 7, type: "on" },
          { label: "REST", duration: 3, type: "off" },
          { label: "HANG — Half-crimp", duration: 7, type: "on" },
          { label: "REST", duration: 3, type: "off" },
          { label: "HANG — Half-crimp", duration: 7, type: "on" },
        ],
      },
      {
        name: "Grip Rotations",
        desc: "HC 6s → 4s off → Open 6s → 4s off → HC 6s → 4s off → Open 6s = 1 set. 5 sets, 4 min rest.",
        sets: 5, restTime: 240, defaultLoad: "Bodyweight", edge: "30mm", isAutoHang: true,
        hangSteps: [
          { label: "HANG — Half-crimp", duration: 6, type: "on" },
          { label: "REST", duration: 4, type: "off" },
          { label: "HANG — Open/drag", duration: 6, type: "on" },
          { label: "REST", duration: 4, type: "off" },
          { label: "HANG — Half-crimp", duration: 6, type: "on" },
          { label: "REST", duration: 4, type: "off" },
          { label: "HANG — Open/drag", duration: 6, type: "on" },
        ],
      },
      {
        name: "5×5 Protocol — Left Hand",
        desc: "5s ON → 5s OFF × 5. Log load first.",
        sets: 5, restTime: 120, defaultLoad: "Bodyweight", is5x5: true, sideLabel: "LEFT", isAutoHang: true,
        hangSteps: [
          { label: "ON — Left", duration: 5, type: "on" }, { label: "OFF", duration: 5, type: "off" },
          { label: "ON — Left", duration: 5, type: "on" }, { label: "OFF", duration: 5, type: "off" },
          { label: "ON — Left", duration: 5, type: "on" }, { label: "OFF", duration: 5, type: "off" },
          { label: "ON — Left", duration: 5, type: "on" }, { label: "OFF", duration: 5, type: "off" },
          { label: "ON — Left", duration: 5, type: "on" },
        ],
      },
      {
        name: "5×5 Protocol — Right Hand",
        desc: "5s ON → 5s OFF × 5. Log load first.",
        sets: 5, restTime: 120, defaultLoad: "Bodyweight", is5x5: true, sideLabel: "RIGHT", isAutoHang: true,
        hangSteps: [
          { label: "ON — Right", duration: 5, type: "on" }, { label: "OFF", duration: 5, type: "off" },
          { label: "ON — Right", duration: 5, type: "on" }, { label: "OFF", duration: 5, type: "off" },
          { label: "ON — Right", duration: 5, type: "on" }, { label: "OFF", duration: 5, type: "off" },
          { label: "ON — Right", duration: 5, type: "on" }, { label: "OFF", duration: 5, type: "off" },
          { label: "ON — Right", duration: 5, type: "on" },
        ],
      },
    ],
  },
  "Base Strength - Arms & Core - Fixed Isometric": {
    description: "Lock-offs and front lever. Fixed tempo isometric.",
    exercises: [
      { name: "Alternating Lock-offs", desc: "5s@90° / 5s off / 5s@120° × 3 per set", sets: 3, targetReps: "6 lock-offs", restTime: 240, defaultLoad: "+10kg" },
      { name: "Front Lever Hold", desc: "Hold 6s / rest 4s × 4 per set", sets: 3, targetReps: "4 × 6s holds", restTime: 240, defaultLoad: "Stage 1" },
    ],
  },
  "Max Strength - Hangboard - Density": {
    description: "Hang to failure. Density protocol.",
    exercises: [
      { name: "Half-Crimp Density", desc: "Hang to failure (20-30s) on 30mm", sets: 4, targetReps: "To failure", restTime: 240, defaultLoad: "Bodyweight", isDensity: true },
      { name: "Open/Drag Density", desc: "Hang to failure (20-30s) on 30mm", sets: 2, targetReps: "To failure", restTime: 240, defaultLoad: "Bodyweight", isDensity: true },
    ],
  },
  "Max Strength - Arms & Core - Pyramid Dynamic": {
    description: "Pyramid loading — pull-ups and front lever.",
    exercises: [
      { name: "Pull-ups", desc: "Pyramid: up then down", sets: 3, restTime: 240, defaultLoad: "+5kg", pyramid: [{ reps: "4-6", load: "+5kg" }, { reps: "1-3", load: "+10kg" }, { reps: "4-6", load: "+5kg" }] },
      { name: "Front Lever Reps", desc: "Pyramid stages", sets: 3, restTime: 240, defaultLoad: "Stage 1", pyramid: [{ reps: "5×3s", load: "Stage 1" }, { reps: "3×3s", load: "Stage 2" }, { reps: "5×3s", load: "Stage 1" }] },
    ],
  },
  "Conditioning - Supportive - Base Strength Fixed Isometric": {
    description: "Supersets: do A → immediately B → rest → repeat.",
    isSupersetSession: true,
    supersets: [
      { a: { name: "Forearm Extensions", targetReps: "15-20", defaultLoad: "Light band" }, b: { name: "Wrist Curls", targetReps: "15-20", defaultLoad: "5kg" }, sets: 3, restTime: 150 },
      { a: { name: "Suspension T's", targetReps: "10-12", defaultLoad: "Bodyweight" }, b: { name: "Reverse Wrist Curls", targetReps: "15-20", defaultLoad: "3kg" }, sets: 3, restTime: 150 },
      { a: { name: "Suspension Y's", targetReps: "10-12", defaultLoad: "Bodyweight" }, b: { name: "Side Wrist Curls", targetReps: "15-20", defaultLoad: "3kg" }, sets: 3, restTime: 150 },
      { a: { name: "Suspension Push-ups", targetReps: "12-15", defaultLoad: "Bodyweight" }, b: { name: "Russian Twists", targetReps: "20", defaultLoad: "5kg" }, sets: 3, restTime: 150 },
    ],
    exercises: [],
  },
  "Conditioning - Supportive - Max Strength Pyramid Dynamic": {
    description: "Supportive conditioning, pyramid dynamic.",
    exercises: [
      { name: "Dumbbell Rows", desc: "Pyramid load", sets: 3, targetReps: "8-12", restTime: 180, defaultLoad: "15kg" },
      { name: "Face Pulls", desc: "Control the eccentric", sets: 3, targetReps: "12-15", restTime: 120, defaultLoad: "Medium band" },
      { name: "Plank Hold", desc: "Maintain alignment", sets: 3, targetReps: "30-45s", restTime: 120, defaultLoad: "Bodyweight" },
      { name: "Reverse Flys", desc: "Light, squeeze at top", sets: 3, targetReps: "12-15", restTime: 120, defaultLoad: "5kg" },
    ],
  },
  "Conditioning - Supportive - Endurance Fixed Dynamic": {
    description: "Endurance conditioning. Higher reps, shorter rest.",
    exercises: [
      { name: "Push-ups", desc: "2s down, 1s up", sets: 3, targetReps: "15-20", restTime: 90, defaultLoad: "Bodyweight" },
      { name: "Bodyweight Rows", desc: "Rings or bar", sets: 3, targetReps: "12-15", restTime: 90, defaultLoad: "Bodyweight" },
      { name: "Plank Variations", desc: "Side/front alternating", sets: 3, targetReps: "30s each", restTime: 90, defaultLoad: "Bodyweight" },
      { name: "Band Pull-Aparts", desc: "High reps", sets: 3, targetReps: "20-25", restTime: 60, defaultLoad: "Light band" },
    ],
  },
  "SACC - Circuits Fixed": {
    description: "SACC: timed climbing stints with fixed rest.",
    isSACC: true,
    stints: [
      { climb: 300, rest: 300 }, { climb: 480, rest: 480 }, { climb: 360, rest: 480 },
      { climb: 480, rest: 480 }, { climb: 480, rest: 480 }, { climb: 480, rest: 420 },
      { climb: 300, rest: 0 },
    ],
    exercises: [],
  },
};

// --- AUDIO ---
const beep = (freq = 880, dur = 150) => { try { const c = new (window.AudioContext || window.webkitAudioContext)(); const o = c.createOscillator(); const g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = freq; g.gain.value = 0.3; o.start(); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur / 1000); o.stop(c.currentTime + dur / 1000); } catch {} };
const doubleBeep = () => { beep(880, 100); setTimeout(() => beep(1100, 150), 150); };
const tripleBeep = () => { beep(880, 80); setTimeout(() => beep(880, 80), 120); setTimeout(() => beep(1320, 200), 240); };

// --- STORAGE ---
const LS = { get: (k, d) => { try { const v = localStorage.getItem(`gresham_${k}`); return v ? JSON.parse(v) : d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(`gresham_${k}`, JSON.stringify(v)); } catch {} } };
const fmtTime = (s) => { if (s < 0) s = 0; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

const ExerciseIcon = ({ icon, size = "lg" }) => {
  const sz = size === "lg" ? "w-28 h-28" : "w-14 h-14";
  return <div className={`${sz} rounded-2xl bg-neutral-800 flex items-center justify-center border border-neutral-700`}><span className={size === "lg" ? "text-4xl" : "text-xl"}>{icon || "🧗"}</span></div>;
};

// ============================================================
// TIMER HOOK
// ============================================================
const useTimer = () => {
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState("idle");
  const ref = useRef(null);
  const startRef = useRef(null);
  const targetRef = useRef(0);
  const elapsedRef = useRef(0);
  const clear = useCallback(() => { if (ref.current) { clearInterval(ref.current); ref.current = null; } setRunning(false); }, []);
  const tick = useCallback((cd) => { const el = Math.floor((Date.now() - startRef.current) / 1000) + elapsedRef.current; if (cd) { const r = Math.max(0, targetRef.current - el); setTime(r); if (r <= 0) { clearInterval(ref.current); ref.current = null; setRunning(false); } } else setTime(el); }, []);
  const startCountdown = useCallback((s) => { clear(); setTime(s); targetRef.current = s; setMode("countdown"); startRef.current = Date.now(); elapsedRef.current = 0; setRunning(true); ref.current = setInterval(() => tick(true), 200); }, [clear, tick]);
  const startStopwatch = useCallback(() => { clear(); setTime(0); setMode("stopwatch"); startRef.current = Date.now(); elapsedRef.current = 0; setRunning(true); ref.current = setInterval(() => tick(false), 200); }, [clear, tick]);
  const pause = useCallback(() => { if (running) { elapsedRef.current += Math.floor((Date.now() - startRef.current) / 1000); clear(); } }, [running, clear]);
  const resume = useCallback(() => { if (!running && mode !== "idle") { startRef.current = Date.now(); setRunning(true); ref.current = setInterval(() => tick(mode === "countdown"), 200); } }, [running, mode, tick]);
  const addTime = useCallback((s) => { targetRef.current = Math.max(0, targetRef.current + s); const el = running ? Math.floor((Date.now() - startRef.current) / 1000) + elapsedRef.current : elapsedRef.current; setTime(Math.max(0, targetRef.current - el)); }, [running]);
  const stop = useCallback(() => { clear(); setMode("idle"); setTime(0); }, [clear]);
  useEffect(() => () => clear(), [clear]);
  return { time, running, mode, startCountdown, startStopwatch, pause, resume, addTime, stop };
};

// ============================================================
// COMMON
// ============================================================
const BottomNav = ({ view, setView, onHome }) => (
  <div className="fixed bottom-0 left-0 right-0 bg-neutral-900 border-t border-neutral-800 flex z-50" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
    <button onClick={onHome} className={`flex-1 py-3 flex flex-col items-center gap-0.5 ${view === "home" ? "text-amber-400" : "text-neutral-500"}`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>
      <span className="text-xs tracking-wider" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>HOME</span>
    </button>
    <button onClick={() => setView("history")} className={`flex-1 py-3 flex flex-col items-center gap-0.5 ${view === "history" ? "text-amber-400" : "text-neutral-500"}`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      <span className="text-xs tracking-wider" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>HISTORY</span>
    </button>
  </div>
);

const ProgressBar = ({ current, total }) => (
  <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
    <div className="h-full bg-amber-400 transition-all duration-500 rounded-full" style={{ width: `${(current / Math.max(total, 1)) * 100}%` }} />
  </div>
);

// ============================================================
// TYPE A — Timer (FIXED: 10s GET READY + Light Cardio stopwatch)
// ============================================================
const SessionTypeA = ({ exercises: initEx, sessionName, onComplete, isHIIT, hiitIntensity }) => {
  const exercises = useMemo(() => {
    if (!isHIIT) return initEx;
    const cfg = HIIT_INTENSITIES[hiitIntensity || "Medium"];
    const out = [];
    HIIT_EXERCISES.forEach((ex, i) => {
      out.push({ ...ex, sets: cfg.rounds });
      if (i < HIIT_EXERCISES.length - 1) out.push({ name: "Block Rest", desc: "Recover", workTime: cfg.blockRest, restTime: 0, sets: 1, isBlockRest: true, icon: "⏸" });
    });
    return out;
  }, [isHIIT, hiitIntensity, initEx]);

  const [exIdx, setExIdx] = useState(0);
  const [setNum, setSetNum] = useState(1);
  const [phase, setPhase] = useState("ready");
  const timer = useTimer();
  const startRef = useRef(Date.now());
  const ex = exercises[exIdx] || {};
  const total = exercises.length;
  const nextEx = exercises[exIdx + 1];

  useEffect(() => {
    if (ex.isStopwatch) setPhase("stopwatch");
    else if (ex.isManual) setPhase("manual");
    else if (ex.isClimb) setPhase("manual");
    else setPhase("ready");
    timer.stop();
  }, [exIdx]);

  useEffect(() => {
    if (timer.time === 0 && !timer.running && timer.mode !== "idle") {
      if (phase === "getready") { tripleBeep(); setPhase("work"); timer.startCountdown(ex.workTime || 20); }
      else if (phase === "work") { beep(); if (setNum < (ex.sets || 1)) { setPhase("rest"); timer.startCountdown(ex.restTime || 30); } else advance(); }
      else if (phase === "rest") { doubleBeep(); setSetNum(s => s + 1); setPhase("getready"); timer.startCountdown(10); }
    }
  }, [timer.time, timer.running, timer.mode]);

  const advance = () => { if (exIdx < total - 1) { setExIdx(i => i + 1); setSetNum(1); } else { setPhase("done"); timer.stop(); } };
  const startWork = () => { if (ex.isBlockRest) { setPhase("work"); timer.startCountdown(ex.workTime); } else { setPhase("getready"); timer.startCountdown(10); } };
  const skip = () => { timer.stop(); if (phase === "getready") { setPhase("work"); timer.startCountdown(ex.workTime || 20); } else if (phase === "work") { if (setNum < (ex.sets || 1)) { setPhase("rest"); timer.startCountdown(ex.restTime || 30); } else advance(); } else if (phase === "rest") { setSetNum(s => s + 1); setPhase("getready"); timer.startCountdown(10); } };

  if (phase === "done") {
    const el = Math.floor((Date.now() - startRef.current) / 1000);
    return (<div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-6"><div className="text-5xl">✅</div><h2 className="text-2xl font-bold text-stone-100" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>SESSION COMPLETE</h2><p className="text-neutral-400">{sessionName}</p><p className="text-amber-400 text-lg" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(el)}</p><button onClick={() => onComplete({ duration: el, exercises: total })} className="mt-4 px-8 py-3 rounded-xl bg-amber-400 text-black font-bold text-lg">SAVE & EXIT</button></div>);
  }

  const colors = { getready: "text-amber-400", work: "text-red-400", rest: "text-emerald-400" };
  const labels = { getready: "GET READY", work: ex.isBlockRest ? "BLOCK REST" : "WORK", rest: "REST" };

  return (
    <div className="flex flex-col items-center gap-4 pb-6 pt-2 px-4">
      <ProgressBar current={exIdx + 1} total={total} />
      <p className="text-xs tracking-widest text-neutral-600">{exIdx + 1} / {total}</p>

      {phase === "getready" ? (
        <div className="flex flex-col items-center gap-3 py-4">
          <ExerciseIcon icon={ex.icon} />
          <p className="text-lg tracking-widest font-bold text-amber-400" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>GET READY</p>
          <h3 className="text-xl font-bold text-stone-100 text-center" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{ex.name}</h3>
          <p className="text-neutral-500 text-sm text-center">{ex.desc}</p>
          {ex.sets > 1 && <p className="text-xs text-neutral-600">Set {setNum} of {ex.sets}</p>}
          <p className="text-6xl font-bold tabular-nums text-amber-400 mt-2" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(timer.time)}</p>
          <button onClick={skip} className="mt-2 text-sm text-amber-400 underline underline-offset-2">Skip →</button>
        </div>
      ) : (
        <>
          <ExerciseIcon icon={ex.icon} />
          <h3 className="text-xl font-bold text-stone-100 text-center" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{ex.name}</h3>
          <p className="text-neutral-500 text-sm text-center px-4">{ex.desc}</p>
          {ex.sets > 1 && !["stopwatch", "manual"].includes(phase) && <p className="text-xs text-neutral-600">Set {setNum} of {ex.sets}</p>}
        </>
      )}

      {phase === "manual" && (
        <div className="flex flex-col items-center gap-4 mt-4">
          {ex.isClimb && ex.restTime > 0 && <p className="text-neutral-500 text-sm">{ex.restTime}s rest after each</p>}
          <button onClick={advance} className="px-8 py-3 rounded-xl bg-amber-400 text-black font-bold text-lg">DONE ✓</button>
        </div>
      )}

      {phase === "stopwatch" && (
        <div className="flex flex-col items-center gap-4 mt-4">
          {!timer.running && timer.mode === "idle" ? (
            <button onClick={timer.startStopwatch} className="px-10 py-4 rounded-2xl bg-amber-400 text-black font-bold text-xl">START CARDIO</button>
          ) : (
            <>
              <p className="text-xs tracking-widest text-neutral-500" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>ELAPSED</p>
              <p className="text-7xl font-bold tabular-nums text-stone-100" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(timer.time)}</p>
              <div className="flex gap-3">
                {timer.running ? <button onClick={timer.pause} className="px-6 py-3 rounded-xl bg-neutral-700 text-white font-bold">PAUSE</button> : <button onClick={timer.resume} className="px-6 py-3 rounded-xl bg-amber-400 text-black font-bold">RESUME</button>}
              </div>
              <button onClick={() => { timer.stop(); advance(); }} className="mt-2 px-8 py-3 rounded-xl bg-emerald-600 text-white font-bold">DONE — NEXT ✓</button>
            </>
          )}
        </div>
      )}

      {phase === "ready" && <button onClick={startWork} className="mt-6 px-10 py-4 rounded-2xl bg-amber-400 text-black font-bold text-xl">START</button>}

      {(phase === "work" || phase === "rest") && (
        <>
          <p className={`text-sm tracking-widest font-bold ${colors[phase]}`} style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{labels[phase]}</p>
          <p className={`text-7xl font-bold tabular-nums ${colors[phase]}`} style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(timer.time)}</p>
          <div className="flex gap-3 items-center mt-2">
            {phase === "rest" && <button onClick={() => timer.addTime(-10)} className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-400 text-sm">-10s</button>}
            {timer.running ? <button onClick={timer.pause} className="px-6 py-3 rounded-xl bg-neutral-700 text-white font-bold text-lg">PAUSE</button> : <button onClick={timer.resume} className="px-6 py-3 rounded-xl bg-amber-400 text-black font-bold text-lg">▶ PLAY</button>}
            {phase === "rest" && <button onClick={() => timer.addTime(10)} className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-400 text-sm">+10s</button>}
          </div>
          <button onClick={skip} className="mt-2 text-sm text-amber-400 underline underline-offset-2">Skip →</button>
        </>
      )}

      {nextEx && phase !== "getready" && (
        <div className="mt-4 p-3 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center gap-3 w-full max-w-xs">
          <ExerciseIcon icon={nextEx.icon} size="sm" />
          <div><p className="text-xs text-neutral-600 tracking-wider">NEXT UP</p><p className="text-sm text-stone-100 font-medium">{nextEx.name}</p></div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// TYPE B — Bouldering (FIXED: rest between each boulder + block rest)
// ============================================================
const SessionTypeB = ({ sessionData, sessionName, onComplete }) => {
  const [blocks, setBlocks] = useState(sessionData.blocks.map(b => ({ ...b })));
  const [setup, setSetup] = useState(true);
  const [blockIdx, setBlockIdx] = useState(0);
  const [boulderIdx, setBoulderIdx] = useState(0);
  const [phase, setPhase] = useState("climb");
  const [attempts, setAttempts] = useState([]);
  const [showModal, setShowModal] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [showLog, setShowLog] = useState(false);
  const timer = useTimer();
  const startRef = useRef(Date.now());
  const block = blocks[blockIdx];

  const startBoulder = (bi, bli) => {
    const b = blocks[bli !== undefined ? bli : blockIdx];
    setPhase("climb");
    if (b?.timeLimit > 0) timer.startCountdown(b.timeLimit); else timer.startStopwatch();
  };

  const startSession = () => { setSetup(false); startBoulder(0, 0); };

  const logAttempt = () => { setAttempts(a => [...a, { time: Date.now(), grade: block?.grade, type: "attempt", note: noteText, block: blockIdx, boulder: boulderIdx }]); setNoteText(""); setShowModal(null); };

  const logSend = () => { setAttempts(a => [...a, { time: Date.now(), grade: block?.grade, type: "send", note: noteText, block: blockIdx, boulder: boulderIdx }]); setNoteText(""); setShowModal(null); timer.stop(); goRest(); };

  const goRest = () => {
    if (boulderIdx < (block?.count || 1) - 1) { setPhase("restBoulder"); timer.startCountdown(block?.restPerBoulder || 240); }
    else if (blockIdx < blocks.length - 1 && block?.restAfterBlock > 0) { setPhase("restBlock"); timer.startCountdown(block?.restAfterBlock || 420); }
    else if (blockIdx >= blocks.length - 1) { setPhase("done"); timer.stop(); }
    else advanceBlock();
  };

  const advanceBlock = () => { timer.stop(); const n = blockIdx + 1; setBlockIdx(n); setBoulderIdx(0); startBoulder(0, n); };
  const advanceBoulder = () => { timer.stop(); const n = boulderIdx + 1; setBoulderIdx(n); startBoulder(n, blockIdx); };

  useEffect(() => { if (timer.time === 0 && !timer.running && timer.mode === "countdown") { beep(); if (phase === "restBoulder") advanceBoulder(); else if (phase === "restBlock") advanceBlock(); } }, [timer.time, timer.running, timer.mode]);

  if (setup) return (
    <div className="flex flex-col gap-4 p-4">
      <h2 className="text-xl font-bold text-stone-100" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>SESSION SETUP</h2>
      <p className="text-neutral-500 text-sm">{sessionData.description}</p>
      <div className="flex flex-col gap-2 mt-2">
        {blocks.map((b, i) => (
          <div key={i} className="flex items-center gap-3 p-3 bg-neutral-900 rounded-lg border border-neutral-800">
            <span className="text-stone-100 font-bold text-sm w-20">{b.label || `Block ${i + 1}`}</span>
            <input className="bg-neutral-800 text-stone-100 rounded px-3 py-1.5 w-20 text-center text-sm border border-neutral-700 focus:border-amber-400 outline-none" value={b.grade} onChange={e => { const nb = [...blocks]; nb[i] = { ...nb[i], grade: e.target.value }; setBlocks(nb); }} />
            <span className="text-neutral-600 text-xs">× {b.count}</span>
            <div className="flex-1" />
            <span className="text-neutral-600 text-xs">{b.timeLimit > 0 ? `${b.timeLimit / 60}m` : "open"}</span>
            <span className="text-neutral-700 text-xs">| {Math.round(b.restPerBoulder / 60)}m rest</span>
          </div>
        ))}
      </div>
      <button onClick={startSession} className="mt-4 px-8 py-3 rounded-xl bg-amber-400 text-black font-bold text-lg self-center">START SESSION</button>
    </div>
  );

  if (phase === "done") {
    const el = Math.floor((Date.now() - startRef.current) / 1000);
    const sends = attempts.filter(a => a.type === "send").length;
    return (<div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-6"><div className="text-5xl">🎉</div><h2 className="text-2xl font-bold text-stone-100" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>SESSION COMPLETE</h2><p className="text-neutral-400">{sessionName}</p><p className="text-amber-400 text-lg" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(el)}</p><p className="text-neutral-500 text-sm">{sends} sends / {attempts.length} attempts</p><button onClick={() => onComplete({ duration: el, sends, attempts: attempts.length, log: attempts })} className="mt-4 px-8 py-3 rounded-xl bg-amber-400 text-black font-bold text-lg">SAVE & EXIT</button></div>);
  }

  const tc = phase === "climb" && timer.mode === "countdown" && timer.time < 120 ? "text-red-400" : phase === "climb" ? "text-stone-100" : "text-amber-400";

  return (
    <div className="flex flex-col gap-4 p-4 pb-24">
      <ProgressBar current={blockIdx * (block?.count || 1) + boulderIdx + 1} total={blocks.reduce((s, b) => s + b.count, 0)} />
      <div className="flex justify-between items-center">
        <div><p className="text-xs tracking-widest text-neutral-500" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{block?.label || `BLOCK ${blockIdx + 1}`}</p><h3 className="text-2xl font-bold text-stone-100" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{block?.grade}</h3></div>
        <p className="text-sm text-neutral-500">Boulder {boulderIdx + 1} of {block?.count}</p>
      </div>

      {phase === "climb" && (
        <div className="flex flex-col items-center gap-4 mt-4">
          <p className="text-xs tracking-widest text-neutral-500" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{timer.mode === "countdown" ? "TIME REMAINING" : "CLIMBING"}</p>
          <p className={`text-7xl font-bold tabular-nums ${tc}`} style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(timer.time)}</p>
          <div className="flex gap-3 mt-4">
            <button onClick={() => setShowModal("attempt")} className="px-5 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-stone-100 font-medium">LOG ATTEMPT</button>
            <button onClick={() => setShowModal("send")} className="px-5 py-3 rounded-xl bg-emerald-600 text-white font-bold">SEND 🎉</button>
          </div>
          <button onClick={() => { timer.stop(); goRest(); }} className="mt-2 text-sm text-neutral-500 underline">Skip boulder →</button>
        </div>
      )}

      {(phase === "restBoulder" || phase === "restBlock") && (
        <div className="flex flex-col items-center gap-4 mt-4">
          <p className={`text-xs tracking-widest font-bold ${phase === "restBlock" ? "text-red-400" : "text-neutral-500"}`} style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{phase === "restBlock" ? "REST BETWEEN BLOCKS" : "REST"}</p>
          <p className="text-6xl font-bold tabular-nums text-amber-400" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(timer.time)}</p>
          <div className="flex gap-3 items-center">
            <button onClick={() => timer.addTime(-10)} className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-400 text-sm">-10s</button>
            {timer.running ? <button onClick={timer.pause} className="px-5 py-2 rounded-lg bg-neutral-700 text-white text-sm font-medium">PAUSE</button> : <button onClick={timer.resume} className="px-5 py-2 rounded-lg bg-amber-400 text-black text-sm font-medium">RESUME</button>}
            <button onClick={() => timer.addTime(10)} className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-400 text-sm">+10s</button>
          </div>
          <button onClick={phase === "restBoulder" ? advanceBoulder : advanceBlock} className="mt-2 text-sm text-amber-400 underline underline-offset-2">Skip rest →</button>
          {phase === "restBlock" && (
            <div className="w-full p-3 bg-neutral-900 rounded-lg border border-neutral-800 mt-2">
              <p className="text-xs text-neutral-500 mb-1">Block {blockIdx + 1} Summary</p>
              <p className="text-sm text-stone-100">{attempts.filter(a => a.block === blockIdx && a.type === "send").length} sends / {attempts.filter(a => a.block === blockIdx).length} attempts</p>
            </div>
          )}
          <p className="text-xs text-neutral-600 mt-1">{phase === "restBlock" ? `Next: Block ${blockIdx + 2} — ${blocks[blockIdx + 1]?.grade}` : `Next: Boulder ${boulderIdx + 2}`}</p>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-neutral-900 rounded-2xl p-6 w-full max-w-sm border border-neutral-700">
            <h4 className="text-lg font-bold text-stone-100 mb-3" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{showModal === "send" ? "🎉 SEND!" : "LOG ATTEMPT"}</h4>
            <textarea className="w-full bg-neutral-800 rounded-lg p-3 text-stone-100 text-sm border border-neutral-700 focus:border-amber-400 outline-none resize-none" rows={3} placeholder={showModal === "send" ? "Notes (optional)" : "What happened?"} value={noteText} onChange={e => setNoteText(e.target.value)} />
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setShowModal(null); setNoteText(""); }} className="flex-1 py-2 rounded-lg bg-neutral-800 text-neutral-400">Cancel</button>
              <button onClick={showModal === "send" ? logSend : logAttempt} className={`flex-1 py-2 rounded-lg font-bold ${showModal === "send" ? "bg-emerald-600 text-white" : "bg-amber-400 text-black"}`}>{showModal === "send" ? "Send Logged!" : "Log Attempt"}</button>
            </div>
          </div>
        </div>
      )}

      {attempts.length > 0 && (
        <div className="mt-4">
          <button onClick={() => setShowLog(!showLog)} className="text-sm text-neutral-500 underline underline-offset-2">{showLog ? "Hide" : "Show"} log ({attempts.length})</button>
          {showLog && <div className="mt-2 flex flex-col gap-1.5">{attempts.slice().reverse().map((a, i) => (<div key={i} className={`p-2 rounded-lg text-xs ${a.type === "send" ? "bg-emerald-900/30 border border-emerald-800" : "bg-neutral-900 border border-neutral-800"}`}><span className={a.type === "send" ? "text-emerald-400 font-bold" : "text-neutral-400 font-bold"}>{a.type === "send" ? "SEND" : "ATT"}</span><span className="text-neutral-500 ml-2">{a.grade}</span>{a.note && <span className="text-neutral-400 ml-2">— {a.note}</span>}</div>))}</div>}
        </div>
      )}
    </div>
  );
};

// ============================================================
// AUTO HANG TIMER
// ============================================================
const AutoHangTimer = ({ steps, onComplete, label }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [started, setStarted] = useState(false);
  const timer = useTimer();
  const step = steps[stepIdx];

  const start = () => { setStarted(true); setStepIdx(0); timer.startCountdown(steps[0].duration); };

  useEffect(() => {
    if (started && timer.time === 0 && !timer.running && timer.mode !== "idle") {
      if (step?.type === "on") beep(1100, 120); else beep(660, 100);
      const next = stepIdx + 1;
      if (next < steps.length) { setStepIdx(next); timer.startCountdown(steps[next].duration); }
      else { tripleBeep(); onComplete(); setStarted(false); }
    }
  }, [timer.time, timer.running, timer.mode, started]);

  if (!started) return <div className="flex flex-col items-center gap-3 mt-2"><button onClick={start} className="px-8 py-3 rounded-xl bg-amber-400 text-black font-bold text-lg">▶ START {label || "HANG"}</button></div>;

  const isOn = step?.type === "on";
  return (
    <div className="flex flex-col items-center gap-3 mt-2">
      <p className={`text-sm tracking-widest font-bold ${isOn ? "text-red-400" : "text-emerald-400"}`} style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{step?.label || (isOn ? "ON" : "OFF")}</p>
      <p className={`text-6xl font-bold tabular-nums ${isOn ? "text-red-400" : "text-emerald-400"}`} style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(timer.time)}</p>
      <p className="text-xs text-neutral-600">Step {stepIdx + 1} / {steps.length}</p>
      <div className="flex gap-1 mt-1 w-full max-w-xs">{steps.map((s, i) => <div key={i} className={`h-2 flex-1 rounded-full ${i < stepIdx ? "bg-amber-400" : i === stepIdx ? (s.type === "on" ? "bg-red-400" : "bg-emerald-400") : "bg-neutral-800"}`} />)}</div>
    </div>
  );
};

// ============================================================
// TYPE C — Strength (FIXED: supersets + hangboard)
// ============================================================
const SessionTypeC = ({ sessionData, sessionName, onComplete }) => {
  if (sessionData.isSACC) return <SACCSession stints={sessionData.stints} sessionName={sessionName} onComplete={onComplete} />;
  if (sessionData.isSupersetSession) return <SupersetSession sessionData={sessionData} sessionName={sessionName} onComplete={onComplete} />;

  const exercises = sessionData.exercises || [];
  const [exIdx, setExIdx] = useState(0);
  const [setNum, setSetNum] = useState(1);
  const [phase, setPhase] = useState("input");
  const [loggedSets, setLoggedSets] = useState([]);
  const [load, setLoad] = useState("");
  const [reps, setReps] = useState("");
  const timer = useTimer();
  const densityTimer = useTimer();
  const startRef = useRef(Date.now());
  const ex = exercises[exIdx] || {};
  const total = exercises.length;
  const currentTarget = ex.pyramid ? ex.pyramid[setNum - 1] : null;

  useEffect(() => { const k = `${ex.name}_s${setNum}`; const s = LS.get(`load_${k}`, ""); if (s) setLoad(s); else if (currentTarget) setLoad(currentTarget.load); else setLoad(ex.defaultLoad || ""); setReps(""); }, [exIdx, setNum]);

  const logSet = () => { LS.set(`load_${ex.name}_s${setNum}`, load); setLoggedSets(s => [...s, { exercise: ex.name, set: setNum, load, reps }]); if (ex.isAutoHang) setPhase("autoHang"); else startRest(); };
  const startRest = () => { if (ex.restTime > 0 && (setNum < (ex.sets || 1) || exIdx < total - 1)) { setPhase("rest"); timer.startCountdown(ex.restTime); } else advanceSet(); };
  const advanceSet = () => { if (setNum < (ex.sets || 1)) { setSetNum(s => s + 1); setPhase("input"); } else if (exIdx < total - 1) { setExIdx(i => i + 1); setSetNum(1); setPhase("input"); } else setPhase("done"); };

  useEffect(() => { if (phase === "rest" && timer.time === 0 && !timer.running && timer.mode !== "idle") { doubleBeep(); advanceSet(); } }, [timer.time, timer.running, timer.mode]);

  if (phase === "done") {
    const el = Math.floor((Date.now() - startRef.current) / 1000);
    return (<div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-6"><div className="text-5xl">💪</div><h2 className="text-2xl font-bold text-stone-100" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>SESSION COMPLETE</h2><p className="text-neutral-400">{sessionName}</p><p className="text-amber-400 text-lg" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(el)}</p><button onClick={() => onComplete({ duration: el, sets: loggedSets })} className="mt-4 px-8 py-3 rounded-xl bg-amber-400 text-black font-bold text-lg">SAVE & EXIT</button></div>);
  }

  return (
    <div className="flex flex-col gap-4 p-4 pb-24">
      <ProgressBar current={exIdx + 1} total={total} />
      <div>
        <p className="text-xs tracking-widest text-neutral-500" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>EXERCISE {exIdx + 1} / {total}</p>
        <h3 className="text-xl font-bold text-stone-100 mt-1" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{ex.name}</h3>
        {ex.desc && <p className="text-neutral-500 text-sm mt-1">{ex.desc}</p>}
        {ex.edge && <p className="text-xs text-neutral-600 mt-1">Edge: {ex.edge}</p>}
        {ex.sideLabel && <p className="text-xs text-amber-400 font-bold mt-1">{ex.sideLabel} HAND</p>}
      </div>

      {phase === "input" && (
        <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800">
          <div className="flex justify-between items-center mb-3">
            <p className="text-sm font-bold text-stone-100">Set {setNum} of {ex.sets || 1}</p>
            <p className="text-xs text-neutral-500">{currentTarget ? `Target: ${currentTarget.reps} @ ${currentTarget.load}` : ex.targetReps ? `Target: ${ex.targetReps}` : ""}</p>
          </div>
          <div className="flex gap-3 mb-3">
            <div className="flex-1">
              <label className="text-xs text-neutral-600 block mb-1">Load</label>
              <input className="w-full bg-neutral-800 rounded-lg px-3 py-2 text-stone-100 text-sm border border-neutral-700 focus:border-amber-400 outline-none" value={load} onChange={e => setLoad(e.target.value)} placeholder="e.g. +10kg" />
            </div>
            {!ex.isAutoHang && <div className="flex-1"><label className="text-xs text-neutral-600 block mb-1">Reps / Time</label><input className="w-full bg-neutral-800 rounded-lg px-3 py-2 text-stone-100 text-sm border border-neutral-700 focus:border-amber-400 outline-none" value={reps} onChange={e => setReps(e.target.value)} placeholder="e.g. 8" /></div>}
          </div>
          {ex.isDensity && <div className="mb-3"><button onClick={() => { densityTimer.mode === "idle" ? densityTimer.startStopwatch() : densityTimer.stop(); }} className="w-full py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-amber-400 text-sm font-medium">{densityTimer.running ? `⏱ ${fmtTime(densityTimer.time)} — Tap to stop` : densityTimer.time > 0 ? `Held: ${fmtTime(densityTimer.time)}` : "▶ Start Hang Stopwatch"}</button></div>}
          <button onClick={logSet} className="w-full py-3 rounded-xl bg-amber-400 text-black font-bold text-lg">{ex.isAutoHang ? "LOG & START HANG" : "LOG SET"}</button>
        </div>
      )}

      {phase === "autoHang" && ex.hangSteps && <AutoHangTimer steps={ex.hangSteps} onComplete={startRest} label={ex.is5x5 ? `5×5 ${ex.sideLabel}` : "SEQUENCE"} />}

      {phase === "rest" && (
        <div className="flex flex-col items-center gap-4 py-4">
          <p className="text-xs tracking-widest text-neutral-500" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>REST</p>
          <p className="text-6xl font-bold text-amber-400 tabular-nums" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(timer.time)}</p>
          <div className="flex gap-3 items-center">
            <button onClick={() => timer.addTime(-10)} className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-400 text-sm">-10s</button>
            {timer.running ? <button onClick={timer.pause} className="px-5 py-2 rounded-lg bg-neutral-700 text-white text-sm font-medium">PAUSE</button> : <button onClick={timer.resume} className="px-5 py-2 rounded-lg bg-amber-400 text-black text-sm font-medium">RESUME</button>}
            <button onClick={() => timer.addTime(10)} className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-400 text-sm">+10s</button>
          </div>
          <button onClick={advanceSet} className="mt-2 text-sm text-amber-400 underline underline-offset-2">Skip rest →</button>
          <p className="text-xs text-neutral-600 mt-1">{setNum < (ex.sets || 1) ? `Next: Set ${setNum + 1}` : exIdx < total - 1 ? `Next: ${exercises[exIdx + 1]?.name}` : "Last!"}</p>
        </div>
      )}
    </div>
  );
};

// ============================================================
// SUPERSET SESSION (FIXED: both on one screen)
// ============================================================
const SupersetSession = ({ sessionData, sessionName, onComplete }) => {
  const pairs = sessionData.supersets;
  const [pairIdx, setPairIdx] = useState(0);
  const [setNum, setSetNum] = useState(1);
  const [phase, setPhase] = useState("input");
  const [loadA, setLoadA] = useState(""); const [repsA, setRepsA] = useState("");
  const [loadB, setLoadB] = useState(""); const [repsB, setRepsB] = useState("");
  const [loggedSets, setLoggedSets] = useState([]);
  const timer = useTimer();
  const startRef = useRef(Date.now());
  const pair = pairs[pairIdx];

  useEffect(() => { if (!pair) return; setLoadA(LS.get(`load_${pair.a.name}_s${setNum}`, pair.a.defaultLoad || "")); setLoadB(LS.get(`load_${pair.b.name}_s${setNum}`, pair.b.defaultLoad || "")); setRepsA(""); setRepsB(""); }, [pairIdx, setNum]);

  const logSuperset = () => {
    LS.set(`load_${pair.a.name}_s${setNum}`, loadA); LS.set(`load_${pair.b.name}_s${setNum}`, loadB);
    setLoggedSets(s => [...s, { exercise: `${pair.a.name} + ${pair.b.name}`, set: setNum, loadA, repsA, loadB, repsB }]);
    setPhase("rest"); timer.startCountdown(pair.restTime || 150);
  };

  const advance = () => { if (setNum < (pair?.sets || 3)) { setSetNum(s => s + 1); setPhase("input"); } else if (pairIdx < pairs.length - 1) { setPairIdx(i => i + 1); setSetNum(1); setPhase("input"); } else setPhase("done"); };

  useEffect(() => { if (phase === "rest" && timer.time === 0 && !timer.running && timer.mode !== "idle") { doubleBeep(); advance(); } }, [timer.time, timer.running, timer.mode]);

  if (phase === "done") {
    const el = Math.floor((Date.now() - startRef.current) / 1000);
    return (<div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-6"><div className="text-5xl">💪</div><h2 className="text-2xl font-bold text-stone-100" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>SESSION COMPLETE</h2><p className="text-neutral-400">{sessionName}</p><p className="text-amber-400 text-lg" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(el)}</p><button onClick={() => onComplete({ duration: el, sets: loggedSets })} className="mt-4 px-8 py-3 rounded-xl bg-amber-400 text-black font-bold text-lg">SAVE & EXIT</button></div>);
  }

  return (
    <div className="flex flex-col gap-4 p-4 pb-24">
      <ProgressBar current={pairIdx + 1} total={pairs.length} />
      <div>
        <p className="text-xs tracking-widest text-neutral-500" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>SUPERSET {pairIdx + 1} / {pairs.length}</p>
        <p className="text-xs text-amber-400 mt-1">{pair?.a.name} → immediately → {pair?.b.name} → rest</p>
      </div>

      {phase === "input" && pair && (
        <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800">
          <p className="text-sm font-bold text-stone-100 mb-3">Set {setNum} of {pair.sets || 3}</p>
          <div className="mb-3 pb-3 border-b border-neutral-800">
            <div className="flex justify-between items-center mb-2"><p className="text-sm font-bold text-stone-100">{pair.a.name}</p><p className="text-xs text-neutral-500">Target: {pair.a.targetReps}</p></div>
            <div className="flex gap-3">
              <div className="flex-1"><label className="text-xs text-neutral-600 block mb-1">Load</label><input className="w-full bg-neutral-800 rounded-lg px-3 py-2 text-stone-100 text-sm border border-neutral-700 focus:border-amber-400 outline-none" value={loadA} onChange={e => setLoadA(e.target.value)} /></div>
              <div className="flex-1"><label className="text-xs text-neutral-600 block mb-1">Reps</label><input className="w-full bg-neutral-800 rounded-lg px-3 py-2 text-stone-100 text-sm border border-neutral-700 focus:border-amber-400 outline-none" value={repsA} onChange={e => setRepsA(e.target.value)} placeholder="e.g. 12" /></div>
            </div>
          </div>
          <div className="flex justify-center my-1"><span className="text-amber-400 text-sm">↓ immediately into ↓</span></div>
          <div className="mt-3 mb-4">
            <div className="flex justify-between items-center mb-2"><p className="text-sm font-bold text-stone-100">{pair.b.name}</p><p className="text-xs text-neutral-500">Target: {pair.b.targetReps}</p></div>
            <div className="flex gap-3">
              <div className="flex-1"><label className="text-xs text-neutral-600 block mb-1">Load</label><input className="w-full bg-neutral-800 rounded-lg px-3 py-2 text-stone-100 text-sm border border-neutral-700 focus:border-amber-400 outline-none" value={loadB} onChange={e => setLoadB(e.target.value)} /></div>
              <div className="flex-1"><label className="text-xs text-neutral-600 block mb-1">Reps</label><input className="w-full bg-neutral-800 rounded-lg px-3 py-2 text-stone-100 text-sm border border-neutral-700 focus:border-amber-400 outline-none" value={repsB} onChange={e => setRepsB(e.target.value)} placeholder="e.g. 15" /></div>
            </div>
          </div>
          <button onClick={logSuperset} className="w-full py-3 rounded-xl bg-amber-400 text-black font-bold text-lg">LOG SUPERSET</button>
        </div>
      )}

      {phase === "rest" && (
        <div className="flex flex-col items-center gap-4 py-4">
          <p className="text-xs tracking-widest text-neutral-500" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>REST</p>
          <p className="text-6xl font-bold text-amber-400 tabular-nums" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(timer.time)}</p>
          <div className="flex gap-3 items-center">
            <button onClick={() => timer.addTime(-10)} className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-400 text-sm">-10s</button>
            {timer.running ? <button onClick={timer.pause} className="px-5 py-2 rounded-lg bg-neutral-700 text-white text-sm font-medium">PAUSE</button> : <button onClick={timer.resume} className="px-5 py-2 rounded-lg bg-amber-400 text-black text-sm font-medium">RESUME</button>}
            <button onClick={() => timer.addTime(10)} className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-400 text-sm">+10s</button>
          </div>
          <button onClick={advance} className="mt-2 text-sm text-amber-400 underline underline-offset-2">Skip rest →</button>
        </div>
      )}
    </div>
  );
};

// ============================================================
// SACC
// ============================================================
const SACCSession = ({ stints, sessionName, onComplete }) => {
  const [stintIdx, setStintIdx] = useState(0);
  const [phase, setPhase] = useState("ready");
  const timer = useTimer();
  const startRef = useRef(Date.now());
  const stint = stints[stintIdx];

  useEffect(() => { if (timer.time === 0 && !timer.running && timer.mode !== "idle") { beep(); if (phase === "climb") { if (stint.rest > 0) { setPhase("rest"); timer.startCountdown(stint.rest); } else if (stintIdx < stints.length - 1) { setStintIdx(i => i + 1); setPhase("ready"); } else setPhase("done"); } else if (phase === "rest") { if (stintIdx < stints.length - 1) { setStintIdx(i => i + 1); setPhase("ready"); } else setPhase("done"); } } }, [timer.time, timer.running, timer.mode]);

  if (phase === "done") { const el = Math.floor((Date.now() - startRef.current) / 1000); return (<div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-6"><div className="text-5xl">🔥</div><h2 className="text-2xl font-bold text-stone-100" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>SACC COMPLETE</h2><p className="text-amber-400 text-lg" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(el)}</p><button onClick={() => onComplete({ duration: el, stints: stints.length })} className="mt-4 px-8 py-3 rounded-xl bg-amber-400 text-black font-bold text-lg">SAVE & EXIT</button></div>); }

  return (
    <div className="flex flex-col items-center gap-4 p-4 pt-6">
      <ProgressBar current={stintIdx + 1} total={stints.length} />
      <p className="text-xs tracking-widest text-neutral-500" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>STINT {stintIdx + 1} / {stints.length}</p>
      {phase === "ready" && <button onClick={() => { setPhase("climb"); timer.startCountdown(stint.climb); }} className="mt-4 px-10 py-4 rounded-2xl bg-amber-400 text-black font-bold text-xl">START STINT</button>}
      {(phase === "climb" || phase === "rest") && <>
        <p className={`text-sm tracking-widest font-bold ${phase === "climb" ? "text-red-400" : "text-emerald-400"}`} style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{phase === "climb" ? "CLIMBING" : "REST"}</p>
        <p className={`text-7xl font-bold tabular-nums ${phase === "climb" ? "text-stone-100" : "text-amber-400"}`} style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(timer.time)}</p>
        <div className="flex gap-3 items-center mt-2">{timer.running ? <button onClick={timer.pause} className="px-6 py-3 rounded-xl bg-neutral-700 text-white font-bold">PAUSE</button> : <button onClick={timer.resume} className="px-6 py-3 rounded-xl bg-amber-400 text-black font-bold">▶ PLAY</button>}</div>
      </>}
    </div>
  );
};

// ============================================================
// WARMUP / WARMDOWN
// ============================================================
const WarmupSession = ({ type, onClose, isBouldering }) => {
  const [sub, setSub] = useState("floor");
  const [floorDone, setFloorDone] = useState(false);
  if (type === "warmdown") return (<div className="min-h-screen pb-20"><div className="flex items-center gap-3 p-4 border-b border-neutral-800"><button onClick={onClose} className="text-neutral-500 text-lg">✕</button><h2 className="text-lg font-bold text-stone-100" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>WARM-DOWN</h2></div><SessionTypeA exercises={WARMDOWN_EXERCISES} sessionName="Warm-Down" onComplete={onClose} /></div>);
  return (<div className="min-h-screen pb-20"><div className="flex items-center gap-3 p-4 border-b border-neutral-800"><button onClick={onClose} className="text-neutral-500 text-lg">✕</button><h2 className="text-lg font-bold text-stone-100" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{sub === "floor" ? "WARM-UP — FLOOR" : "WARM-UP — BOULDERING"}</h2></div>{sub === "floor" && !floorDone && <SessionTypeA exercises={WARMUP_FLOOR} sessionName="Warm-Up Floor" onComplete={() => { if (isBouldering) { setFloorDone(true); setSub("bouldering"); } else onClose(); }} />}{sub === "bouldering" && <SessionTypeA exercises={WARMUP_BOULDERING} sessionName="Warm-Up Bouldering" onComplete={onClose} />}</div>);
};

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [view, setView] = useState("home");
  const [selectedPhase, setSelectedPhase] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [history, setHistory] = useState(() => LS.get("history", []));
  const [showWarmup, setShowWarmup] = useState(null);
  const [hiitIntensity, setHiitIntensity] = useState(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const saveHistory = (e) => { const u = [e, ...history]; setHistory(u); LS.set("history", u); };
  const goHome = () => { if (view === "session") setShowExitConfirm(true); else { setView("home"); setSelectedPhase(null); setSelectedSession(null); } };
  const confirmExit = () => { setShowExitConfirm(false); saveHistory({ date: new Date().toISOString(), phase: selectedPhase?.name, sessionName: selectedSession?.name, incomplete: true }); setView("home"); setSelectedPhase(null); setSelectedSession(null); };
  const onSessionComplete = (data) => { saveHistory({ date: new Date().toISOString(), phase: selectedPhase?.name, day: selectedDay, sessionName: selectedSession?.name, type: selectedSession?.type, ...data }); setView("phase"); setSelectedSession(null); };

  useEffect(() => { const l = document.createElement("link"); l.href = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700&family=DM+Mono:wght@400;500&display=swap"; l.rel = "stylesheet"; document.head.appendChild(l); }, []);

  if (showWarmup) return (<div className="min-h-screen text-stone-100" style={{ backgroundColor: "#0f0f0f", fontFamily: "'Barlow Condensed', sans-serif" }}><WarmupSession type={showWarmup} onClose={() => setShowWarmup(null)} isBouldering={selectedSession?.type === "B"} /></div>);

  return (
    <div className="min-h-screen text-stone-100" style={{ backgroundColor: "#0f0f0f" }}>
      <div className="max-w-lg mx-auto pb-24">
        {showExitConfirm && (<div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"><div className="bg-neutral-900 rounded-2xl p-6 w-full max-w-sm border border-neutral-700"><h4 className="text-lg font-bold text-stone-100 mb-2" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>END SESSION?</h4><p className="text-neutral-400 text-sm mb-4">Progress saved as incomplete.</p><div className="flex gap-3"><button onClick={() => setShowExitConfirm(false)} className="flex-1 py-2 rounded-lg bg-neutral-800 text-neutral-400">Continue</button><button onClick={confirmExit} className="flex-1 py-2 rounded-lg bg-red-600 text-white font-bold">End Session</button></div></div></div>)}

        {view === "home" && (
          <div className="p-5">
            <div className="mb-8 mt-4">
              <h1 className="text-3xl font-bold tracking-tight" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f5f0eb" }}>GRESHAM</h1>
              <p className="text-xs tracking-widest text-neutral-500 mt-1" style={{ fontFamily: "'DM Mono', monospace" }}>16-WEEK BOULDERING PLAN</p>
              <div className="w-12 h-0.5 bg-amber-400 mt-3" />
            </div>
            <div className="flex flex-col gap-3">
              {PHASES.map(p => (
                <button key={p.id} onClick={() => { setSelectedPhase(p); setView("phase"); }} className="w-full text-left p-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-amber-400/50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div><p className="text-xs tracking-widest text-amber-400" style={{ fontFamily: "'DM Mono', monospace" }}>PHASE {p.id}</p><h3 className="text-xl font-bold mt-1" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f5f0eb" }}>{p.name}</h3><p className="text-sm text-neutral-500 mt-1">{p.desc}</p></div>
                    <span className="text-xs text-neutral-600 mt-1" style={{ fontFamily: "'DM Mono', monospace" }}>{p.weeks}W</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {view === "phase" && selectedPhase && (
          <div className="p-5">
            <button onClick={() => { setView("home"); setSelectedPhase(null); }} className="text-sm text-neutral-500 mb-4">← Back</button>
            <div className="mb-6"><p className="text-xs tracking-widest text-amber-400" style={{ fontFamily: "'DM Mono', monospace" }}>PHASE {selectedPhase.id}</p><h2 className="text-2xl font-bold mt-1" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f5f0eb" }}>{selectedPhase.name}</h2><p className="text-sm text-neutral-500 mt-1">{selectedPhase.weeks} weeks — {selectedPhase.desc}</p></div>
            <div className="flex flex-col gap-3">
              {(PHASE_DAYS[selectedPhase.id] || []).map((day, i) => (
                <div key={i} className="rounded-xl bg-neutral-900 border border-neutral-800 overflow-hidden">
                  <div className="px-4 py-2 border-b border-neutral-800 flex justify-between items-center"><span className="text-sm font-bold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f5f0eb" }}>Day {i + 1} ({DAY_LABELS[i]})</span><span className="text-xs text-neutral-600">{day.label}</span></div>
                  <div className="p-2 flex flex-col gap-1.5">
                    {day.sessions.map((s, j) => (
                      <button key={j} onClick={() => { if (s.name.includes("HIIT")) { setSelectedSession(s); setSelectedDay(i + 1); setHiitIntensity(null); setView("hiitSetup"); } else { setSelectedSession(s); setSelectedDay(i + 1); setView("session"); } }} className="w-full text-left px-3 py-2.5 rounded-lg bg-neutral-800/50 hover:bg-neutral-800 transition-colors flex justify-between items-center">
                        <div className="flex items-center gap-2"><span className={`text-xs font-bold px-1.5 py-0.5 rounded ${s.type === "A" ? "bg-blue-900/50 text-blue-400" : s.type === "B" ? "bg-emerald-900/50 text-emerald-400" : "bg-purple-900/50 text-purple-400"}`}>{s.type}</span><span className="text-sm text-stone-100">{s.name}</span></div>
                        {s.optional && <span className="text-xs text-neutral-600 italic">Optional</span>}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "hiitSetup" && (
          <div className="p-5">
            <button onClick={() => setView("phase")} className="text-sm text-neutral-500 mb-4">← Back</button>
            <h2 className="text-xl font-bold mb-2" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f5f0eb" }}>HIIT TABATA — SELECT INTENSITY</h2>
            <div className="flex flex-col gap-3 mt-4">
              {Object.entries(HIIT_INTENSITIES).map(([name, cfg]) => (
                <button key={name} onClick={() => { setHiitIntensity(name); setView("session"); }} className="w-full text-left p-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-amber-400/50 transition-colors">
                  <h3 className="text-lg font-bold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f5f0eb" }}>{name}</h3>
                  <p className="text-sm text-neutral-500 mt-1">{cfg.rounds} rounds/block — {cfg.blockRest / 60}m block rest</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {view === "session" && selectedSession && (
          <div>
            <div className="sticky top-0 z-40 bg-neutral-900/95 backdrop-blur border-b border-neutral-800 px-4 py-2 flex justify-between items-center">
              <button onClick={() => setShowWarmup("warmup")} className="text-xs text-amber-400 font-medium tracking-wider py-1 px-3 rounded-full border border-amber-400/30">WARM-UP</button>
              <p className="text-xs text-neutral-500 truncate mx-2 flex-1 text-center" style={{ fontFamily: "'DM Mono', monospace" }}>{selectedSession.name}</p>
              <button onClick={() => setShowWarmup("warmdown")} className="text-xs text-neutral-500 font-medium tracking-wider py-1 px-3 rounded-full border border-neutral-700">WARM-DOWN</button>
            </div>
            {selectedSession.type === "A" && <SessionTypeA exercises={selectedSession.name.includes("HIIT") ? HIIT_EXERCISES : FLEXIBILITY_EXERCISES} sessionName={selectedSession.name} onComplete={onSessionComplete} isHIIT={selectedSession.name.includes("HIIT")} hiitIntensity={hiitIntensity} />}
            {selectedSession.type === "B" && <SessionTypeB sessionData={BOULDERING_SESSIONS[selectedSession.name] || BOULDERING_SESSIONS["Skills - Freestyle Session"]} sessionName={selectedSession.name} onComplete={onSessionComplete} />}
            {selectedSession.type === "C" && <SessionTypeC sessionData={STRENGTH_SESSIONS[selectedSession.name] || STRENGTH_SESSIONS["Conditioning - Supportive - Base Strength Fixed Isometric"]} sessionName={selectedSession.name} onComplete={onSessionComplete} />}
          </div>
        )}

        {view === "history" && (
          <div className="p-5">
            <div className="mb-6 mt-4"><h2 className="text-2xl font-bold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f5f0eb" }}>HISTORY</h2><div className="w-12 h-0.5 bg-amber-400 mt-3" /></div>
            {history.length === 0 ? <p className="text-neutral-600 text-sm mt-8 text-center">No sessions logged yet. Get after it.</p> : (
              <div className="flex flex-col gap-2">
                {history.map((h, i) => (
                  <div key={i} className={`p-3 rounded-xl border ${h.incomplete ? "bg-neutral-900/50 border-neutral-800/50" : "bg-neutral-900 border-neutral-800"}`}>
                    <div className="flex justify-between items-start">
                      <div><p className="text-sm font-bold text-stone-100">{h.sessionName}</p><p className="text-xs text-neutral-500 mt-0.5">{h.phase}{h.day ? ` — Day ${h.day}` : ""}</p></div>
                      <div className="text-right"><p className="text-xs text-neutral-500">{new Date(h.date).toLocaleDateString()}</p>{h.duration && <p className="text-xs text-amber-400" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtTime(h.duration)}</p>}</div>
                    </div>
                    {h.incomplete && <p className="text-xs text-red-400 mt-1">[incomplete]</p>}
                    {h.sends !== undefined && <p className="text-xs text-emerald-400 mt-1">{h.sends} sends / {h.attempts} attempts</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <BottomNav view={view} setView={setView} onHome={goHome} />
    </div>
  );
}
