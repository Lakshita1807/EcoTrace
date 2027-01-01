import { useState } from 'react';
import { User, Sparkles, LogIn, UserPlus } from 'lucide-react';
import { demoProfile, findProfile, saveProfile, normalizeAlias } from '../utils/profiles';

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
  const [alias, setAlias] = useState('');
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[1].value); // default to Sage Green
  
  // Validation States
  const [error, setError] = useState('');

  const handleDemoLogin = () => {
    onLoginSuccess(demoProfile);
    triggerToast('Welcome, Demo Explorer! 🌿');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!alias.trim()) {
      setError('Enter your local profile nickname.');
      return;
    }
    try {
      if (activeTab === 'login') {
        const profile = findProfile(localStorage, alias);
        if (!profile) {
          setError('No local profile found with this nickname.');
          return;
        }
        onLoginSuccess(profile);
        triggerToast(`Welcome back, ${profile.name}! 💚`);
      } else {
        if (!name.trim() || !normalizeAlias(alias)) {
          setError('Enter a display name and a 3–64 character nickname using letters, numbers, dots, dashes or underscores.');
          return;
        }
        const profile = saveProfile(localStorage, name, alias, selectedColor);
        if (!profile) {
          setError('That nickname is already used by a local profile.');
          return;
        }
        onLoginSuccess(profile);
        triggerToast(`Local profile created! Welcome, ${profile.name}! 🎉`);
      }
    } catch {
      setError('Browser storage is unavailable. Try the demo in a browser with local storage enabled.');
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
          Explore your estimated carbon footprint in India. Local profiles are only a demo, not secure accounts. Do not enter real personal details.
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
          <LogIn className="w-3.5 h-3.5" /> Open Profile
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
          <UserPlus className="w-3.5 h-3.5" /> Create Profile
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
                placeholder="Green Explorer"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-card border border-cream-dark bg-cream-light/30 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-charcoal placeholder-charcoal-light/50 transition-all font-medium"
              />
            </div>
          </div>
        )}

        {/* Local profile identifier; existing profiles may also use their previous identifier. */}
        <div>
          <label className="block text-xs font-bold text-charcoal mb-1 uppercase tracking-wider" htmlFor="profile-alias">
            Profile Nickname
          </label>
          <div className="relative flex items-center">
            <User className="w-4 h-4 text-charcoal-light absolute left-3" />
            <input
              id="profile-alias"
              type="text"
              placeholder="eco-explorer"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              maxLength={254}
              autoComplete="off"
              className="w-full pl-10 pr-4 py-2.5 rounded-card border border-cream-dark bg-cream-light/30 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-charcoal placeholder-charcoal-light/50 transition-all font-medium"
            />
          </div>
          {activeTab === 'login' && <p className="text-[10px] text-charcoal-light mt-1">Returning users may enter their previous profile identifier. No password is required.</p>}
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
          {activeTab === 'login' ? 'Open Profile' : 'Create Profile'}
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
        <Sparkles className="w-4 h-4 text-accent-dark" /> Use Demo Profile
      </button>

      {activeTab === 'login' ? (
        <p className="text-center text-[10px] text-charcoal-light mt-6 leading-relaxed">
          Need a preview? Use the demo profile button above for instant dashboard access with realistic Indian carbon footprint metrics.
        </p>
      ) : (
        <p className="text-center text-[10px] text-charcoal-light mt-6 leading-relaxed">
          Profiles and progress are stored on this browser only. They are not protected from other users of the same browser.
        </p>
      )}

    </div>
  );
}
