import { useState } from 'react';
import { 
  Sliders, 
  Calculator, 
  Leaf, 
  Sparkles, 
  Save, 
  RotateCcw, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export default function WhatIfSimulator({ breakdown, quizAnswers, onSaveBaseline, triggerToast }) {
  const [activeTab, setActiveTab] = useState('simulator'); // 'simulator' or 'calculator'

  // --- 1. What-If Simulator States ---
  const [reduceKm, setReduceKm] = useState(0); // 0 to 200 km
  const [acTemp, setAcTemp] = useState(0); // 0 to 5 degrees increase
  const [meatlessDays, setMeatlessDays] = useState(0); // 0 to 7 days
  const [solarPanels, setSolarPanels] = useState(false);
  const [carpool, setCarpool] = useState(false);
  const [zeroWaste, setZeroWaste] = useState(false);
  const [thriftClothing, setThriftClothing] = useState(false);

  // --- 2. Precise Calculator States ---
  const [calcCarKm, setCalcCarKm] = useState('');
  const [calcBikeKm, setCalcBikeKm] = useState('');
  const [calcPublicKm, setCalcPublicKm] = useState('');
  const [calcElectricityBill, setCalcElectricityBill] = useState('1000_2500');
  const [calcCookingFuel, setCalcCookingFuel] = useState('both');
  const [calcDietType, setCalcDietType] = useState('veg');
  const [calcFoodWaste, setCalcFoodWaste] = useState('medium');

  // --- What-If Reductions Calculation ---
  const getSimulatedReductions = () => {
    let transportSaved = 0;
    let homeSaved = 0;
    let dietSaved = 0;
    let shoppingSaved = 0;

    // Transport Reductions
    // If they reduce weekly km: factor * weekly km * 52 / 1000
    const currentMode = quizAnswers?.transportMode || 'car';
    const factorMap = { car: 0.21, bike: 0.089, public: 0.027, walk: 0.0 };
    const transportFactor = factorMap[currentMode] || 0.15;
    
    transportSaved += (reduceKm * 52 * transportFactor) / 1000;

    // Carpool reduces remaining transport footprint by 40%
    const currentTransportFootprint = breakdown?.transport || 0;
    const remainingTransport = Math.max(0, currentTransportFootprint - transportSaved);
    if (carpool) {
      transportSaved += remainingTransport * 0.40;
    }

    // Home Energy Reductions
    // AC temperature: each degree saves about 8 kg CO2/month = 96 kg/yr = 0.096 tons
    homeSaved += (acTemp * 96) / 1000;

    // Solar panels reduce remaining home footprint by 65%
    const currentHomeFootprint = breakdown?.home || 0;
    const remainingHome = Math.max(0, currentHomeFootprint - homeSaved);
    if (solarPanels) {
      homeSaved += remainingHome * 0.65;
    }

    // Diet Reductions
    // Meatless days: only applicable if baseline has meat
    const currentDiet = quizAnswers?.meatFrequency || 'veg';
    if (currentDiet === 'regularMeat' || currentDiet === 'occasionalMeat') {
      const meatFactor = currentDiet === 'regularMeat' ? 2.5 : 1.7;
      const vegFactor = 1.0;
      const dietDiff = meatFactor - vegFactor;
      dietSaved += (meatlessDays * (dietDiff / 7));
    }

    // Zero food waste eliminates food waste additions
    const currentWaste = quizAnswers?.foodWaste || 'medium';
    if (zeroWaste) {
      const wasteAddition = currentWaste === 'high' ? 0.35 : currentWaste === 'medium' ? 0.15 : 0.0;
      dietSaved += wasteAddition;
    }

    // Shopping Reductions
    // Thrift clothing reduces shopping baseline (0.8 tons) by 30%
    if (thriftClothing) {
      shoppingSaved += 0.8 * 0.30;
    }

    // Cap saved values to active footprints to avoid negative emissions
    const tSaved = Math.min(breakdown?.transport || 0, transportSaved);
    const hSaved = Math.min(breakdown?.home || 0, homeSaved);
    const dSaved = Math.min(breakdown?.diet || 0, dietSaved);
    const sSaved = Math.min(breakdown?.shopping || 0, shoppingSaved);

    const totalSaved = parseFloat((tSaved + hSaved + dSaved + sSaved).toFixed(2));
    const simulatedScore = Math.max(0, parseFloat((breakdown.total - totalSaved).toFixed(2)));

    return {
      totalSaved,
      simulatedScore,
      transportSaved: parseFloat(tSaved.toFixed(2)),
      homeSaved: parseFloat(hSaved.toFixed(2)),
      dietSaved: parseFloat(dSaved.toFixed(2)),
      shoppingSaved: parseFloat(sSaved.toFixed(2))
    };
  };

  const simulated = getSimulatedReductions();
  const percentReduction = breakdown?.total > 0 
    ? Math.round((simulated.totalSaved / breakdown.total) * 100) 
    : 0;

  // --- Precise Calculator Actions ---
  const handleCalculateAndSave = (e) => {
    e.preventDefault();

    const carKmVal = parseFloat(calcCarKm) || 0;
    const bikeKmVal = parseFloat(calcBikeKm) || 0;
    const publicKmVal = parseFloat(calcPublicKm) || 0;

    // Determine primary transport mode from inputs
    let transportMode = 'walk';
    let weeklyKm = 0;

    if (carKmVal >= bikeKmVal && carKmVal >= publicKmVal && carKmVal > 0) {
      transportMode = 'car';
      weeklyKm = carKmVal;
    } else if (bikeKmVal >= carKmVal && bikeKmVal >= publicKmVal && bikeKmVal > 0) {
      transportMode = 'bike';
      weeklyKm = bikeKmVal;
    } else if (publicKmVal > 0) {
      transportMode = 'public';
      weeklyKm = publicKmVal;
    }

    // Prepare answers payload
    const preciseAnswers = {
      transportMode,
      weeklyKm: weeklyKm || 10,
      electricityBill: calcElectricityBill,
      cookingFuel: calcCookingFuel,
      meatFrequency: calcDietType,
      foodWaste: calcFoodWaste
    };

    onSaveBaseline(preciseAnswers);
  };

  const handleResetSimulator = () => {
    setReduceKm(0);
    setAcTemp(0);
    setMeatlessDays(0);
    setSolarPanels(false);
    setCarpool(false);
    setZeroWaste(false);
    setThriftClothing(false);
    triggerToast('Simulator resets completed 🔄');
  };

  return (
    <div className="w-full bg-cream-card rounded-card shadow-soft border border-primary/5 overflow-hidden transition-all duration-300">
      
      {/* Component Header Tabs */}
      <div className="flex border-b border-cream-dark/40 bg-cream-light p-1">
        <button
          onClick={() => setActiveTab('simulator')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs md:text-sm font-bold transition-all rounded-lg ${
            activeTab === 'simulator'
              ? 'bg-primary text-cream-light shadow-sm'
              : 'text-charcoal-light hover:text-primary'
          }`}
        >
          <Sliders className="w-4 h-4" /> What-If Simulator
        </button>
        <button
          onClick={() => setActiveTab('calculator')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs md:text-sm font-bold transition-all rounded-lg ${
            activeTab === 'calculator'
              ? 'bg-primary text-cream-light shadow-sm'
              : 'text-charcoal-light hover:text-primary'
          }`}
        >
          <Calculator className="w-4 h-4" /> Precise Calculator
        </button>
      </div>

      <div className="p-6 md:p-8">
        
        {/* TAB 1: WHAT-IF SIMULATOR */}
        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 slide-active">
            
            {/* Left side: Simulation Controls */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h3 className="text-base font-bold text-primary mb-1">Simulate Lifestyle Switches</h3>
                <p className="text-xs text-charcoal-light">Tweak sliders and check boxes to simulate carbon reductions before committing.</p>
              </div>

              {/* Sliders Container */}
              <div className="space-y-5">
                {/* Commute Slider */}
                <div className="bg-cream-light p-4 rounded-card border border-primary/5">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-charcoal">Reduce weekly driving:</label>
                    <span className="text-xs font-extrabold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                      -{reduceKm} km/week
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="150"
                    step="5"
                    value={reduceKm}
                    onChange={(e) => setReduceKm(parseInt(e.target.value, 10))}
                    className="w-full accent-primary h-2 bg-cream-dark/50 rounded-lg cursor-pointer"
                  />
                  <span className="text-[10px] text-charcoal-light mt-1 block">
                    Saves approx 10.9 kg CO₂/mo for every 10 km cut.
                  </span>
                </div>

                {/* AC Thermostat Slider */}
                <div className="bg-cream-light p-4 rounded-card border border-primary/5">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-charcoal">Increase AC Thermostat:</label>
                    <span className="text-xs font-extrabold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                      +{acTemp}°C (Set to {24 + acTemp}°C)
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="1"
                    value={acTemp}
                    onChange={(e) => setAcTemp(parseInt(e.target.value, 10))}
                    className="w-full accent-primary h-2 bg-cream-dark/50 rounded-lg cursor-pointer"
                  />
                  <span className="text-[10px] text-charcoal-light mt-1 block">
                    Raising AC settings from 18°C saves about 6% electricity per degree.
                  </span>
                </div>

                {/* Diet Slider */}
                {(quizAnswers?.meatFrequency === 'regularMeat' || quizAnswers?.meatFrequency === 'occasionalMeat') ? (
                  <div className="bg-cream-light p-4 rounded-card border border-primary/5">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-bold text-charcoal">Meatless days per week:</label>
                      <span className="text-xs font-extrabold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                        {meatlessDays} days/week
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="7"
                      step="1"
                      value={meatlessDays}
                      onChange={(e) => setMeatlessDays(parseInt(e.target.value, 10))}
                      className="w-full accent-primary h-2 bg-cream-dark/50 rounded-lg cursor-pointer"
                    />
                    <span className="text-[10px] text-charcoal-light mt-1 block">
                      Swapping meat to a vegetarian diet reduces food emissions by up to 60%.
                    </span>
                  </div>
                ) : (
                  <div className="bg-accent/10 p-4 rounded-card border border-accent/20 flex items-center gap-3">
                    <Leaf className="w-5 h-5 text-accent-dark shrink-0" />
                    <span className="text-xs font-bold text-primary-dark">
                      You already follow a Low-Footprint Diet ({quizAnswers?.meatFrequency === 'vegan' ? 'Vegan' : 'Vegetarian'})! Amazing job 💚
                    </span>
                  </div>
                )}
              </div>

              {/* Checkboxes Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: 'solar', label: 'Install Solar Panels', desc: 'Saves 65% of electricity emissions', value: solarPanels, setter: setSolarPanels },
                  { id: 'carpool', label: 'Carpool/Share Rides', desc: 'Reduces transport footprint by 40%', value: carpool, setter: setCarpool },
                  { id: 'waste', label: 'Zero Food Waste', desc: 'Prevents landfill methane additions', value: zeroWaste, setter: setZeroWaste },
                  { id: 'thrift', label: 'Thrift Clothing', desc: 'Reduces shopping footprint by 30%', value: thriftClothing, setter: setThriftClothing }
                ].map(cb => (
                  <label
                    key={cb.id}
                    className={`flex items-start gap-3 p-4 rounded-card border-2 cursor-pointer transition-all ${
                      cb.value
                        ? 'border-primary bg-primary/5 shadow-inner-soft'
                        : 'border-cream-dark/40 hover:border-accent bg-cream-light/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={cb.value}
                      onChange={(e) => cb.setter(e.target.checked)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-bold text-charcoal block leading-none">{cb.label}</span>
                      <span className="text-[10px] text-charcoal-light mt-1 block leading-normal">{cb.desc}</span>
                    </div>
                  </label>
                ))}
              </div>

              {/* Reset simulator */}
              <button
                type="button"
                onClick={handleResetSimulator}
                className="flex items-center gap-1.5 px-4 py-2 border border-cream-dark text-xs font-semibold text-charcoal-light rounded-card hover:bg-cream-dark/20 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Simulation
              </button>
            </div>

            {/* Right side: Real-time Output & Metrics */}
            <div className="lg:col-span-5 bg-primary/5 p-6 rounded-card border border-primary/10 flex flex-col justify-between text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-accent tracking-widest block mb-2">Simulated Trajectory</span>
                <h4 className="text-xl font-extrabold text-primary mb-6">What-If Outcomes</h4>
                
                {/* Footprint comparison visual */}
                <div className="space-y-6 text-left">
                  {/* Current Score bar */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-charcoal">Current Footprint</span>
                      <span className="font-bold text-charcoal">{breakdown?.total.toFixed(2)} t/yr</span>
                    </div>
                    <div className="w-full h-3 bg-cream-dark/50 rounded-full overflow-hidden">
                      <div className="h-full bg-charcoal rounded-full" style={{ width: '100%' }} />
                    </div>
                  </div>

                  {/* Simulated Score bar */}
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-primary flex items-center gap-1">Simulated Footprint <Sparkles className="w-3 h-3 text-accent" /></span>
                      <span className="font-extrabold text-primary">{simulated.simulatedScore} t/yr</span>
                    </div>
                    <div className="w-full h-4 bg-cream-dark/50 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-accent rounded-full transition-all duration-500 ease-out" 
                        style={{ width: `${Math.max(5, (simulated.simulatedScore / (breakdown?.total || 1)) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Savings highlights */}
                <div className="grid grid-cols-2 gap-4 mt-8">
                  <div className="bg-cream-card p-4 rounded-card border border-primary/5 shadow-soft">
                    <span className="text-[10px] text-charcoal-light uppercase tracking-wider block">Carbon Avoided</span>
                    <span className="text-xl font-extrabold text-primary block mt-1">-{simulated.totalSaved} t</span>
                    <span className="text-[9px] text-charcoal-light">CO₂ / year</span>
                  </div>

                  <div className="bg-cream-card p-4 rounded-card border border-primary/5 shadow-soft">
                    <span className="text-[10px] text-charcoal-light uppercase tracking-wider block">Net Reduction</span>
                    <span className="text-xl font-extrabold text-accent block mt-1">{percentReduction}%</span>
                    <span className="text-[9px] text-charcoal-light">fewer emissions</span>
                  </div>
                </div>

                {/* Equiv highlight */}
                <div className="bg-cream-card p-4 rounded-card border border-primary/5 shadow-soft mt-4 flex items-center gap-3 text-left">
                  <div className="text-3xl">🌳</div>
                  <div>
                    <span className="text-xs font-bold text-primary block">Equates to planting {Math.round(simulated.totalSaved * 546 / 10)} trees!</span>
                    <span className="text-[10px] text-charcoal-light block">Calculated using average carbon sequestration profiles.</span>
                  </div>
                </div>
              </div>

              {simulated.totalSaved > 0 ? (
                <div className="mt-8 bg-primary text-cream-light p-4 rounded-card border border-accent/20 flex flex-col items-center">
                  <ShieldCheck className="w-6 h-6 text-accent mb-2" />
                  <p className="text-xs font-bold leading-normal">
                    Adopt these changes! Head over to your Action Plan to start completing corresponding green items.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-charcoal-light mt-8 italic">
                  Move sliders or select checkboxes to visualize simulated savings and unlock your consistency impact index.
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DETAILED CALCULATOR */}
        {activeTab === 'calculator' && (
          <form onSubmit={handleCalculateAndSave} className="space-y-6 slide-active">
            <div>
              <h3 className="text-base font-bold text-primary mb-1">Precise Footprint Calculator</h3>
              <p className="text-xs text-charcoal-light">Enter precise monthly and weekly metrics to replace your onboarding quiz estimates.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Transport section */}
              <div className="space-y-4 bg-cream-light/60 p-5 rounded-card border border-cream-dark/50">
                <h4 className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                  🚗 Precise Commutes (km/week)
                </h4>
                
                <div>
                  <label className="block text-[11px] font-bold text-charcoal mb-1">Car/SUV distance:</label>
                  <input
                    type="number"
                    placeholder="e.g. 150"
                    value={calcCarKm}
                    onChange={(e) => setCalcCarKm(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-dark rounded-card bg-cream-card text-xs focus:outline-none focus:border-primary text-charcoal placeholder-charcoal-light/40"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-charcoal mb-1">Two-Wheeler distance:</label>
                  <input
                    type="number"
                    placeholder="e.g. 50"
                    value={calcBikeKm}
                    onChange={(e) => setCalcBikeKm(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-dark rounded-card bg-cream-card text-xs focus:outline-none focus:border-primary text-charcoal placeholder-charcoal-light/40"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-charcoal mb-1">Metro/Local Bus distance:</label>
                  <input
                    type="number"
                    placeholder="e.g. 80"
                    value={calcPublicKm}
                    onChange={(e) => setCalcPublicKm(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-dark rounded-card bg-cream-card text-xs focus:outline-none focus:border-primary text-charcoal placeholder-charcoal-light/40"
                  />
                </div>
              </div>

              {/* Home & Diet section */}
              <div className="space-y-4 bg-cream-light/60 p-5 rounded-card border border-cream-dark/50">
                <h4 className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                  ⚡ Home Energy & Diet
                </h4>

                <div>
                  <label className="block text-[11px] font-bold text-charcoal mb-1">Electricity Bill Range:</label>
                  <select
                    value={calcElectricityBill}
                    onChange={(e) => setCalcElectricityBill(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-dark rounded-card bg-cream-card text-xs focus:outline-none focus:border-primary text-charcoal font-medium"
                  >
                    <option value="under_1000">Under ₹1,000 (approx 80 kWh/mo)</option>
                    <option value="1000_2500">₹1,000 – ₹2,500 (approx 220 kWh/mo)</option>
                    <option value="2500_5000">₹2,500 – ₹5,000 (approx 500 kWh/mo)</option>
                    <option value="above_5000">Above ₹5,000 (approx 900 kWh/mo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-charcoal mb-1">Cooking Fuel Source:</label>
                  <select
                    value={calcCookingFuel}
                    onChange={(e) => setCalcCookingFuel(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-dark rounded-card bg-cream-card text-xs focus:outline-none focus:border-primary text-charcoal font-medium"
                  >
                    <option value="lpg">LPG Cylinder only</option>
                    <option value="electric">Electric/Induction only</option>
                    <option value="both">Both Gas and Electric</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-charcoal mb-1">Primary Diet Profile:</label>
                  <select
                    value={calcDietType}
                    onChange={(e) => setCalcDietType(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-dark rounded-card bg-cream-card text-xs focus:outline-none focus:border-primary text-charcoal font-medium"
                  >
                    <option value="vegan">Vegan (No animal products)</option>
                    <option value="veg">Vegetarian (Dairy, no meat)</option>
                    <option value="occasionalMeat">Occasional Meat (1-2 times/week)</option>
                    <option value="regularMeat">Regular Meat (Frequent meat meals)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-charcoal mb-1">Household Food Waste:</label>
                  <select
                    value={calcFoodWaste}
                    onChange={(e) => setCalcFoodWaste(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-dark rounded-card bg-cream-card text-xs focus:outline-none focus:border-primary text-charcoal font-medium"
                  >
                    <option value="low">Very Low (Almost no waste)</option>
                    <option value="medium">Moderate (Occasional waste)</option>
                    <option value="high">High (Frequent leftovers discarded)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Calculate and Save Button */}
            <div className="flex items-center justify-end border-t border-cream-dark/30 pt-6 mt-4">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-3 rounded-card bg-primary hover:bg-primary-hover text-cream-light text-sm font-bold shadow-soft transition-all duration-200"
              >
                <Save className="w-4 h-4" /> Calculate & Update Profile <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
