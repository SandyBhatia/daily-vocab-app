import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Volume2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  Calendar,
  CheckCircle2,
  Bookmark,
  GraduationCap,
  Mic,
  BookOpen,
  Sparkles,
  Download,
  RotateCcw,
  Send
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, addDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const STORAGE_KEYS = {
  BOOKMARKS: 'db_field_kit_bookmarks_v1',
  SRS: 'db_srs_progress_v1'
};

const DAY_MS = 24 * 60 * 60 * 1000;

const STARTER_DECK = [
  {
    type: 'word',
    term: 'Trenchant',
    pronunciation: 'TREN-chunt',
    meaning: 'Vigorous, incisive, and sharply perceptive in analysis or expression.',
    origin: 'From Old French trenchant ("cutting, sharp"), participle of trenchier ("to cut or slice").',
    registerNote: 'High-impact in executive readouts, board memos, and policy debates; slightly heavy for casual small talk.',
    nuanceContrast: 'Unlike "incisive" (which emphasizes surgical sharpness), "trenchant" carries forceful energy and conviction.',
    professionalExample: 'Rather than softening the bad news, the managing partner offered a trenchant critique of why our Q3 pricing model failed.',
    personalExample: 'Her trenchant observations about local politics always cut straight through the noise at dinner.',
    isStarter: true
  },
  {
    type: 'word',
    term: 'Prevaricate',
    pronunciation: 'pri-VAIR-uh-kayt',
    meaning: 'To speak or act in an evasive, equivocating way to avoid committing to the direct truth.',
    origin: 'From Latin praevaricari ("to walk crookedly, deviate"), originally a legal term for a lawyer colluding with the opponent.',
    registerNote: 'Sharp and formal—ideal when calling out spin or vagueness in leadership or public commentary.',
    nuanceContrast: 'Unlike "lie" (outright falsehood), "prevaricate" means dodging or bending around a straight answer.',
    professionalExample: 'When the audit committee pressed for a firm timeline on the cloud migration, the vendor refused to prevaricate and admitted a six-week delay.',
    personalExample: 'Stop prevaricating about whether you booked the flights—just tell me if we are going to Banff or not.',
    isStarter: true
  },
  {
    type: 'word',
    term: 'Bellwether',
    pronunciation: 'BEL-weth-er',
    meaning: 'A leading indicator or predictor of broader economic, political, or industry trends.',
    origin: 'From Middle English belle ("bell") + wether ("castrated ram"), the lead ram wearing a bell so the flock could follow in fog.',
    registerNote: 'Natural in market strategy, executive briefings, and everyday conversation when pointing to an early signal.',
    nuanceContrast: 'Unlike "barometer" (which measures current pressure), a "bellwether" signals what is likely to come next.',
    professionalExample: 'Enterprise software renewals in the financial sector often serve as a bellwether for broader corporate capital spending.',
    personalExample: 'How packed the patio is on a Thursday night in Uptown is a pretty reliable bellwether for how busy the weekend will be.',
    isStarter: true
  },
  {
    type: 'word',
    term: 'Insouciance',
    pronunciation: 'in-SOO-see-uns',
    meaning: 'Casual lack of concern; effortless, unbothered composure under pressure.',
    origin: 'From French insouciance ("carelessness, unconcern"), from in- ("not") + soucier ("to trouble or care for").',
    registerNote: 'Refined and expressive—works well for describing poise or nonchalance in character sketches and leadership profiles.',
    nuanceContrast: 'Unlike "apathy" (indifference from lack of feeling), "insouciance" implies light, breezy poise.',
    professionalExample: 'Even when the live demo stalled in front of three hundred clients, she fielded questions with remarkable insouciance.',
    personalExample: 'He strolled into the gate two minutes before boarding closed with complete insouciance.',
    isStarter: true
  },
  {
    type: 'word',
    term: 'Magnanimous',
    pronunciation: 'mag-NAN-uh-mus',
    meaning: 'Generous, noble, and forgiving, particularly toward a rival or someone in a weaker position.',
    origin: 'From Latin magnanimus ("great-souled"), combining magnus ("great") and animus ("spirit, soul").',
    registerNote: 'Elevated and statesmanlike—great when recognizing grace under competition or partnership.',
    nuanceContrast: 'Unlike "charitable" (often financial giving), "magnanimous" highlights generosity of spirit and ego.',
    professionalExample: 'In a magnanimous gesture after winning the account, our lead director praised the incumbent team’s groundwork during the transition.',
    personalExample: 'She was magnanimous in victory after beating all of us at trivia night.',
    isStarter: true
  },
  {
    type: 'slang',
    term: 'Boil the ocean',
    pronunciation: 'boil thuh OH-shun',
    meaning: 'To waste time undertaking an impossibly broad, over-engineered analysis instead of focusing on what moves the needle.',
    origin: 'Modern US consulting and military-planning idiom playing on the absurdity of trying to heat an entire ocean.',
    registerNote: 'Very common in US strategy and consulting rooms; avoid using it with clients who prefer plain speech.',
    nuanceContrast: 'Unlike "overthink" (ruminating in your head), "boil the ocean" means scoping a project or analysis way too wide.',
    professionalExample: 'We have forty-eight hours before the steering committee—let’s isolate the top three margin leaks instead of trying to boil the ocean.',
    personalExample: 'You don’t need to boil the ocean comparing every steakhouse in Dallas; just book a table in Knox-Henderson.',
    isStarter: true
  },
  {
    type: 'slang',
    term: "Fixin' to (Texas)",
    pronunciation: 'FIK-sin tuh',
    meaning: 'Getting ready or about to do something imminently.',
    origin: 'Longstanding Southern US and Texas vernacular evolving from "fixing" (preparing or arranging oneself) + "to".',
    registerNote: 'Warm and authentic in Texas/Southern casual talk or relaxed team wrap-ups; keep out of formal written proposals.',
    nuanceContrast: 'Unlike "about to" (neutral timing), "fixin’ to" signals active preparation right before moving.',
    professionalExample: 'We’re fixin’ to wrap up the Dallas workshop early so everyone can catch the evening flight out of DFW.',
    personalExample: 'I’m fixin’ to head over to Deep Ellum for live music—let me know if you want a ride.',
    isStarter: true
  },
  {
    type: 'slang',
    term: 'Double-double (Canadian)',
    pronunciation: 'DUB-ul DUB-ul',
    meaning: 'A coffee ordered with two creams and two sugars.',
    origin: 'Coined in Canadian coffee culture—most famously at Tim Hortons—as shorthand for two shots of cream and two of sugar.',
    registerNote: 'Instant local credibility across Canada; landmine: saying "double-double" in the US usually confuses baristas.',
    nuanceContrast: 'Specific to standard coffee-shop cream-and-sugar ratios rather than espresso shots.',
    professionalExample: 'Our Toronto engagement manager never starts an 8 AM client readout without a Tim Hortons double-double on his desk.',
    personalExample: 'It’s minus twelve in Calgary this morning—grab me a double-double before we walk over to the rink.',
    isStarter: true
  }
];

const withTimeout = (promise, ms, timeoutMsg) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(timeoutMsg)), ms))
  ]);

const getDeviceTimeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Chicago';
  } catch (_) {
    return 'America/Chicago';
  }
};

const getLocalDateKey = (dateInput = new Date(), timeZone = getDeviceTimeZone()) => {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(d);
  } catch (_) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
};

const normalizeTermKey = (term = '') => term.toLowerCase().trim();

const stripRegionLabel = (term = '') => term.replace(/\s*\([^)]*\)/g, '').trim();

const readJsonStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
};

const writeJsonStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {
    // Ignore storage quota errors
  }
};

const maskTermInSentence = (sentence = '', term = '') => {
  if (!sentence) return 'Complete this sentence using the target term.';
  const cleanTerm = stripRegionLabel(term);
  const candidates = [...new Set([term, cleanTerm].filter(Boolean))];
  let result = sentence;
  for (const cand of candidates) {
    const escaped = cand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`, 'gi');
    result = result.replace(regex, '________');
  }
  return result === sentence ? `${sentence} (${cleanTerm})` : result;
};

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const evaluateSentenceDraft = (draft, item) => {
  const trimmed = (draft || '').trim();
  if (!trimmed) {
    return { score: 'empty', message: 'Speak or type a sentence first to test active usage.' };
  }
  const cleanTerm = stripRegionLabel(item.term).toLowerCase();
  const rootPrefix = cleanTerm.length > 5 ? cleanTerm.slice(0, cleanTerm.length - 2) : cleanTerm;
  const lowerDraft = trimmed.toLowerCase();
  const includesTerm = lowerDraft.includes(cleanTerm) || (rootPrefix.length >= 4 && lowerDraft.includes(rootPrefix));
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

  if (!includesTerm) {
    return {
      score: 'missing_term',
      message: `Try weaving "${stripRegionLabel(item.term)}" directly into your sentence — e.g., "${item.professionalExample}"`
    };
  }
  if (wordCount < 6) {
    return {
      score: 'short',
      message: `Good start using "${stripRegionLabel(item.term)}". Expand it into a fuller context so tone and nuance come through.`
    };
  }
  return {
    score: 'strong',
    message: `Strong active usage. ${item.registerNote || 'Fits naturally when paired with clear context.'}`
  };
};

export default function App() {
  const [dailyData, setDailyData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('briefing'); // 'briefing' | 'test' | 'fieldkit'
  const [isLoading, setIsLoading] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState(null);
  const [activeTimeZone, setActiveTimeZone] = useState(getDeviceTimeZone);

  // Field Kit & Spaced Repetition State
  const [bookmarks, setBookmarks] = useState(() => readJsonStorage(STORAGE_KEYS.BOOKMARKS, []));
  const [srsMap, setSrsMap] = useState(() => readJsonStorage(STORAGE_KEYS.SRS, {}));

  // "Say It Out Loud" Active Usage State
  const [practiceDraft, setPracticeDraft] = useState('');
  const [practiceFeedback, setPracticeFeedback] = useState(null);
  const [isListening, setIsListening] = useState(false);

  // Testing Mode State
  const [testQuestions, setTestQuestions] = useState([]);
  const [testIndex, setTestIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [testScore, setTestScore] = useState(0);
  const [testCompleted, setTestCompleted] = useState(false);

  // PWA Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [installNotice, setInstallNotice] = useState(null);

  const generationLockRef = useRef(false);
  const initialAutoCheckDoneRef = useRef(false);
  const touchStartRef = useRef(null);
  const touchEndRef = useRef(null);
  const minSwipeDistance = 50;

  useEffect(() => {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsStandalone(Boolean(standalone));

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setInstallNotice('Installed on your device.');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const tz = getDeviceTimeZone();
    setActiveTimeZone(tz);

    if (firebaseConfig.projectId) {
      setDoc(
        doc(db, 'appSettings', 'userConfig'),
        { timeZone: tz, updatedAt: new Date().toISOString() },
        { merge: true }
      ).catch(() => {});
    }

    initLoad(tz);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!isLoading) {
      setElapsedSeconds(0);
      return;
    }
    const timer = setInterval(() => setElapsedSeconds(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isLoading]);

  useEffect(() => {
    setPracticeDraft('');
    setPracticeFeedback(null);
    setIsListening(false);
  }, [currentIndex, activeTab]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.BOOKMARKS, bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.SRS, srsMap);
  }, [srsMap]);

  const triggerInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const outcome = await deferredPrompt.userChoice.catch(() => null);
      if (outcome?.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return;
    }
    setInstallNotice('Tap Share (iOS) or the browser menu (Android) and select "Add to Home Screen".');
  };

  const loadHistory = async (tz = activeTimeZone) => {
    if (!firebaseConfig.projectId) {
      setDailyData(STARTER_DECK);
      return { items: STARTER_DECK, dbOk: false };
    }
    try {
      const q = query(collection(db, 'vocabHistory'), orderBy('timestamp', 'desc'), limit(260));
      const querySnapshot = await withTimeout(getDocs(q), 6000, 'Firestore timeout');

      const seen = new Set();
      const cleanedHistory = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const dateKey = data.timestamp ? getLocalDateKey(data.timestamp, tz) : 'starter';
        const dedupeKey = `${dateKey}_${normalizeTermKey(data.term)}`;
        if (!seen.has(dedupeKey)) {
          seen.add(dedupeKey);
          cleanedHistory.push(data);
        }
      });

      const finalItems = cleanedHistory.length > 0 ? cleanedHistory.slice(0, 240) : STARTER_DECK;
      setDailyData(finalItems);
      return { items: finalItems, dbOk: true };
    } catch (err) {
      console.error('History load fallback:', err);
      setDailyData(STARTER_DECK);
      return { items: STARTER_DECK, dbOk: false };
    }
  };

  const initLoad = async (tz) => {
    const { items, dbOk } = await loadHistory(tz);
    if (initialAutoCheckDoneRef.current || !dbOk) return;
    initialAutoCheckDoneRef.current = true;

    const todayKey = getLocalDateKey(new Date(), tz);
    const todaysCount = items.filter(
      item => !item.isStarter && item.timestamp && getLocalDateKey(item.timestamp, tz) === todayKey
    ).length;

    if (todaysCount < 8) {
      await generateNewBriefing(items, tz);
    }
  };

  const todayKey = getLocalDateKey(new Date(), activeTimeZone);
  const todaysSavedCards = dailyData.filter(
    item => !item.isStarter && item.timestamp && getLocalDateKey(item.timestamp, activeTimeZone) === todayKey
  );
  const hasTodaysBriefing = todaysSavedCards.length >= 8;

  const generateNewBriefing = async (existingItemsOverride = null, tzOverride = null) => {
    const tz = tzOverride || activeTimeZone;
    const baseItems = Array.isArray(existingItemsOverride) ? existingItemsOverride : dailyData;
    const currentTodayCount = baseItems.filter(
      item => !item.isStarter && item.timestamp && getLocalDateKey(item.timestamp, tz) === getLocalDateKey(new Date(), tz)
    ).length;

    if (generationLockRef.current || currentTodayCount >= 8) return;
    generationLockRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/daily-briefing?tz=${encodeURIComponent(tz)}`);
      if (res.ok) {
        await loadHistory(tz);
        setCurrentIndex(0);
        return;
      }

      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `Server error (${res.status})`);
      }

      const existingRealItems = baseItems.filter(item => !item.isStarter);
      const existingTerms = existingRealItems.slice(0, 120).map(item => item.term).join(', ');
      const prompt = `Generate a JSON array of 8 items: 5 executive English words (Barack Obama / Shashi Tharoor / Big 4 partner caliber) and 3 North American slangs (1 US corporate/social, 1 Texas labeled "(Texas)", 1 Canadian labeled "(Canadian)"). Do NOT repeat: ${existingTerms}.
Include origin (etymology/history), registerNote (tone & landmines), and nuanceContrast (comparison with a close synonym).
Schema: [{"type":"word","term":"string","pronunciation":"string","meaning":"string","origin":"string","registerNote":"string","nuanceContrast":"string","personalExample":"string","professionalExample":"string"}]`;

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey.trim()}`;
      const gRes = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.85,
            thinkingConfig: { thinkingLevel: 'low' }
          }
        })
      });

      if (!gRes.ok) {
        const errData = await gRes.json().catch(() => ({}));
        throw new Error(`Gemini API (${gRes.status}): ${errData?.error?.message || gRes.statusText}`);
      }

      const gData = await gRes.json();
      const rawText = gData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const match = rawText.match(/\[\s*\{.*\}\s*\]/s);
      const parsed = JSON.parse(match ? match[0] : rawText);
      const timestamp = new Date().toISOString();
      const stamped = parsed.slice(0, 8).map(item => ({ ...item, timestamp }));

      setDailyData([...stamped, ...existingRealItems].slice(0, 240));
      setCurrentIndex(0);
      Promise.allSettled(stamped.map(item => addDoc(collection(db, 'vocabHistory'), item)));
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to generate new briefing.');
    } finally {
      setIsLoading(false);
      generationLockRef.current = false;
    }
  };

  // Deduplicated pool across archive + starter deck for rich distractors and reviews
  const termPool = useMemo(() => {
    const map = new Map();
    [...dailyData, ...STARTER_DECK].forEach((item) => {
      const key = normalizeTermKey(item.term);
      if (key && !map.has(key)) {
        map.set(key, item);
      }
    });
    return Array.from(map.values());
  }, [dailyData]);

  const dueTermsCount = useMemo(() => {
    const now = Date.now();
    return termPool.filter((item) => {
      const entry = srsMap[normalizeTermKey(item.term)];
      return !entry || (entry.dueAt || 0) <= now;
    }).length;
  }, [termPool, srsMap]);

  const bookmarkedItems = useMemo(() => {
    const savedSet = new Set(bookmarks);
    return termPool.filter((item) => savedSet.has(normalizeTermKey(item.term)));
  }, [termPool, bookmarks]);

  const toggleBookmark = (term) => {
    const key = normalizeTermKey(term);
    if (!key) return;
    setBookmarks((prev) =>
      prev.includes(key) ? prev.filter((t) => t !== key) : [...prev, key]
    );
  };

  const recordSrsResult = (term, isCorrect) => {
    const key = normalizeTermKey(term);
    if (!key) return;
    setSrsMap((prev) => {
      const current = prev[key] || { intervalDays: 1, reps: 0, lapses: 0 };
      const nextInterval = isCorrect
        ? Math.min(30, Math.round((current.intervalDays || 1) * 2.2))
        : 1;
      return {
        ...prev,
        [key]: {
          intervalDays: nextInterval,
          reps: (current.reps || 0) + (isCorrect ? 1 : 0),
          lapses: (current.lapses || 0) + (isCorrect ? 0 : 1),
          dueAt: Date.now() + nextInterval * DAY_MS
        }
      };
    });
  };

  const startMixedTest = () => {
    const now = Date.now();
    const dueFirst = shuffleArray(
      termPool.filter((item) => {
        const entry = srsMap[normalizeTermKey(item.term)];
        return !entry || (entry.dueAt || 0) <= now;
      })
    );
    const others = shuffleArray(
      termPool.filter((item) => !dueFirst.some((d) => normalizeTermKey(d.term) === normalizeTermKey(item.term)))
    );

    const selected = [...dueFirst, ...others].slice(0, 8);
    const questions = selected.map((target, idx) => {
      const distractors = shuffleArray(
        termPool.filter((cand) => normalizeTermKey(cand.term) !== normalizeTermKey(target.term))
      ).slice(0, 3);

      const isSentenceCloze = idx % 2 === 1;
      const isTypedQuestion = idx % 3 === 2;

      if (isSentenceCloze) {
        const sourceSentence = target.professionalExample || target.personalExample || '';
        const options = shuffleArray([target.term, ...distractors.map((d) => d.term)]);
        return {
          id: `${normalizeTermKey(target.term)}_${idx}`,
          item: target,
          mode: isTypedQuestion ? 'typed' : 'mcq',
          category: 'Complete the Sentence',
          prompt: maskTermInSentence(sourceSentence, target.term),
          options,
          acceptedAnswers: [target.term.toLowerCase().trim(), stripRegionLabel(target.term).toLowerCase().trim()],
          answerDisplay: target.term
        };
      }

      const options = shuffleArray([target.meaning, ...distractors.map((d) => d.meaning)]);
      return {
        id: `${normalizeTermKey(target.term)}_${idx}`,
        item: target,
        mode: isTypedQuestion ? 'typed' : 'mcq',
        category: 'Meaning Recall',
        prompt: `What does "${target.term}" mean?`,
        options,
        acceptedAnswers: [target.meaning.toLowerCase().trim()],
        answerDisplay: target.meaning
      };
    });

    setTestQuestions(questions);
    setTestIndex(0);
    setSelectedOption(null);
    setTypedAnswer('');
    setTestSubmitted(false);
    setTestScore(0);
    setTestCompleted(false);
    setActiveTab('test');
  };

  const submitTestAnswer = (chosenValue) => {
    if (testSubmitted || !testQuestions[testIndex]) return;
    const q = testQuestions[testIndex];
    const valueToCheck = (chosenValue ?? typedAnswer).trim();
    if (!valueToCheck) return;

    let isCorrect = false;
    if (q.mode === 'mcq') {
      isCorrect = valueToCheck === q.answerDisplay;
    } else if (q.category === 'Complete the Sentence') {
      isCorrect = q.acceptedAnswers.some((ans) => valueToCheck.toLowerCase().includes(ans));
    } else {
      const keywords = q.answerDisplay
        .toLowerCase()
        .replace(/[^a-z\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 4);
      const userLower = valueToCheck.toLowerCase();
      const matched = keywords.filter((kw) => userLower.includes(kw));
      isCorrect = matched.length >= Math.min(2, Math.max(1, Math.ceil(keywords.length * 0.25)));
    }

    setSelectedOption(valueToCheck);
    setTestSubmitted(true);
    if (isCorrect) setTestScore((s) => s + 1);
    recordSrsResult(q.item.term, isCorrect);
  };

  const advanceTestQuestion = () => {
    if (testIndex + 1 >= testQuestions.length) {
      setTestCompleted(true);
      return;
    }
    setTestIndex((i) => i + 1);
    setSelectedOption(null);
    setTypedAnswer('');
    setTestSubmitted(false);
  };

  const startSpeechInput = (onTranscript) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setPracticeFeedback({
        score: 'info',
        message: 'Voice input is not supported in this browser—type your sentence below to practice.'
      });
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        onTranscript(transcript);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch (_) {
      setIsListening(false);
    }
  };

  const onTouchStart = (e) => {
    touchEndRef.current = null;
    touchStartRef.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e) => {
    touchEndRef.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (touchStartRef.current === null || touchEndRef.current === null) return;
    const distance = touchStartRef.current - touchEndRef.current;
    if (distance > minSwipeDistance && currentIndex < dailyData.length - 1) setCurrentIndex((c) => c + 1);
    if (distance < -minSwipeDistance && currentIndex > 0) setCurrentIndex((c) => c - 1);
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window && text) {
      window.speechSynthesis.cancel();
      const cleanTerm = stripRegionLabel(text);
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(cleanTerm));
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'Sample Deck';
    return new Date(isoString).toLocaleDateString('en-US', {
      timeZone: activeTimeZone,
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const currentItem = dailyData[currentIndex] || STARTER_DECK[0];
  const currentDateStr = formatDate(currentItem?.timestamp);
  const uniqueDates = [...new Set(dailyData.map((item) => formatDate(item.timestamp)))];
  const currentDayIdx = uniqueDates.indexOf(currentDateStr);
  const currentDayItems = dailyData.filter((item) => formatDate(item.timestamp) === currentDateStr);
  const indexInDay = Math.max(0, currentDayItems.indexOf(currentItem));

  const jumpToDate = (dateStr) => {
    const targetIndex = dailyData.findIndex((item) => formatDate(item.timestamp) === dateStr);
    if (targetIndex !== -1) {
      setCurrentIndex(targetIndex);
      setActiveTab('briefing');
    }
  };

  const openTermInBriefing = (term) => {
    const idx = dailyData.findIndex((item) => normalizeTermKey(item.term) === normalizeTermKey(term));
    if (idx !== -1) setCurrentIndex(idx);
    setActiveTab('briefing');
  };

  const shortTzName = activeTimeZone.split('/').pop()?.replace(/_/g, ' ') || activeTimeZone;
  const isCurrentBookmarked = bookmarks.includes(normalizeTermKey(currentItem?.term));
  const currentQuestion = testQuestions[testIndex];

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 md:py-5 md:px-6 max-w-md mx-auto">
      <div>
        {/* Top Header */}
        <header className="mb-3 flex justify-between items-center gap-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-amber-500 leading-tight">Daily Briefing</h1>
            <p className="text-gray-400 text-[11px] tracking-widest uppercase mt-0.5">
              12 AM {shortTzName} • {dueTermsCount} Due
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {!isStandalone && (
              <button
                onClick={triggerInstall}
                title="Install Daily Briefing on your mobile device"
                className="flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium bg-gray-900 text-gray-300 border border-gray-800 hover:border-amber-500/50 transition"
              >
                <Download size={14} className="text-amber-400" />
                <span>Install</span>
              </button>
            )}

            <button
              onClick={() => generateNewBriefing()}
              disabled={isLoading || hasTodaysBriefing}
              title={
                hasTodaysBriefing
                  ? `Today's briefing is ready. Next briefing triggers at 12:00 AM (${activeTimeZone}).`
                  : 'Generate today’s 8-card briefing now'
              }
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                hasTodaysBriefing
                  ? 'bg-emerald-950/50 text-emerald-400 border-emerald-800/70 cursor-not-allowed'
                  : 'bg-gray-800 text-amber-500 border-gray-700 hover:bg-gray-700 disabled:opacity-50'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Curating...</span>
                </>
              ) : hasTodaysBriefing ? (
                <>
                  <CheckCircle2 size={15} />
                  <span>Ready Today</span>
                </>
              ) : (
                <>
                  <RefreshCw size={15} />
                  <span>New Briefing</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Mode Switcher: Briefing | Mixed Test | Field Kit */}
        <nav className="mb-3 grid grid-cols-3 gap-1.5 bg-gray-900 border border-gray-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('briefing')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'briefing'
                ? 'bg-amber-500 text-gray-950'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <BookOpen size={14} />
            <span>Briefing</span>
          </button>

          <button
            onClick={startMixedTest}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'test'
                ? 'bg-amber-500 text-gray-950'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <GraduationCap size={14} />
            <span>Test ({dueTermsCount})</span>
          </button>

          <button
            onClick={() => setActiveTab('fieldkit')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'fieldkit'
                ? 'bg-amber-500 text-gray-950'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Bookmark size={14} />
            <span>Field Kit ({bookmarkedItems.length})</span>
          </button>
        </nav>

        {installNotice && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-amber-950/30 border border-amber-800/60 flex items-center justify-between gap-2 text-xs text-amber-200">
            <span>{installNotice}</span>
            <button onClick={() => setInstallNotice(null)} className="text-amber-400 font-semibold">
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <p className="text-red-400 mb-3 text-xs font-mono bg-red-900/20 p-2.5 rounded-lg border border-red-900">
            {error}
          </p>
        )}
      </div>

      {/* TAB 1: DAILY BRIEFING FLASHCARDS */}
      {activeTab === 'briefing' && (
        <>
          <div className="mb-3 bg-gray-900/90 border border-gray-800 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Calendar size={14} className="text-amber-500 shrink-0" />
              <select
                value={currentDateStr}
                onChange={(e) => jumpToDate(e.target.value)}
                aria-label="Select briefing date"
                className="bg-transparent text-gray-200 text-xs font-medium focus:outline-none cursor-pointer truncate w-full"
              >
                {uniqueDates.map((dateStr, idx) => {
                  const count = dailyData.filter((i) => formatDate(i.timestamp) === dateStr).length;
                  const label = idx === 0 ? `${dateStr} (Latest • ${count})` : `${dateStr} (${count} cards)`;
                  return (
                    <option key={dateStr} value={dateStr} className="bg-gray-900 text-gray-200">
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>

            {uniqueDates.length > 1 && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => jumpToDate(uniqueDates[currentDayIdx + 1])}
                  disabled={currentDayIdx >= uniqueDates.length - 1}
                  className="px-2 py-1 text-[11px] rounded bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Prev Day
                </button>
                <button
                  onClick={() => jumpToDate(uniqueDates[currentDayIdx - 1])}
                  disabled={currentDayIdx <= 0}
                  className="px-2 py-1 text-[11px] rounded bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Next Day
                </button>
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-gray-900 border border-gray-800 rounded-2xl min-h-[420px]">
              <Loader2 size={44} className="text-amber-500 animate-spin mb-4" />
              <p className="text-gray-400 animate-pulse text-sm">
                Curating today&apos;s executive briefing ({elapsedSeconds}s)...
              </p>
            </div>
          ) : (
            <>
              <div className="flex justify-center gap-1.5 mb-3">
                {[...Array(Math.min(8, currentDayItems.length))].map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === (indexInDay % 8) ? 'w-6 bg-amber-500' : 'w-2 bg-gray-700'
                    }`}
                  />
                ))}
              </div>

              <div
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                className="flex-1 flex flex-col bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-2xl relative min-h-[420px]"
              >
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        currentItem?.type === 'word'
                          ? 'bg-amber-900/40 text-amber-500 border border-amber-800'
                          : 'bg-blue-900/40 text-blue-400 border border-blue-800'
                      }`}
                    >
                      {currentItem?.type?.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-500 font-medium">
                      Card {indexInDay + 1} of {currentDayItems.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleBookmark(currentItem?.term)}
                      title={isCurrentBookmarked ? 'Saved in Field Kit' : 'Save to Field Kit'}
                      className={`p-2 rounded-full transition ${
                        isCurrentBookmarked
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : 'bg-gray-800 text-gray-400 hover:text-amber-300 hover:bg-gray-700'
                      }`}
                      aria-label="Bookmark term"
                    >
                      <Bookmark size={17} fill={isCurrentBookmarked ? 'currentColor' : 'none'} />
                    </button>

                    <button
                      onClick={() => speakText(currentItem?.term)}
                      className="p-2 bg-gray-800 rounded-full text-amber-400 hover:text-amber-300 hover:bg-gray-700 transition"
                      aria-label="Pronounce term"
                    >
                      <Volume2 size={17} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto pr-1 space-y-4" style={{ scrollbarWidth: 'thin' }}>
                  <div>
                    <h2 className="text-2xl md:text-3xl font-extrabold mb-0.5 tracking-tight text-white">
                      {currentItem?.term}
                    </h2>
                    <p className="text-gray-500 text-xs font-mono italic">{currentItem?.pronunciation}</p>
                  </div>

                  <div>
                    <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Meaning</h3>
                    <p className="text-base text-gray-200 leading-relaxed">{currentItem?.meaning}</p>
                  </div>

                  {currentItem?.origin && (
                    <div className="bg-amber-950/20 p-3.5 rounded-xl border border-amber-900/40">
                      <h3 className="text-[11px] font-semibold text-amber-400/90 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Sparkles size={12} /> Word Origin
                      </h3>
                      <p className="text-xs text-gray-300 leading-relaxed">{currentItem.origin}</p>
                    </div>
                  )}

                  <div className="bg-gray-800/50 p-3.5 rounded-xl border border-gray-800">
                    <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> Professional Context
                    </h3>
                    <p className="text-sm text-gray-300 italic leading-relaxed">
                      &ldquo;{currentItem?.professionalExample}&rdquo;
                    </p>
                  </div>

                  <div className="bg-gray-800/50 p-3.5 rounded-xl border border-gray-800">
                    <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Casual / Personal
                    </h3>
                    <p className="text-sm text-gray-300 italic leading-relaxed">
                      &ldquo;{currentItem?.personalExample}&rdquo;
                    </p>
                  </div>

                  {(currentItem?.registerNote || currentItem?.nuanceContrast) && (
                    <div className="bg-gray-950/60 p-3.5 rounded-xl border border-gray-800/90 space-y-2">
                      {currentItem?.registerNote && (
                        <div>
                          <h4 className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
                            Register &amp; Landmines
                          </h4>
                          <p className="text-xs text-gray-300 leading-relaxed">{currentItem.registerNote}</p>
                        </div>
                      )}
                      {currentItem?.nuanceContrast && (
                        <div>
                          <h4 className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
                            Near-Synonym Nuance
                          </h4>
                          <p className="text-xs text-gray-300 leading-relaxed">{currentItem.nuanceContrast}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Say It Out Loud / Active Usage Lab */}
                  <div className="bg-gray-800/40 p-3.5 rounded-xl border border-gray-800">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                        Say It Out Loud
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          startSpeechInput((transcript) => {
                            setPracticeDraft(transcript);
                            setPracticeFeedback(evaluateSentenceDraft(transcript, currentItem));
                          })
                        }
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                          isListening
                            ? 'bg-red-950/50 text-red-300 border-red-700 animate-pulse'
                            : 'bg-gray-900 text-gray-300 border-gray-700 hover:border-amber-500/50'
                        }`}
                      >
                        <Mic size={12} />
                        <span>{isListening ? 'Listening...' : 'Speak'}</span>
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={practiceDraft}
                        onChange={(e) => setPracticeDraft(e.target.value)}
                        placeholder={`Use "${stripRegionLabel(currentItem?.term)}" in a sentence...`}
                        className="flex-1 bg-gray-950 border border-gray-700 rounded-lg px-3 py-2 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() => setPracticeFeedback(evaluateSentenceDraft(practiceDraft, currentItem))}
                        className="px-3 py-2 bg-amber-500 text-gray-950 rounded-lg text-xs font-semibold hover:bg-amber-400 transition flex items-center gap-1"
                      >
                        <Send size={12} />
                        <span>Check</span>
                      </button>
                    </div>

                    {practiceFeedback && (
                      <p
                        className={`mt-2 text-xs leading-relaxed ${
                          practiceFeedback.score === 'strong'
                            ? 'text-emerald-400'
                            : practiceFeedback.score === 'info'
                            ? 'text-gray-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {practiceFeedback.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-4 pt-1">
                <button
                  onClick={() => setCurrentIndex((c) => Math.max(0, c - 1))}
                  disabled={currentIndex === 0}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                    currentIndex === 0
                      ? 'opacity-30 cursor-not-allowed bg-gray-800 text-gray-400'
                      : 'bg-gray-800 text-white hover:bg-gray-700 active:scale-95'
                  }`}
                >
                  <ChevronLeft size={18} /> Previous
                </button>

                <span className="text-xs text-gray-500 font-mono">
                  {currentIndex + 1} / {dailyData.length}
                </span>

                <button
                  onClick={() => setCurrentIndex((c) => Math.min(dailyData.length - 1, c + 1))}
                  disabled={currentIndex === dailyData.length - 1}
                  className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    currentIndex === dailyData.length - 1
                      ? 'opacity-30 cursor-not-allowed bg-amber-600 text-white'
                      : 'bg-amber-500 text-gray-950 hover:bg-amber-400 active:scale-95 shadow-lg shadow-amber-500/20'
                  }`}
                >
                  Next <ChevronRight size={18} />
                </button>
              </div>
            </>
          )}
        </>
      )}

      {/* TAB 2: MIXED TESTING MODE (MULTIPLE CHOICE + TYPED/SPOKEN) */}
      {activeTab === 'test' && (
        <div className="flex-1 flex flex-col bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-2xl min-h-[460px] justify-between">
          {testCompleted ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <CheckCircle2 size={48} className="text-emerald-400 mb-3" />
              <h2 className="text-2xl font-extrabold text-white mb-1">Drill Complete</h2>
              <p className="text-gray-400 text-sm mb-4">
                You scored <span className="text-amber-400 font-bold">{testScore}</span> out of{' '}
                <span className="text-white font-bold">{testQuestions.length}</span>. Spaced repetition intervals have been updated.
              </p>
              <button
                onClick={startMixedTest}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-gray-950 font-semibold text-sm hover:bg-amber-400 transition"
              >
                <RotateCcw size={16} /> Run Another Mixed Drill
              </button>
            </div>
          ) : currentQuestion ? (
            <>
              <div>
                <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-950/50 text-amber-400 border border-amber-800/60 font-semibold uppercase text-[10px] tracking-wider">
                    {currentQuestion.category} • {currentQuestion.mode === 'typed' ? 'Type / Speak' : 'Multiple Choice'}
                  </span>
                  <span className="font-mono text-gray-500">
                    Q{testIndex + 1}/{testQuestions.length} • Score {testScore}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-white leading-snug mb-4">{currentQuestion.prompt}</h2>

                {currentQuestion.mode === 'mcq' ? (
                  <div className="space-y-2.5">
                    {currentQuestion.options.map((opt) => {
                      const isChosen = selectedOption === opt;
                      const isRight = opt === currentQuestion.answerDisplay;
                      let style = 'bg-gray-800/70 border-gray-700 text-gray-200 hover:border-amber-500/60';
                      if (testSubmitted) {
                        if (isRight) style = 'bg-emerald-950/60 border-emerald-500 text-emerald-200';
                        else if (isChosen) style = 'bg-red-950/60 border-red-500 text-red-200';
                        else style = 'bg-gray-800/40 border-gray-800 text-gray-500';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={testSubmitted}
                          onClick={() => submitTestAnswer(opt)}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed transition ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        disabled={testSubmitted}
                        value={typedAnswer}
                        onChange={(e) => setTypedAnswer(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !testSubmitted) submitTestAnswer();
                        }}
                        placeholder={
                          currentQuestion.category === 'Complete the Sentence'
                            ? 'Type or speak the missing word/slang...'
                            : 'Type or speak the meaning in your own words...'
                        }
                        className="flex-1 bg-gray-950 border border-gray-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        disabled={testSubmitted}
                        onClick={() =>
                          startSpeechInput((transcript) => {
                            setTypedAnswer(transcript);
                          })
                        }
                        className="px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-amber-400 hover:bg-gray-700 disabled:opacity-40"
                        aria-label="Speak answer"
                      >
                        <Mic size={18} />
                      </button>
                    </div>

                    {!testSubmitted && (
                      <button
                        type="button"
                        onClick={() => submitTestAnswer()}
                        disabled={!typedAnswer.trim()}
                        className="w-full py-2.5 rounded-xl bg-amber-500 text-gray-950 font-semibold text-sm hover:bg-amber-400 disabled:opacity-40 transition"
                      >
                        Submit Answer
                      </button>
                    )}
                  </div>
                )}

                {testSubmitted && (
                  <div className="mt-4 p-3.5 rounded-xl bg-gray-950/80 border border-gray-800 space-y-1.5">
                    <p className="text-xs font-semibold text-amber-400">
                      Target Term: {currentQuestion.item.term} ({currentQuestion.item.pronunciation})
                    </p>
                    <p className="text-xs text-gray-300 leading-relaxed">{currentQuestion.item.meaning}</p>
                    {currentQuestion.item.origin && (
                      <p className="text-[11px] text-gray-400 leading-relaxed">Origin: {currentQuestion.item.origin}</p>
                    )}
                  </div>
                )}
              </div>

              {testSubmitted && (
                <button
                  type="button"
                  onClick={advanceTestQuestion}
                  className="mt-5 w-full py-3 rounded-xl bg-amber-500 text-gray-950 font-semibold text-sm hover:bg-amber-400 transition flex items-center justify-center gap-1.5"
                >
                  <span>{testIndex + 1 >= testQuestions.length ? 'Finish Drill' : 'Next Question'}</span>
                  <ChevronRight size={18} />
                </button>
              )}
            </>
          ) : null}
        </div>
      )}

      {/* TAB 3: FIELD KIT BOOKMARKS */}
      {activeTab === 'fieldkit' && (
        <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-2xl min-h-[460px] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Field Kit Favorites</h2>
              <p className="text-xs text-gray-400">Terms saved for upcoming meetings, travel, and conversations.</p>
            </div>
          </div>

          {bookmarkedItems.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">
              No bookmarked terms yet. Tap the bookmark icon on any flashcard to keep it in your Field Kit.
            </div>
          ) : (
            <div className="space-y-3">
              {bookmarkedItems.map((item) => (
                <div
                  key={normalizeTermKey(item.term)}
                  className="p-3.5 rounded-xl bg-gray-800/60 border border-gray-800 flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => openTermInBriefing(item.term)}
                    className="text-left flex-1 min-w-0"
                  >
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-bold text-white text-sm">{item.term}</span>
                      <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-gray-900 text-amber-400 border border-gray-700">
                        {item.type}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300 line-clamp-2">{item.meaning}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(item.term)}
                    className="p-1.5 rounded-lg text-amber-400 hover:bg-gray-700/60"
                    aria-label={`Remove ${item.term} bookmark`}
                  >
                    <Bookmark size={16} fill="currentColor" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}