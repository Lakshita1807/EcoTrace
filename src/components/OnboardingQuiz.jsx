import { useState } from 'react';
import { 
  Car, 
  Bike, 
  Bus, 
  Footprints, 
  Flame, 
  Zap, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  Utensils, 
  Trash2
} from 'lucide-react';

export default function OnboardingQuiz({ onComplete }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    transportMode: 'car',
    weeklyKm: 150,
    electricityBill: '1000_2500',
    cookingFuel: 'both',
    meatFrequency: 'veg',
    foodWaste: 'medium'
  });

  const handleSelect = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSliderChange = (e) => {
    setFormData(prev => ({ ...prev, weeklyKm: parseInt(e.target.value, 10) }));
  };

  const nextStep = () => {
    if (step < 3) {
      setStep(prev => prev + 1);
    } else {
      onComplete(formData);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(prev => prev - 1);
    }
  };

  const progressPercentage = (step / 3) * 100;

  return (
    <div className="w-full max-w-2xl bg-cream-card rounded-card shadow-soft border border-primary/5 overflow-hidden transition-all duration-300 relative">
      {/* Progress Bar Container */}
      <div className="w-full h-2 bg-cream-dark/30">
        <div 
          className="h-full bg-accent rounded-r-full transition-all duration-500 ease-out" 
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      <div className="p-8 md:p-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <span className="text-accent font-bold text-xs uppercase tracking-widest bg-accent/10 px-3 py-1 rounded-full">
              Step {step} of 3
            </span>
            <h2 className="text-2xl font-bold text-primary mt-2">
              {step === 1 && "Your Travel Habits"}
              {step === 2 && "Your Home Energy"}
              {step === 3 && "Your Food & Diet"}
            </h2>
          </div>
          <span className="text-sm font-semibold text-charcoal-light">
            {Math.round(progressPercentage)}% Setup
          </span>
        </div>

        {/* Step 1: Transport */}
        {step === 1 && (
          <div className="space-y-8 slide-active">
            <div>
              <label className="block text-sm font-semibold text-charcoal mb-4">
                What is your primary mode of daily/weekly transportation?
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { value: 'car', label: 'Car/SUV', icon: Car },
                  { value: 'bike', label: 'Two Wheeler', icon: Bike },
                  { value: 'public', label: 'Metro/Bus', icon: Bus },
                  { value: 'walk', label: 'Walk/Cycle', icon: Footprints },
                ].map(item => {
                  const Icon = item.icon;
                  const isSelected = formData.transportMode === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleSelect('transportMode', item.value)}
                      className={`flex flex-col items-center justify-center p-5 rounded-card border-2 transition-all duration-200 ${
                        isSelected 
                          ? 'border-primary bg-primary/5 text-primary scale-102 font-semibold shadow-inner-soft' 
                          : 'border-cream-dark/40 hover:border-accent hover:bg-cream-light text-charcoal-light'
                      }`}
                    >
                      <Icon className={`w-8 h-8 mb-3 transition-colors ${isSelected ? 'text-primary' : 'text-charcoal-light'}`} />
                      <span className="text-xs text-center">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {formData.transportMode !== 'walk' && (
              <div className="bg-cream-light p-6 rounded-card border border-primary/5">
                <div className="flex justify-between items-center mb-4">
                  <label className="text-sm font-semibold text-charcoal">
                    Weekly distance traveled:
                  </label>
                  <span className="text-lg font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {formData.weeklyKm} km
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="800"
                  step="10"
                  value={formData.weeklyKm}
                  onChange={handleSliderChange}
                  className="w-full accent-primary h-2 bg-cream-dark/50 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-xs text-charcoal-light mt-2">
                  <span>10 km</span>
                  <span>400 km</span>
                  <span>800 km</span>
                </div>
              </div>
            )}
            
            {formData.transportMode === 'walk' && (
              <div className="bg-accent/10 p-6 rounded-card border border-accent/25 flex items-start gap-4">
                <Sparkles className="w-6 h-6 text-accent shrink-0 mt-0.5" />
                <p className="text-sm text-primary-dark leading-relaxed">
                  Excellent choice! Walking and cycling generate <strong>0.0 kg CO₂</strong>. You are already making a huge positive impact on the planet!
                </p>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Home */}
        {step === 2 && (
          <div className="space-y-8 slide-active">
            <div>
              <label className="block text-sm font-semibold text-charcoal mb-4">
                What is your average monthly electricity bill?
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { value: 'under_1000', label: 'Under ₹1,000', desc: 'Low energy use (approx 80 kWh/mo)' },
                  { value: '1000_2500', label: '₹1,000 – ₹2,500', desc: 'Standard usage (approx 220 kWh/mo)' },
                  { value: '2500_5000', label: '₹2,500 – ₹5,000', desc: 'Multiple ACs/appliances (approx 500 kWh/mo)' },
                  { value: 'above_5000', label: 'Above ₹5,000', desc: 'High consumption (approx 900 kWh/mo)' },
                ].map(item => {
                  const isSelected = formData.electricityBill === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleSelect('electricityBill', item.value)}
                      className={`flex flex-col items-start p-5 rounded-card border-2 text-left transition-all duration-200 ${
                        isSelected 
                          ? 'border-primary bg-primary/5 text-primary scale-102 shadow-inner-soft' 
                          : 'border-cream-dark/40 hover:border-accent hover:bg-cream-light text-charcoal-light'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <Zap className={`w-5 h-5 ${isSelected ? 'text-primary' : 'text-charcoal-light'}`} />
                        <span className="font-bold text-sm text-charcoal">{item.label}</span>
                      </div>
                      <span className="text-xs text-charcoal-light pl-8">{item.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-charcoal mb-4">
                What fuel source do you use for cooking?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                {[
                  { value: 'lpg', label: 'LPG Cylinder', icon: Flame },
                  { value: 'electric', label: 'Electric/Induction', icon: Zap },
                  { value: 'both', label: 'Both', icon: Utensils },
                ].map(item => {
                  const Icon = item.icon;
                  const isSelected = formData.cookingFuel === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleSelect('cookingFuel', item.value)}
                      className={`flex flex-col items-center justify-center p-5 rounded-card border-2 transition-all duration-200 ${
                        isSelected 
                          ? 'border-primary bg-primary/5 text-primary scale-102 font-semibold shadow-inner-soft' 
                          : 'border-cream-dark/40 hover:border-accent hover:bg-cream-light text-charcoal-light'
                      }`}
                    >
                      <Icon className={`w-6 h-6 mb-3 ${isSelected ? 'text-primary' : 'text-charcoal-light'}`} />
                      <span className="text-xs text-center font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Diet */}
        {step === 3 && (
          <div className="space-y-8 slide-active">
            <div>
              <label className="block text-sm font-semibold text-charcoal mb-4">
                Which of the following best describes your diet?
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { value: 'vegan', label: 'Vegan', desc: 'No animal products (approx 0.5t CO₂/yr)' },
                  { value: 'veg', label: 'Vegetarian', desc: 'Dairy but no meat (approx 1.0t CO₂/yr)' },
                  { value: 'occasionalMeat', label: 'Occasional Meat', desc: 'Poultry/fish/meat 1-2 times a week (approx 1.7t CO₂/yr)' },
                  { value: 'regularMeat', label: 'Regular Meat', desc: 'Frequent meat meals (approx 2.5t CO₂/yr)' },
                ].map(item => {
                  const isSelected = formData.meatFrequency === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleSelect('meatFrequency', item.value)}
                      className={`flex flex-col items-start p-5 rounded-card border-2 text-left transition-all duration-200 ${
                        isSelected 
                          ? 'border-primary bg-primary/5 text-primary scale-102 shadow-inner-soft' 
                          : 'border-cream-dark/40 hover:border-accent hover:bg-cream-light text-charcoal-light'
                      }`}
                    >
                      <span className={`font-bold text-sm mb-1 ${isSelected ? 'text-primary' : 'text-charcoal'}`}>{item.label}</span>
                      <span className="text-xs text-charcoal-light">{item.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-charcoal mb-4">
                How would you rate your household food waste?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                {[
                  { value: 'low', label: 'Very Low', desc: 'Almost never waste food' },
                  { value: 'medium', label: 'Moderate', desc: 'Occasional leftovers thrown' },
                  { value: 'high', label: 'High', desc: 'Frequent waste of cooked food' },
                ].map(item => {
                  const isSelected = formData.foodWaste === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleSelect('foodWaste', item.value)}
                      className={`flex flex-col items-center justify-center p-4 rounded-card border-2 text-center transition-all duration-200 ${
                        isSelected 
                          ? 'border-primary bg-primary/5 text-primary scale-102 shadow-inner-soft' 
                          : 'border-cream-dark/40 hover:border-accent hover:bg-cream-light text-charcoal-light'
                      }`}
                    >
                      <Trash2 className={`w-5 h-5 mb-2 ${isSelected ? 'text-primary' : 'text-charcoal-light'}`} />
                      <span className="text-xs font-semibold block mb-1 text-charcoal">{item.label}</span>
                      <span className="text-[10px] text-charcoal-light line-clamp-1">{item.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex items-center justify-between border-t border-cream-dark/30 pt-8 mt-10">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 1}
            className={`flex items-center gap-2 px-5 py-3 rounded-card text-sm font-bold transition-all ${
              step === 1 
                ? 'opacity-0 pointer-events-none' 
                : 'text-primary hover:bg-primary/5 border border-primary/20'
            }`}
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          
          <button
            type="button"
            onClick={nextStep}
            className="flex items-center gap-2 px-6 py-3 rounded-card bg-primary hover:bg-primary-hover text-cream-light text-sm font-bold shadow-soft transition-all duration-200"
          >
            {step === 3 ? "Generate Tracker" : "Continue"} 
            {step === 3 ? <Sparkles className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
