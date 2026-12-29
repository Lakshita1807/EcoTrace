import { useState, useEffect } from 'react';
import { 
  Leaf, 
  LayoutDashboard, 
  ClipboardList, 
  Award, 
  RotateCcw,
  Sparkles,
  LogOut,
  Sliders
} from 'lucide-react';
import { calculateCarbonScore, generateActionsForUser } from './utils/calculator';
import BackgroundDecoration from './components/BackgroundDecoration';
import OnboardingQuiz from './components/OnboardingQuiz';
import Dashboard from './components/Dashboard';
import ActionsFeed from './components/ActionsFeed';
import InsightsPanel from './components/InsightsPanel';
import Toast from './components/Toast';
import LoginPortal from './components/LoginPortal';
import WhatIfSimulator from './components/WhatIfSimulator';

export default function App() {
  // --- User Authentication State ---
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('ecotrace_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Helper to retrieve initial user-specific states from localStorage on startup
  const getUserInitialState = (keySuffix, defaultValue) => {
    const userStr = localStorage.getItem('ecotrace_current_user');
    if (!userStr) return defaultValue;
    const email = JSON.parse(userStr).email;
    const val = localStorage.getItem(`ecotrace_${email}_${keySuffix}`);
    if (val === null) return defaultValue;
    if (typeof defaultValue === 'boolean') return val === 'true';
    if (typeof defaultValue === 'number') return parseInt(val, 10);
    try {
      return JSON.parse(val);
    } catch {
      return val;
    }
  };

  // --- User-specific States (lazy-initialized from localStorage) ---
  const [onboarded, setOnboarded] = useState(() => getUserInitialState('onboarded', false));
  const [quizAnswers, setQuizAnswers] = useState(() => getUserInitialState('quizAnswers', null));
  const [initialBreakdown, setInitialBreakdown] = useState(() => getUserInitialState('initialBreakdown', null));
  const [actions, setActions] = useState(() => getUserInitialState('actions', []));
  const [completedIds, setCompletedIds] = useState(() => getUserInitialState('completedIds', []));
  const [streak, setStreak] = useState(() => getUserInitialState('streak', 0));
  const [lastStreakLog, setLastStreakLog] = useState(() => getUserInitialState('lastStreakLog', ''));

  // --- UI Layout States ---
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  // Dynamic Google Translate initialization
  useEffect(() => {
    if (document.getElementById('google-translate-script')) return;

    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement(
        { pageLanguage: 'en', layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE },
        'google_translate_element'
      );
    };

    const addScript = document.createElement('script');
    addScript.id = 'google-translate-script';
    addScript.setAttribute(
      'src',
      '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    );
    document.body.appendChild(addScript);
  }, []);

  // Sync user data to localStorage when states change
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ecotrace_current_user', JSON.stringify(currentUser));
      
      const email = currentUser.email;
      localStorage.setItem(`ecotrace_${email}_onboarded`, onboarded);
      if (quizAnswers) {
        localStorage.setItem(`ecotrace_${email}_quizAnswers`, JSON.stringify(quizAnswers));
      }
      if (initialBreakdown) {
        localStorage.setItem(`ecotrace_${email}_initialBreakdown`, JSON.stringify(initialBreakdown));
      }
      localStorage.setItem(`ecotrace_${email}_actions`, JSON.stringify(actions));
      localStorage.setItem(`ecotrace_${email}_completedIds`, JSON.stringify(completedIds));
      localStorage.setItem(`ecotrace_${email}_streak`, streak);
      localStorage.setItem(`ecotrace_${email}_lastStreakLog`, lastStreakLog);
    } else {
      localStorage.removeItem('ecotrace_current_user');
    }
  }, [currentUser, onboarded, quizAnswers, initialBreakdown, actions, completedIds, streak, lastStreakLog]);

  // --- Carbon score calculations after completed actions ---
  const getActiveBreakdown = () => {
    if (!initialBreakdown) return null;
    const active = { ...initialBreakdown };

    completedIds.forEach(id => {
      const action = actions.find(a => a.id === id);
      if (action) {
        // Convert kg/month saved to annual tons: (kg * 12) / 1000
        const annualTonsSaved = (action.co2Saved * 12) / 1000;
        active[action.category] = Math.max(0, active[action.category] - annualTonsSaved);
      }
    });

    active.total = parseFloat(
      (active.transport + active.home + active.diet + active.shopping).toFixed(2)
    );
    active.transport = parseFloat(active.transport.toFixed(2));
    active.home = parseFloat(active.home.toFixed(2));
    active.diet = parseFloat(active.diet.toFixed(2));
    active.shopping = parseFloat(active.shopping.toFixed(2));

    return active;
  };

  const activeBreakdown = getActiveBreakdown();

  // --- Handlers ---
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    const email = user.email;
    
    setOnboarded(localStorage.getItem(`ecotrace_${email}_onboarded`) === 'true');
    
    const savedAnswers = localStorage.getItem(`ecotrace_${email}_quizAnswers`);
    setQuizAnswers(savedAnswers ? JSON.parse(savedAnswers) : null);
    
    const savedBreakdown = localStorage.getItem(`ecotrace_${email}_initialBreakdown`);
    setInitialBreakdown(savedBreakdown ? JSON.parse(savedBreakdown) : null);
    
    const savedActions = localStorage.getItem(`ecotrace_${email}_actions`);
    setActions(savedActions ? JSON.parse(savedActions) : []);
    
    const savedCompleted = localStorage.getItem(`ecotrace_${email}_completedIds`);
    setCompletedIds(savedCompleted ? JSON.parse(savedCompleted) : []);
    
    const savedStreak = localStorage.getItem(`ecotrace_${email}_streak`);
    setStreak(savedStreak ? parseInt(savedStreak, 10) : 0);
    
    const savedLastStreakLog = localStorage.getItem(`ecotrace_${email}_lastStreakLog`);
    setLastStreakLog(savedLastStreakLog || '');
  };

  const handleOnboardingComplete = (answers) => {
    const scoreBreakdown = calculateCarbonScore(answers);
    const generatedActions = generateActionsForUser(scoreBreakdown);

    setQuizAnswers(answers);
    setInitialBreakdown(scoreBreakdown);
    setActions(generatedActions);
    setCompletedIds([]);
    setOnboarded(true);
    setActiveTab('dashboard');
  };

  const handleUpdateBaseline = (answers) => {
    const scoreBreakdown = calculateCarbonScore(answers);
    const generatedActions = generateActionsForUser(scoreBreakdown);

    setQuizAnswers(answers);
    setInitialBreakdown(scoreBreakdown);
    setActions(generatedActions);
    setCompletedIds([]);
    setOnboarded(true);
    setActiveTab('dashboard');
    triggerToast('Baseline score updated with detailed inputs! 🌿');
  };

  const handleToggleAction = (actionId) => {
    const isCompleted = completedIds.includes(actionId);
    const nextCompletedIds = isCompleted 
      ? completedIds.filter(id => id !== actionId)
      : [...completedIds, actionId];

    if (!isCompleted) {
      const action = actions.find(a => a.id === actionId);
      if (action) {
        triggerToast(`Nice! You saved ${action.co2Saved} kg CO₂ this month 🎉`);
      }
    }
    setCompletedIds(nextCompletedIds);
  };

  const handleIncrementStreak = () => {
    const today = new Date().toDateString();
    if (lastStreakLog === today) {
      triggerToast('You have already logged your ecocheck for today! Keep up the green work 🌱');
      return;
    }
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    setStreak(prev => lastStreakLog === yesterday.toDateString() ? prev + 1 : 1);
    setLastStreakLog(today);
    triggerToast('EcoCheck logged! Your consistency seedling is growing 🌿');
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset your dashboard and retake the lifestyle quiz?')) {
      setOnboarded(false);
      setQuizAnswers(null);
      setInitialBreakdown(null);
      setActions([]);
      setCompletedIds([]);
      setStreak(0);
      setLastStreakLog('');
      
      if (currentUser) {
        const email = currentUser.email;
        localStorage.removeItem(`ecotrace_${email}_onboarded`);
        localStorage.removeItem(`ecotrace_${email}_quizAnswers`);
        localStorage.removeItem(`ecotrace_${email}_initialBreakdown`);
        localStorage.removeItem(`ecotrace_${email}_actions`);
        localStorage.removeItem(`ecotrace_${email}_completedIds`);
        localStorage.removeItem(`ecotrace_${email}_streak`);
        localStorage.removeItem(`ecotrace_${email}_lastStreakLog`);
      }
      
      setActiveTab('dashboard');
      triggerToast('Dashboard reset completed 🌿');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setOnboarded(false);
    setQuizAnswers(null);
    setInitialBreakdown(null);
    setActions([]);
    setCompletedIds([]);
    setStreak(0);
    setLastStreakLog('');
    triggerToast('Logged out successfully. See you soon! 👋');
  };

  const triggerToast = (message) => {
    setToastMessage(message);
    setShowToast(true);
  };

  // Tally total monthly carbon savings
  const completedActionsTotalSaved = actions
    .filter(act => completedIds.includes(act.id))
    .reduce((sum, act) => sum + act.co2Saved, 0);

  return (
    <div className="relative min-h-screen bg-cream text-charcoal flex flex-col font-sans overflow-x-hidden">
      
      {/* Decorative leaf motifs */}
      <BackgroundDecoration />

      {/* Header Bar */}
      <header className="relative z-10 border-b border-primary/5 bg-cream-card/70 backdrop-blur-md sticky top-0 shadow-sm transition-all duration-300">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary text-accent rounded-card shadow-sm">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-primary font-heading tracking-tight leading-none">
                EcoTrace
              </h1>
              <span className="text-[10px] text-charcoal-light font-bold uppercase tracking-wider">
                Carbon Tracker
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 ml-auto mr-2 md:mr-4">
            {/* Google Translate target container */}
            <div id="google_translate_element" className="google-translate-container"></div>
          </div>

          {currentUser && (
            <div className="flex items-center gap-2 sm:gap-3">
              {/* User Avatar & Name Pill */}
              <div className="flex items-center gap-2 bg-primary/5 px-3 py-1.5 rounded-card border border-primary/10 text-xs">
                <span 
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-cream-light font-extrabold"
                  style={{ backgroundColor: currentUser.avatarColor || '#7FB069' }}
                >
                  {currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}
                </span>
                <span className="font-extrabold text-primary hidden md:inline">
                  {currentUser.name}
                </span>
              </div>

              {onboarded && (
                <>
                  {/* Desktop Quick Score pill */}
                  <div className="hidden sm:flex items-center gap-2 bg-primary/5 px-3.5 py-1.5 rounded-card border border-primary/10 text-xs">
                    <span className="text-charcoal-light font-medium">Active Score:</span>
                    <span className="font-extrabold text-primary flex items-center gap-1">
                      {activeBreakdown?.total.toFixed(2)} t CO₂/yr
                    </span>
                  </div>
                  
                  {/* Reset Action */}
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-card border border-cream-dark/50 hover:bg-cream-dark/20 text-xs font-semibold text-charcoal-light transition-all"
                    title="Reset lifestyle answers and retake quiz"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">Reset</span>
                  </button>
                </>
              )}

              {/* Log Out button */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-card bg-primary text-cream-light hover:bg-primary-hover text-xs font-bold shadow-sm transition-all"
                title="Log out from EcoTrace"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 md:py-12 flex flex-col items-center justify-center">
        
        {!currentUser ? (
          /* Login Portal view */
          <div className="w-full flex flex-col items-center justify-center slide-active">
            <LoginPortal 
              onLoginSuccess={handleLoginSuccess} 
              triggerToast={triggerToast} 
            />
          </div>
        ) : !onboarded ? (
          /* Onboarding Quiz view */
          <div className="w-full flex flex-col items-center text-center max-w-xl slide-active">
            <div className="mb-6 flex flex-col items-center">
              <span className="flex items-center gap-1 text-xs font-bold text-accent uppercase tracking-widest bg-accent/15 px-3 py-1 rounded-full mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Start Your Green Journey
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-primary font-heading leading-tight mb-2">
                Discover Your Carbon Footprint
              </h2>
              <p className="text-sm text-charcoal-light leading-relaxed">
                Welcome, {currentUser.name}! Take our 3-step nature-inspired assessment to benchmark your daily footprint in India, and get custom micro-actions to help you restore the balance.
              </p>
            </div>

            <OnboardingQuiz onComplete={handleOnboardingComplete} />
            
            <div className="mt-8 text-center text-xs text-charcoal-light/60">
              ⚡ Calculated using official grid factors and localized environmental models.
            </div>
          </div>
        ) : (
          /* Active Dashboard & Action Plan view */
          <div className="w-full space-y-8">
            
            {/* Navigation Tabs bar */}
            <div className="flex justify-start border-b border-cream-dark/40 pb-px overflow-x-auto scrollbar-none w-full">
              <nav className="flex flex-nowrap space-x-2 md:space-x-4 whitespace-nowrap">
                {[
                  { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
                  { id: 'actions', label: 'My Action Plan', icon: ClipboardList },
                  { id: 'simulator', label: 'Simulator & Calculator', icon: Sliders },
                  { id: 'insights', label: 'Insights & Streaks', icon: Award }
                ].map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-3 border-b-2 font-bold text-xs md:text-sm tracking-wide transition-all ${
                        isActive 
                          ? 'border-primary text-primary font-bold' 
                          : 'border-transparent text-charcoal-light hover:text-primary hover:border-cream-dark/80'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {tab.label}
                      {tab.id === 'actions' && actions.length - completedIds.length > 0 && (
                        <span className="ml-1 bg-accent text-primary px-2 py-0.5 rounded-full text-[10px] font-extrabold">
                          {actions.length - completedIds.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Active view component */}
            <div className="transition-all duration-300">
              {activeTab === 'dashboard' && activeBreakdown && (
                <Dashboard 
                  breakdown={activeBreakdown} 
                  initialBreakdown={initialBreakdown} 
                  completedActionsTotalSaved={completedActionsTotalSaved}
                />
              )}
              {activeTab === 'actions' && (
                <ActionsFeed 
                  actions={actions}
                  completedIds={completedIds}
                  onToggleAction={handleToggleAction}
                />
              )}
              {activeTab === 'simulator' && activeBreakdown && (
                <WhatIfSimulator
                  breakdown={activeBreakdown}
                  quizAnswers={quizAnswers}
                  onSaveBaseline={handleUpdateBaseline}
                  triggerToast={triggerToast}
                />
              )}
              {activeTab === 'insights' && activeBreakdown && (
                <InsightsPanel 
                  breakdown={activeBreakdown}
                  completedCount={completedIds.length}
                  totalCount={actions.length}
                  completedActionsTotalSaved={completedActionsTotalSaved}
                  streak={streak}
                  onIncrementStreak={handleIncrementStreak}
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Floating Toast Notification */}
      {showToast && (
        <Toast 
          message={toastMessage} 
          onClose={() => setShowToast(false)} 
        />
      )}

      {/* Footer */}
      <footer className="relative z-10 border-t border-primary/5 py-8 text-center text-xs text-charcoal-light/60 mt-12 bg-cream-card/20 backdrop-blur-sm">
        <p className="flex items-center justify-center gap-1">
          EcoTrace Carbon Tracker • Made with 💚 for a healthier planet.
        </p>
        <p className="mt-1 font-medium text-charcoal-light/45">
          All grid factors adjusted to standard emission levels of India.
        </p>
      </footer>
    </div>
  );
}



