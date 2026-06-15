import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, Star, Clock, Trophy, Play, RotateCcw, ArrowLeft, X, 
  Flame, ChefHat, Timer, Users, Utensils, AlertTriangle, Check, 
  BookOpen, Sparkles, FireExtinguisher, Volume2, VolumeX, ShieldAlert,
  ChevronRight, Award, HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from './lib/sounds';
import { recipes, gameRecipes, Recipe, GameRecipe, GameStep, GameOption } from './lib/cookingData';

type Mode = 'menu' | 'recipes' | 'recipe-detail' | 'game-select' | 'game-playing' | 'game-results';

export default function App() {
  // Navigation & Mode
  const [mode, setMode] = useState<Mode>('menu');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [selectedGame, setSelectedGame] = useState<GameRecipe | null>(null);

  // Sound Control
  const [isMuted, setIsMuted] = useState(false);

  // Recipe View State
  const [servings, setServings] = useState(2);
  const [completedPreps, setCompletedPreps] = useState<Set<string>>(new Set());
  const [stepTimers, setStepTimers] = useState<{ [stepIndex: number]: { timeLeft: number; active: boolean } }>({});
  const timerIntervals = useRef<{ [stepIndex: number]: number | null }>({});

  // Game State
  const [gameStepIndex, setGameStepIndex] = useState(0);
  const [fireRisk, setFireRisk] = useState(0); // 0 to 100
  const [gameTimeLeft, setGameTimeLeft] = useState(15);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isWrongAnswer, setIsWrongAnswer] = useState(false);
  const [wrongStreak, setWrongStreak] = useState(0);

  // Game Stats
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [timeOutCount, setTimeOutCount] = useState(0);
  const [wrongAnswersCount, setWrongAnswersCount] = useState(0);

  // Game step countdown timer ref
  const gameTimerRef = useRef<number | null>(null);

  // Initialize sound context on first click
  const handleInteraction = () => {
    sounds.init();
  };

  useEffect(() => {
    window.addEventListener('click', handleInteraction);
    return () => {
      window.removeEventListener('click', handleInteraction);
    };
  }, []);

  // Sync Sizzle and Alarm Sounds with Fire Risk
  useEffect(() => {
    if (mode === 'game-playing') {
      if (!isMuted) {
        // Start background sizzle if fire risk > 0
        if (fireRisk > 0) {
          sounds.startSizzle();
        } else {
          sounds.stopSizzle();
        }

        // Start panic fire alarm if fire risk >= 50
        if (fireRisk >= 50) {
          sounds.startFireAlarm();
        } else {
          sounds.stopFireAlarm();
        }
      } else {
        sounds.stopSizzle();
        sounds.stopFireAlarm();
      }
    } else {
      sounds.stopSizzle();
      sounds.stopFireAlarm();
    }
  }, [fireRisk, mode, isMuted]);

  // Clean up all timers when changing screens
  useEffect(() => {
    // Clear game timers
    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current);
      gameTimerRef.current = null;
    }

    // Clear recipe timers
    Object.keys(timerIntervals.current).forEach((key) => {
      const idx = Number(key);
      if (timerIntervals.current[idx]) {
        clearInterval(timerIntervals.current[idx]!);
        timerIntervals.current[idx] = null;
      }
    });
    setStepTimers({});

    // Reset game states
    if (mode !== 'game-playing' && mode !== 'game-results') {
      setFireRisk(0);
      setGameStepIndex(0);
      setSelectedOptionIndex(null);
      setShowFeedback(false);
      setCorrectAnswersCount(0);
      setWrongAnswersCount(0);
      setTimeOutCount(0);
      setWrongStreak(0);
    }
  }, [mode]);

  // Recipe Portion Scaling
  const handleServingsChange = (val: number) => {
    if (val < 1) return;
    if (val > 12) return;
    setServings(val);
  };

  const togglePrep = (ingredientName: string) => {
    const next = new Set(completedPreps);
    if (next.has(ingredientName)) {
      next.delete(ingredientName);
    } else {
      next.add(ingredientName);
      if (!isMuted) sounds.playTone(440, 'sine', 0.05, 0.05);
    }
    setCompletedPreps(next);
  };

  // Recipe Step Timers
  const startRecipeTimer = (stepIdx: number, seconds: number) => {
    if (timerIntervals.current[stepIdx]) {
      // Pause
      clearInterval(timerIntervals.current[stepIdx]!);
      timerIntervals.current[stepIdx] = null;
      setStepTimers(prev => ({
        ...prev,
        [stepIdx]: { ...prev[stepIdx], active: false }
      }));
      return;
    }

    setStepTimers(prev => ({
      ...prev,
      [stepIdx]: { timeLeft: prev[stepIdx]?.timeLeft ?? seconds, active: true }
    }));

    timerIntervals.current[stepIdx] = window.setInterval(() => {
      setStepTimers(prev => {
        const current = prev[stepIdx];
        if (!current || current.timeLeft <= 1) {
          clearInterval(timerIntervals.current[stepIdx]!);
          timerIntervals.current[stepIdx] = null;
          if (!isMuted) sounds.playTimerDing();
          return {
            ...prev,
            [stepIdx]: { timeLeft: 0, active: false }
          };
        }
        return {
          ...prev,
          [stepIdx]: { ...current, timeLeft: current.timeLeft - 1 }
        };
      });
    }, 1000);
  };

  const resetRecipeTimer = (stepIdx: number, seconds: number) => {
    if (timerIntervals.current[stepIdx]) {
      clearInterval(timerIntervals.current[stepIdx]!);
      timerIntervals.current[stepIdx] = null;
    }
    setStepTimers(prev => ({
      ...prev,
      [stepIdx]: { timeLeft: seconds, active: false }
    }));
  };

  // Format Seconds to MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Game Logic
  const selectGame = (game: GameRecipe) => {
    setSelectedGame(game);
    setGameStepIndex(0);
    setFireRisk(0);
    setMode('game-playing');
    startNewGameStep(game, 0);
  };

  const startNewGameStep = (game: GameRecipe, stepIdx: number) => {
    setSelectedOptionIndex(null);
    setShowFeedback(false);
    setIsWrongAnswer(false);
    
    const currentStep = game.steps[stepIdx];
    setGameTimeLeft(currentStep.timeLimit);

    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current);
    }

    gameTimerRef.current = window.setInterval(() => {
      setGameTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(gameTimerRef.current!);
          gameTimerRef.current = null;
          handleGameTimeout(game, stepIdx);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleGameTimeout = (game: GameRecipe, stepIdx: number) => {
    if (!isMuted) sounds.playWrong();
    setTimeOutCount(prev => prev + 1);
    setWrongAnswersCount(prev => prev + 1);
    setWrongStreak(prev => prev + 1);
    
    // Burning penalty
    setFireRisk(prev => {
      const next = Math.min(prev + 25, 100);
      if (next >= 100) {
        triggerGameOver();
      }
      return next;
    });

    setIsWrongAnswer(true);
    setShowFeedback(true);
  };

  const selectGameOption = (option: GameOption, optionIdx: number) => {
    if (showFeedback) return; // Prevent double select

    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current);
      gameTimerRef.current = null;
    }

    setSelectedOptionIndex(optionIdx);
    setShowFeedback(true);

    if (option.isCorrect) {
      if (!isMuted) sounds.playCorrect();
      setCorrectAnswersCount(prev => prev + 1);
      setWrongStreak(0);
      // Reward: lower fire risk slightly
      setFireRisk(prev => Math.max(prev - 10, 0));
      setIsWrongAnswer(false);
    } else {
      if (!isMuted) sounds.playWrong();
      setWrongAnswersCount(prev => prev + 1);
      setWrongStreak(prev => prev + 1);
      
      // Increment fire hazard
      setFireRisk(prev => {
        const next = Math.min(prev + 25, 100);
        if (next >= 100) {
          triggerGameOver();
        }
        return next;
      });
      setIsWrongAnswer(true);
    }
  };

  const triggerGameOver = () => {
    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current);
      gameTimerRef.current = null;
    }
    setTimeout(() => {
      if (!isMuted) sounds.playGameOver();
      setMode('game-results');
    }, 800);
  };

  const proceedGame = () => {
    if (!selectedGame) return;
    
    if (fireRisk >= 100) {
      setMode('game-results');
      return;
    }

    const nextIdx = gameStepIndex + 1;
    if (nextIdx >= selectedGame.steps.length) {
      // Completed recipe!
      if (!isMuted) {
        sounds.playLevelUp();
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
      }
      setMode('game-results');
    } else {
      setGameStepIndex(nextIdx);
      startNewGameStep(selectedGame, nextIdx);
    }
  };

  // Star and rank calculation
  const getGameEvaluation = () => {
    if (fireRisk >= 100) {
      return {
        stars: 0,
        title: '¡Desastre en la Cocina!',
        comment: 'La alarma contra incendios se activó y tuvimos que evacuar la cocina. ¡La comida quedó carbonizada!',
        colorClass: 'text-red-500'
      };
    }

    if (fireRisk === 0 && wrongAnswersCount === 0) {
      return {
        stars: 3,
        title: 'Chef Estrella Michelín 🌟',
        comment: '¡Sublime! Cocinaste con precisión milimétrica, controlaste la temperatura y no cometiste un solo error.',
        colorClass: 'text-amber-400'
      };
    }

    if (fireRisk < 40) {
      return {
        stars: 2,
        title: 'Cocinero Profesional 🍳',
        comment: '¡Muy bien! Lograste preparar una receta exquisita. Tuviste algunos sustos con el fuego, pero controlaste el pánico.',
        colorClass: 'text-orange-400'
      };
    }

    return {
      stars: 1,
      title: 'Cocinero Novato ⚠️',
      comment: '¡Por poco! Lograste servir el plato, pero la cocina se llenó de humo y casi se quema. ¡Necesitas practicar más!',
      colorClass: 'text-yellow-500'
    };
  };

  const evaluation = getGameEvaluation();

  return (
    <div className="min-h-screen bg-[#0d0e12] text-neutral-100 font-sans relative overflow-x-hidden select-none">
      
      {/* Background design elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-orange-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-amber-500/10 blur-[120px] pointer-events-none" />

      {/* FIRE SIMULATION OVERLAYS (Game Only) */}
      {mode === 'game-playing' && (
        <>
          {/* Smoke overlay gets thicker as fireRisk rises */}
          <div 
            className="fixed inset-0 pointer-events-none transition-opacity duration-700 z-40 bg-zinc-900/60 backdrop-blur-[1px]" 
            style={{ opacity: Math.min(fireRisk / 110, 0.85) }}
          />

          {/* Red flashing screen border on alert (fireRisk >= 50) */}
          {fireRisk >= 50 && (
            <div className="fixed inset-0 border-[6px] border-red-600/40 pointer-events-none z-50 animate-pulse" />
          )}

          {/* Animated Flame tips at the bottom when fireRisk >= 50 */}
          {fireRisk >= 50 && (
            <div className="fixed bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-red-700/80 via-orange-600/50 to-transparent pointer-events-none z-45 overflow-hidden flex justify-around">
              {Array.from({ length: Math.floor(fireRisk / 6) }).map((_, idx) => (
                <motion.div
                  key={idx}
                  className="w-10 sm:w-16 h-48 bg-gradient-to-t from-red-600 via-amber-500 to-transparent rounded-t-full opacity-60 blur-[3px]"
                  animate={{
                    y: [15, -15, 15],
                    scaleX: [0.9, 1.25, 0.9],
                    scaleY: [0.8, 1.2, 0.8],
                  }}
                  transition={{
                    duration: 0.8 + Math.random() * 0.7,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* HEADER NAVBAR */}
      <header className="border-b border-white/5 bg-white/2 backdrop-blur-md sticky top-0 z-30 px-4 py-3.5 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => setMode('menu')}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform">
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent leading-none">
              Gourmet & Fuego
            </h1>
            <span className="text-xs text-neutral-500 font-medium">Escuela de cocina & Juego</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mute button */}
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-neutral-400 hover:text-white"
            title={isMuted ? "Activar Sonidos" : "Silenciar Sonidos"}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          {mode !== 'menu' && (
            <button 
              onClick={() => setMode('menu')}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-medium flex items-center gap-2 hover:border-white/20"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver</span>
            </button>
          )}
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="max-w-6xl mx-auto px-4 py-8 relative z-10">
        <AnimatePresence mode="wait">
          
          {/* 1. DASHBOARD MENU */}
          {mode === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-12"
            >
              {/* Hero Banner */}
              <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-neutral-900 to-[#181920] border border-white/5 p-8 sm:p-12 shadow-2xl flex flex-col md:flex-row items-center gap-8">
                <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-orange-600/10 blur-[80px] pointer-events-none" />
                
                <div className="flex-1 space-y-4 text-center md:text-left">
                  <span className="px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-xs text-orange-400 font-semibold tracking-wider uppercase">
                    ¡Aprende Jugando!
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                    ¿Quieres cocinar como un profesional sin quemar la casa en el intento?
                  </h2>
                  <p className="text-neutral-400 text-sm sm:text-base max-w-xl leading-relaxed">
                    Descubre recetas clásicas explicadas paso a paso con recomendaciones de expertos y pon a prueba tu sangre fría en el juego interactivo. ¡Evita el pánico en la cocina!
                  </p>
                </div>

                <div className="relative w-48 h-48 flex items-center justify-center bg-white/2 rounded-2xl border border-white/5 shadow-inner">
                  <motion.div 
                    animate={{ rotate: [0, 5, -5, 0], y: [0, -4, 4, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    className="text-orange-500"
                  >
                    <Utensils className="w-24 h-24 stroke-[1.2]" />
                  </motion.div>
                  <div className="absolute top-3 right-3 text-amber-500 animate-pulse">
                    <Flame className="w-6 h-6 fill-amber-500" />
                  </div>
                </div>
              </div>

              {/* Navigation Cards */}
              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Book Card */}
                <motion.div 
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  onClick={() => setMode('recipes')}
                  className="group cursor-pointer rounded-2xl p-6 bg-gradient-to-b from-neutral-900 to-[#13141a] border border-white/5 hover:border-amber-500/30 shadow-xl transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <ChevronRight className="w-5 h-5 text-neutral-600 group-hover:text-amber-400 transition-colors" />
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-amber-400 transition-colors mb-2">
                    Libro de Recetas para Principiantes
                  </h3>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    Instrucciones claras sin tecnicismos complejos. Ajusta porciones dinámicamente, organiza tu mesa de trabajo y sigue temporizadores integrados.
                  </p>
                  <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-amber-400">
                    <span>Explorar Recetas</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                </motion.div>

                {/* Game Card */}
                <motion.div 
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  onClick={() => setMode('game-select')}
                  className="group cursor-pointer rounded-2xl p-6 bg-gradient-to-b from-neutral-900 to-[#13141a] border border-white/5 hover:border-orange-500/30 shadow-xl transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform">
                      <Flame className="w-6 h-6" />
                    </div>
                    <ChevronRight className="w-5 h-5 text-neutral-600 group-hover:text-orange-400 transition-colors" />
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors mb-2">
                    Juego Desafío de Fuego
                  </h3>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    ¿Sabrás reaccionar? Toma decisiones rápidas de temperatura, tiempos y pasos. Si te equivocas, la cocina empieza a quemarse con humo y fuego real.
                  </p>
                  <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-orange-400">
                    <span>Jugar Ahora</span>
                    <Play className="w-3.5 h-3.5 fill-orange-400" />
                  </div>
                </motion.div>

              </div>

              {/* Cooking Advice / Tips section */}
              <div className="rounded-2xl bg-white/2 border border-white/5 p-6">
                <h3 className="text-base font-bold text-white flex items-center gap-2 mb-4">
                  <ShieldAlert className="w-5 h-5 text-amber-500" />
                  <span>Consejos Básicos de Seguridad y Calor</span>
                </h3>
                <div className="grid sm:grid-cols-3 gap-6 text-sm">
                  <div className="space-y-1">
                    <h4 className="font-semibold text-neutral-200">Fuego Alto vs Bajo</h4>
                    <p className="text-neutral-400 text-xs leading-relaxed">El fuego alto dora rápido por fuera; usa fuego bajo/medio para que el calor cocine el interior sin chamuscar.</p>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold text-neutral-200">Mise en Place</h4>
                    <p className="text-neutral-400 text-xs leading-relaxed">Mide y pica todos los ingredientes antes de encender la estufa. Esto evita que se te quemen las cosas en la sartén por andar picando.</p>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold text-neutral-200">El Calor Residual</h4>
                    <p className="text-neutral-400 text-xs leading-relaxed">Una sartén gruesa sigue muy caliente después de apagar el fuego. Úsalo para derretir queso o hacer salsas de huevo sin cocerlas de más.</p>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* 2. RECIPES LIST */}
          {mode === 'recipes' && (
            <motion.div
              key="recipes"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-amber-400" />
                    <span>Libro de Recetas para Principiantes</span>
                  </h2>
                  <p className="text-neutral-400 text-sm">
                    Selecciona una receta para ver sus instrucciones paso a paso detalladas.
                  </p>
                </div>
                <button 
                  onClick={() => setMode('menu')}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-sm font-medium self-start flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver al menú</span>
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {recipes.map((recipe) => (
                  <motion.div
                    key={recipe.id}
                    whileHover={{ y: -4 }}
                    className="bg-[#13141a] border border-white/5 rounded-2xl overflow-hidden shadow-xl flex flex-col h-full"
                  >
                    {/* Visual header */}
                    <div className="h-32 bg-gradient-to-br from-amber-600/30 to-orange-800/30 p-6 flex flex-col justify-end relative">
                      <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-[10px] font-bold text-amber-400 tracking-wider uppercase border border-amber-500/20">
                        {recipe.difficulty}
                      </div>
                      <h3 className="text-xl font-bold text-white drop-shadow-md">{recipe.name}</h3>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                      <p className="text-neutral-400 text-xs leading-relaxed line-clamp-3">
                        {recipe.description}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-neutral-400 border-t border-white/5 pt-4">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-neutral-500" />
                          <span>Prep: {recipe.prepTime} min</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Timer className="w-3.5 h-3.5 text-neutral-500" />
                          <span>Cocción: {recipe.cookTime} min</span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedRecipe(recipe);
                          setServings(recipe.baseServings);
                          setCompletedPreps(new Set());
                          setMode('recipe-detail');
                        }}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                      >
                        <span>Comenzar a cocinar</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 3. RECIPE DETAIL */}
          {mode === 'recipe-detail' && selectedRecipe && (
            <motion.div
              key="recipe-detail"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-8"
            >
              {/* Back Link */}
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setMode('recipes')}
                  className="flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver al libro de recetas</span>
                </button>

                <div className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400 font-bold">
                  Dificultad: {selectedRecipe.difficulty}
                </div>
              </div>

              {/* Recipe Cover */}
              <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#1b1c24] to-[#111217] border border-white/5 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[40%] h-full bg-gradient-to-l from-orange-600/5 to-transparent pointer-events-none" />
                <h2 className="text-3xl font-extrabold text-white mb-2">{selectedRecipe.name}</h2>
                <p className="text-neutral-400 text-sm max-w-3xl leading-relaxed mb-6">
                  {selectedRecipe.description}
                </p>

                <div className="flex flex-wrap gap-4 text-xs font-semibold text-neutral-300">
                  <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span>Preparación: {selectedRecipe.prepTime} min</span>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                    <Timer className="w-4 h-4 text-orange-400" />
                    <span>Cocción: {selectedRecipe.cookTime} min</span>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-amber-500" />
                    <span>Total: {selectedRecipe.prepTime + selectedRecipe.cookTime} min</span>
                  </div>
                </div>
              </div>

              {/* Ingredients & Steps split */}
              <div className="grid lg:grid-cols-3 gap-8 items-start">
                
                {/* INGREDIENTS COLUMN (1/3 width) */}
                <div className="space-y-6 lg:sticky lg:top-20">
                  <div className="rounded-2xl p-6 bg-[#13141a] border border-white/5 shadow-xl space-y-6">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                      <h3 className="font-bold text-white flex items-center gap-2">
                        <Utensils className="w-4.5 h-4.5 text-amber-400" />
                        <span>Ingredientes</span>
                      </h3>
                      
                      {/* Servings calculator */}
                      <div className="flex items-center bg-white/5 border border-white/10 rounded-lg px-2 py-1 gap-2.5">
                        <button 
                          onClick={() => handleServingsChange(servings - 1)}
                          className="w-5 h-5 rounded bg-white/5 hover:bg-white/10 text-white flex items-center justify-center font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold text-amber-400 w-16 text-center">
                          {servings} {servings === 1 ? 'porción' : 'porciones'}
                        </span>
                        <button 
                          onClick={() => handleServingsChange(servings + 1)}
                          className="w-5 h-5 rounded bg-white/5 hover:bg-white/10 text-white flex items-center justify-center font-bold text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1 text-xs text-neutral-400">
                      <p className="font-medium text-amber-400 mb-2">Preparación previa (Mise en Place):</p>
                      <p className="leading-relaxed">Tacha los ingredientes conforme los tengas medidos y listos en tu mesa antes de encender el fuego.</p>
                    </div>

                    <ul className="space-y-3.5">
                      {selectedRecipe.ingredients.map((ing, idx) => {
                        const scaledAmount = (ing.amount * servings) / selectedRecipe.baseServings;
                        // Format decimal amounts to clean strings
                        const displayAmount = scaledAmount % 1 === 0 ? scaledAmount : scaledAmount.toFixed(1);
                        const isChecked = completedPreps.has(ing.name);

                        return (
                          <li 
                            key={idx}
                            onClick={() => togglePrep(ing.name)}
                            className={`flex items-start gap-3 p-2 rounded-xl cursor-pointer hover:bg-white/2 transition-colors select-none ${isChecked ? 'opacity-50' : ''}`}
                          >
                            <div className={`mt-0.5 w-4.5 h-4.5 rounded-md border flex items-center justify-center transition-colors ${isChecked ? 'bg-amber-500 border-amber-500 text-white' : 'border-white/20 bg-transparent'}`}>
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <div className="text-sm">
                              <span className="font-bold text-white mr-1.5">
                                {displayAmount} {ing.unit}
                              </span>
                              <span className={isChecked ? 'line-through text-neutral-500' : 'text-neutral-300'}>
                                {ing.name}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                {/* STEPS COLUMN (2/3 width) */}
                <div className="lg:col-span-2 space-y-6">
                  <h3 className="font-bold text-xl text-white flex items-center gap-2 mb-4">
                    <ListOrdered className="w-5 h-5 text-orange-400" />
                    <span>Preparación paso a paso</span>
                  </h3>

                  <div className="space-y-6">
                    {selectedRecipe.steps.map((step, idx) => {
                      const timer = stepTimers[idx];
                      const isTimerActive = timer?.active;
                      const secondsLeft = timer?.timeLeft ?? step.durationSeconds;

                      return (
                        <div 
                          key={idx}
                          className="bg-[#13141a] border border-white/5 rounded-2xl p-6 shadow-md relative overflow-hidden flex flex-col md:flex-row gap-6"
                        >
                          {/* Step Number Tag */}
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500/10 to-orange-600/10 border border-orange-500/20 text-orange-400 font-extrabold flex items-center justify-center">
                              {step.stepNumber}
                            </div>
                          </div>

                          <div className="flex-1 space-y-4">
                            {/* Step Header */}
                            <div className="flex flex-wrap items-center gap-3">
                              {step.temperature && (
                                <span className="px-2.5 py-1 rounded-md bg-red-500/10 border border-red-500/20 text-[11px] font-semibold text-red-400 flex items-center gap-1">
                                  <Flame className="w-3.5 h-3.5 fill-red-400/20" />
                                  <span>{step.temperature}</span>
                                </span>
                              )}
                              {step.durationSeconds && (
                                <span className="px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-[11px] font-semibold text-blue-400 flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{formatTime(step.durationSeconds)} sugeridos</span>
                                </span>
                              )}
                            </div>

                            {/* Description */}
                            <p className="text-neutral-200 text-sm leading-relaxed">
                              {step.description}
                            </p>

                            {/* Recommendation Alert Box */}
                            <div className="p-4 rounded-xl bg-amber-500/5 border-l-4 border-amber-500 space-y-1">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Recomendación Anti-Novato</span>
                              </div>
                              <p className="text-neutral-400 text-xs leading-relaxed">
                                {step.recommendation}
                              </p>
                            </div>

                            {/* Timer widget if available */}
                            {step.durationSeconds && (
                              <div className="flex flex-wrap items-center gap-3 bg-white/2 rounded-xl p-3 border border-white/5">
                                <div className="text-sm font-bold font-mono text-white flex items-center gap-2">
                                  <Timer className="w-4 h-4 text-blue-400" />
                                  <span>Temporizador: {formatTime(secondsLeft || 0)}</span>
                                </div>
                                <div className="flex gap-2 ml-auto">
                                  <button
                                    onClick={() => startRecipeTimer(idx, step.durationSeconds || 0)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${isTimerActive ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
                                  >
                                    {isTimerActive ? 'Pausar' : 'Iniciar'}
                                  </button>
                                  <button
                                    onClick={() => resetRecipeTimer(idx, step.durationSeconds || 0)}
                                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-semibold transition-all"
                                  >
                                    Reset
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-6 border-t border-white/5 flex justify-between items-center">
                    <button 
                      onClick={() => setMode('recipes')}
                      className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-sm font-semibold transition-all border border-white/5"
                    >
                      Volver
                    </button>
                    
                    <button 
                      onClick={() => {
                        // Launch matching game if exists
                        const matchingGame = gameRecipes.find(g => g.id.includes(selectedRecipe.id));
                        if (matchingGame) {
                          selectGame(matchingGame);
                        } else {
                          setMode('game-select');
                        }
                      }}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-sm font-bold transition-all shadow-lg shadow-orange-500/10 flex items-center gap-2"
                    >
                      <span>Probar reto de juego de esta receta</span>
                      <Play className="w-4 h-4 fill-white" />
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* 4. GAME SELECT */}
          {mode === 'game-select' && (
            <motion.div
              key="game-select"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <Flame className="w-6 h-6 text-orange-500" />
                    <span>Juegos Interactivos: Desafío de Fuego</span>
                  </h2>
                  <p className="text-neutral-400 text-sm">
                    Elige un plato para preparar en la cocina virtual. ¡Mantén la calma, cuida el fuego y gana estrellas!
                  </p>
                </div>
                <button 
                  onClick={() => setMode('menu')}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-sm font-medium self-start flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver al menú</span>
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {gameRecipes.map((game) => (
                  <div 
                    key={game.id}
                    className="p-6 rounded-2xl bg-[#13141a] border border-white/5 shadow-xl flex flex-col justify-between space-y-6 hover:border-orange-500/20 transition-all"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-[10px] font-bold text-orange-400 uppercase tracking-wide">
                          Reto de Cocina
                        </span>
                        <span className="text-xs text-neutral-400 font-semibold flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-red-500" />
                          <span>Dificultad: {game.difficulty}</span>
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-white">{game.name}</h3>
                      <p className="text-neutral-400 text-xs leading-relaxed">
                        {game.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <span className="text-neutral-500 text-xs">{game.steps.length} pasos interactivos</span>
                      <button
                        onClick={() => selectGame(game)}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                      >
                        <span>Entrar a la cocina</span>
                        <Play className="w-3 h-3 fill-white" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 5. GAME PLAYING (THE PANIC KITCHEN!) */}
          {mode === 'game-playing' && selectedGame && (
            <motion.div
              key="game-playing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-3xl mx-auto space-y-6"
            >
              {/* Top status bar */}
              <div className="bg-[#13141a]/90 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/5 shadow-2xl space-y-4 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-neutral-400">
                    Preparando: <span className="text-white font-bold">{selectedGame.name}</span>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-neutral-300">
                    Paso {gameStepIndex + 1} de {selectedGame.steps.length}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 items-center pt-2">
                  
                  {/* Timer */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="flex items-center gap-1 text-neutral-400">
                        <Clock className="w-4 h-4 text-blue-400" />
                        <span>Tiempo de Reacción</span>
                      </span>
                      <span className={`font-mono text-sm font-bold ${gameTimeLeft <= 4 ? 'text-red-500 animate-pulse' : 'text-neutral-200'}`}>
                        {gameTimeLeft}s
                      </span>
                    </div>
                    {/* Time limit progress bar */}
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-1000 rounded-full ${gameTimeLeft <= 4 ? 'bg-red-500' : 'bg-blue-500'}`}
                        style={{ width: `${(gameTimeLeft / selectedGame.steps[gameStepIndex].timeLimit) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Fire risk bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="flex items-center gap-1 text-neutral-400">
                        <Flame className={`w-4 h-4 ${fireRisk >= 50 ? 'text-red-500 animate-bounce' : 'text-amber-500'}`} />
                        <span>Peligro de Incendio</span>
                      </span>
                      <span className={`font-bold ${fireRisk >= 75 ? 'text-red-500 animate-pulse' : fireRisk >= 50 ? 'text-orange-500' : 'text-amber-400'}`}>
                        {fireRisk}%
                      </span>
                    </div>
                    {/* Fire hazard progress bar */}
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden p-[1px] border border-white/5">
                      <div 
                        className={`h-full transition-all duration-300 rounded-full bg-gradient-to-r ${fireRisk >= 75 ? 'from-orange-500 to-red-600' : fireRisk >= 50 ? 'from-amber-400 to-orange-500' : 'from-yellow-400 to-amber-500'}`}
                        style={{ width: `${fireRisk}%` }}
                      />
                    </div>
                  </div>

                </div>

                {/* Alarm Warning Message when fireRisk >= 50 */}
                {fireRisk >= 50 && (
                  <div className="mt-3 p-2.5 rounded-xl bg-red-950/40 border border-red-500/30 flex items-center gap-2 text-xs text-red-400 font-bold animate-pulse">
                    <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
                    <span>¡¡ALARMA DE INCENDIO ACTIVA!! El calor es crítico. Usa respuestas correctas para enfriar.</span>
                  </div>
                )}
              </div>

              {/* The Question Box */}
              <div className="bg-[#13141a]/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-white/5 shadow-2xl space-y-6">
                
                <h3 className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                  {selectedGame.steps[gameStepIndex].prompt}
                </h3>

                {/* Grid of options */}
                <div className="grid gap-3.5">
                  {selectedGame.steps[gameStepIndex].options.map((option, idx) => {
                    const isSelected = selectedOptionIndex === idx;
                    const isCorrect = option.isCorrect;
                    
                    let btnStyle = "bg-white/3 border-white/5 text-neutral-300 hover:bg-white/5 hover:border-white/10 hover:text-white";
                    
                    if (showFeedback) {
                      if (isCorrect) {
                        btnStyle = "bg-emerald-500/10 border-emerald-500/40 text-emerald-300 pointer-events-none";
                      } else if (isSelected) {
                        btnStyle = "bg-red-500/10 border-red-500/40 text-red-300 pointer-events-none";
                      } else {
                        btnStyle = "opacity-40 pointer-events-none";
                      }
                    }

                    return (
                      <motion.button
                        key={idx}
                        onClick={() => selectGameOption(option, idx)}
                        whileHover={!showFeedback ? { scale: 1.01 } : {}}
                        whileTap={!showFeedback ? { scale: 0.99 } : {}}
                        className={`w-full text-left p-4 rounded-xl border text-sm font-semibold transition-all flex items-center justify-between gap-4 ${btnStyle}`}
                      >
                        <span>{option.text}</span>
                        
                        {/* Status indicators */}
                        {showFeedback && (
                          <div className="flex-shrink-0">
                            {isCorrect && (
                              <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                                <Check className="w-4.5 h-4.5 stroke-[3]" />
                              </div>
                            )}
                            {isSelected && !isCorrect && (
                              <div className="w-6 h-6 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center border border-red-500/30">
                                <X className="w-4.5 h-4.5 stroke-[3]" />
                              </div>
                            )}
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Explanation feedback panel */}
                <AnimatePresence>
                  {showFeedback && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-white/5 pt-6 space-y-4"
                    >
                      <div className={`p-4 rounded-xl border ${isWrongAnswer ? 'bg-red-500/5 border-red-500/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
                        <div className="flex items-center gap-2 mb-1.5">
                          {isWrongAnswer ? (
                            <>
                              <AlertTriangle className="w-5 h-5 text-red-500" />
                              <span className="text-sm font-bold text-red-400">¡ERROR! La comida se quema</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-5 h-5 text-emerald-400" />
                              <span className="text-sm font-bold text-emerald-400">¡EXCELENTE DECISIÓN!</span>
                            </>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                          {selectedOptionIndex !== null 
                            ? selectedGame.steps[gameStepIndex].options[selectedOptionIndex].explanation
                            : '¡El tiempo de cocción se ha agotado! Dejaste la olla descuidada y el calor aumentó críticamente.'
                          }
                        </p>
                      </div>

                      <button
                        onClick={proceedGame}
                        className="w-full py-3 rounded-xl bg-white text-black font-extrabold text-sm hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2"
                      >
                        <span>
                          {gameStepIndex + 1 === selectedGame.steps.length ? 'Ver Resultados' : 'Siguiente Paso'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-black" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            </motion.div>
          )}

          {/* 6. GAME RESULTS */}
          {mode === 'game-results' && selectedGame && (
            <motion.div
              key="game-results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-xl mx-auto text-center space-y-8"
            >
              
              {/* Main Card */}
              <div className="bg-[#13141a] border border-white/5 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden space-y-6">
                
                {fireRisk >= 100 && (
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-red-600 animate-pulse" />
                )}

                {/* Icon or Graphic based on win/lose */}
                <div className="flex justify-center">
                  {fireRisk >= 100 ? (
                    <div className="w-20 h-20 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 animate-bounce">
                      <FireExtinguisher className="w-10 h-10" />
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                      <Award className="w-10 h-10" />
                    </div>
                  )}
                </div>

                {/* Score Header */}
                <div className="space-y-2">
                  <h2 className={`text-2xl sm:text-3xl font-extrabold ${evaluation.colorClass}`}>
                    {evaluation.title}
                  </h2>
                  <p className="text-xs font-semibold text-neutral-500 tracking-wider uppercase">
                    {selectedGame.name}
                  </p>
                </div>

                {/* Star rating chimes */}
                {fireRisk < 100 && (
                  <div className="flex justify-center gap-1.5">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-8 h-8 ${i < evaluation.stars ? 'text-amber-400 fill-amber-400' : 'text-neutral-700'}`} 
                      />
                    ))}
                  </div>
                )}

                {/* Comment */}
                <p className="text-sm text-neutral-300 max-w-sm mx-auto leading-relaxed">
                  {evaluation.comment}
                </p>

                {/* Detailed metrics */}
                <div className="grid grid-cols-2 gap-4 bg-white/2 rounded-2xl p-4 text-xs border border-white/5">
                  <div className="space-y-1">
                    <span className="text-neutral-500 font-medium block">Decisiones correctas</span>
                    <span className="text-sm font-bold text-white">{correctAnswersCount} / {selectedGame.steps.length}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-neutral-500 font-medium block">Peligro final de cocina</span>
                    <span className={`text-sm font-bold ${fireRisk >= 75 ? 'text-red-500' : 'text-white'}`}>{fireRisk}%</span>
                  </div>
                  <div className="space-y-1 border-t border-white/5 pt-3">
                    <span className="text-neutral-500 font-medium block">Errores cometidos</span>
                    <span className="text-sm font-bold text-white">{wrongAnswersCount}</span>
                  </div>
                  <div className="space-y-1 border-t border-white/5 pt-3">
                    <span className="text-neutral-500 font-medium block">Tiempo agotado</span>
                    <span className="text-sm font-bold text-white">{timeOutCount} veces</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button
                    onClick={() => selectGame(selectedGame)}
                    className="flex-1 py-3 rounded-xl bg-white hover:bg-neutral-200 text-black font-extrabold text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Volver a intentar</span>
                  </button>

                  <button
                    onClick={() => setMode('game-select')}
                    className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold text-sm transition-colors"
                  >
                    Elegir otra receta
                  </button>
                </div>

              </div>

              {/* Bottom hint */}
              {fireRisk >= 100 && (
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs text-amber-400 flex items-start gap-2.5 max-w-sm mx-auto text-left">
                  <HelpCircle className="w-5 h-5 shrink-0" />
                  <p className="leading-relaxed">
                    <strong>Consejo del Chef:</strong> Lee detalladamente la misma receta en el <strong>Libro de Recetas</strong>. Te dará todos los secretos para superar el juego sin peligro.
                  </p>
                </div>
              )}

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="mt-16 border-t border-white/5 py-8 text-center text-xs text-neutral-500 space-y-2">
        <p>© 2026 Gourmet & Fuego. Desarrollado para Profe Naomi.</p>
        <p className="text-[10px]">Aprende a cocinar paso a paso de forma divertida y sin riesgos de incendio.</p>
      </footer>

    </div>
  );
}
