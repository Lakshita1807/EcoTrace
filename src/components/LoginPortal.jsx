import { useState, useEffect } from 'react';
import { Mail, Lock, User, Sparkles, LogIn, UserPlus } from 'lucide-react';

const AVATAR_COLORS = [
  { name: 'Forest Green', value: '#1A3C2B' },
  { name: 'Sage Green', value: '#7FB069' },
  { name: 'Amber Ochre', value: '#E5A93B' },
  { name: 'Warm Coral', value: '#C84B31' },
  { name: 'Charcoal', value: '#2D2D2D' }
];

export default function LoginPortal({ onLoginSuccess, triggerToast }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'register'
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[1].value); // default to Sage Green
  
  // Validation States
  const [error, setError] = useState('');

  // Initialize mock users in localStorage if empty
  useEffect(() => {
    const users = localStorage.getItem('ecotrace_registered_users');
    if (!users) {
      const defaultUsers = [
        {
          email: 'demo@ecotrace.com',
          password: 'password123',
          name: 'Demo Explorer',
          avatarColor: '#7FB069'
        }
      ];
      localStorage.setItem('ecotrace_registered_users', JSON.stringify(defaultUsers));
    }
  }, []);

  const handleDemoLogin = () => {
    const demoUser = {
      email: 'demo@ecotrace.com',
      name: 'Demo Explorer',
      avatarColor: '#7FB069'
    };
    
    // Ensure demo user exists in registered users DB
    const usersStr = localStorage.getItem('ecotrace_registered_users');
    let users = usersStr ? JSON.parse(usersStr) : [];
    const exists = users.find(u => u.email === demoUser.email);
    if (!exists) {
      users.push({ ...demoUser, password: 'password123' });
      localStorage.setItem('ecotrace_registered_users', JSON.stringify(users));
    }

    onLoginSuccess(demoUser);
    triggerToast('Logged in as Demo Explorer! Welcome back 🌿');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    const usersStr = localStorage.getItem('ecotrace_registered_users');
    const users = usersStr ? JSON.parse(usersStr) : [];

    if (activeTab === 'login') {
      // Find user
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        setError('No account found with this email.');
        return;
      }
      if (user.password !== password) {
        setError('Incorrect password. Please try again.');
        return;
      }
      
      onLoginSuccess({
        email: user.email,
        name: user.name,
        avatarColor: user.avatarColor
      });
      triggerToast(`Welcome back, ${user.name}! 💚`);
    } else {
      // Register logic
      if (!name) {
        setError('Please enter your name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }

      // Check if user already exists
      const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        setError('An account with this email already exists.');
        return;
      }

      const newUser = {
        email: email.toLowerCase(),
        password,
        name,
        avatarColor: selectedColor
      };

      users.push(newUser);
      localStorage.setItem('ecotrace_registered_users', JSON.stringify(users));

      onLoginSuccess({
        email: newUser.email,
        name: newUser.name,
        avatarColor: newUser.avatarColor
      });
      triggerToast(`Account created! Welcome to EcoTrace, ${newUser.name}! 🎉`);
    }
  };

  return (
    <div className="w-full max-w-md bg-white/85 backdrop-blur-lg rounded-card shadow-soft border border-primary/10 overflow-hidden slide-active relative p-8 md:p-10">
      
      {/* Decorative leaf tag */}
      <div className="absolute top-0 right-0 p-3 text-accent bg-primary/5 rounded-bl-card">
        <Sparkles className="w-5 h-5" />
      </div>

      <div className="text-center mb-8">
        <h2 className="text-2xl md:text-3xl font-extrabold text-primary font-heading tracking-tight leading-none mb-2">
          Join the Green Journey
        </h2>
        <p className="text-xs text-charcoal-light font-medium tracking-wide">
          Track, reduce, and restore your carbon footprint in India.
        </p>
      </div>

      {/* Auth Tabs Selector */}
      <div className="flex border-b border-cream-dark/50 mb-6 bg-cream-light p-1 rounded-lg">
        <button
          type="button"
          onClick={() => {
            setActiveTab('login');
            setError('');
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md text-xs font-bold transition-all ${
            activeTab === 'login'
              ? 'bg-primary text-cream-light shadow-sm'
              : 'text-charcoal-light hover:text-primary'
          }`}
        >
          <LogIn className="w-3.5 h-3.5" /> Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('register');
            setError('');
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md text-xs font-bold transition-all ${
            activeTab === 'register'
              ? 'bg-primary text-cream-light shadow-sm'
              : 'text-charcoal-light hover:text-primary'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" /> Create Account
        </button>
      </div>

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 text-red-700 text-xs font-semibold p-3 rounded-card border border-red-200">
            {error}
          </div>
        )}

        {/* Name Input (Register Only) */}
        {activeTab === 'register' && (
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1 uppercase tracking-wider">
              Your Name
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-charcoal-light absolute left-3" />
              <input
                type="text"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-card border border-cream-dark bg-cream-light/30 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-charcoal placeholder-charcoal-light/50 transition-all font-medium"
              />
            </div>
          </div>
        )}

        {/* Email Input */}
        <div>
          <label className="block text-xs font-bold text-charcoal mb-1 uppercase tracking-wider">
            Email Address
          </label>
          <div className="relative flex items-center">
            <Mail className="w-4 h-4 text-charcoal-light absolute left-3" />
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-card border border-cream-dark bg-cream-light/30 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-charcoal placeholder-charcoal-light/50 transition-all font-medium"
            />
          </div>
        </div>

        {/* Password Input */}
        <div>
          <label className="block text-xs font-bold text-charcoal mb-1 uppercase tracking-wider">
            Password
          </label>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-charcoal-light absolute left-3" />
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-card border border-cream-dark bg-cream-light/30 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-charcoal placeholder-charcoal-light/50 transition-all font-medium"
            />
          </div>
        </div>

        {/* Avatar Color Choice (Register Only) */}
        {activeTab === 'register' && (
          <div>
            <label className="block text-xs font-bold text-charcoal mb-2 uppercase tracking-wider">
              Choose Avatar Accent
            </label>
            <div className="flex gap-3.5">
              {AVATAR_COLORS.map((color) => {
                const isSelected = selectedColor === color.value;
                return (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setSelectedColor(color.value)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                      isSelected ? 'border-primary scale-110 shadow-md' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  >
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-cream" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Action Button */}
        <button
          type="submit"
          className="w-full py-3 rounded-card bg-primary hover:bg-primary-hover text-cream-light font-bold text-sm shadow-soft hover:shadow-soft-hover transition-all duration-200 mt-2 flex items-center justify-center gap-2"
        >
          {activeTab === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      {/* Divider */}
      <div className="relative my-6 text-center">
        <hr className="border-cream-dark" />
        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-white px-3 text-[10px] uppercase font-bold text-charcoal-light tracking-widest">
          Or Evaluate Quickly
        </span>
      </div>

      {/* Preset Demo Login Button */}
      <button
        type="button"
        onClick={handleDemoLogin}
        className="w-full py-3 rounded-card border-2 border-dashed border-accent/40 hover:border-accent bg-accent/5 hover:bg-accent/10 text-primary-dark font-extrabold text-sm transition-all duration-200 flex items-center justify-center gap-2"
      >
        <Sparkles className="w-4 h-4 text-accent-dark" /> Use Demo Account
      </button>

      {activeTab === 'login' ? (
        <p className="text-center text-[10px] text-charcoal-light mt-6 leading-relaxed">
          Need a preview? Use the demo account button above for instant dashboard access with realistic Indian carbon footprint metrics.
        </p>
      ) : (
        <p className="text-center text-[10px] text-charcoal-light mt-6 leading-relaxed">
          By signing up, you agree to track your weekly carbon footprint, set up reminders, and take steps to reduce greenhouse gases.
        </p>
      )}

    </div>
  );
}
