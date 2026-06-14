import { 
  TreePine, 
  Plane, 
  Smartphone, 
  Flame, 
  CalendarCheck, 
  BookmarkCheck
} from 'lucide-react';

export default function InsightsPanel({ breakdown, completedCount, totalCount, completedActionsTotalSaved, streak, onIncrementStreak }) {
  const activeScore = Math.max(0, breakdown.total);

  // Equivalents calculations based on monthly savings (kg)
  const monthlySaved = completedActionsTotalSaved;
  const treesPlanted = (monthlySaved / 1.83).toFixed(1); // 1 tree absorbs ~22kg/yr = 1.83kg/mo
  const flightsAvoided = (monthlySaved / 200).toFixed(2);  // 1 short flight ~200kg CO2
  const phoneCharges = Math.round(monthlySaved / 0.008);   // 1 charge ~0.008kg CO2

  // Growth Stage based on Streak Days
  const getGrowthStage = (days) => {
    if (days === 0) return { stage: 'Soil/Seed', icon: '🕳️', desc: 'Plant a seed by logging your first daily eco-check!' };
    if (days <= 2) return { stage: 'Sprout', icon: '🌱', desc: 'The seed has broken through! Keep going.' };
    if (days <= 5) return { stage: 'Sapling', icon: '🌿', desc: 'Your plant is growing strong. Excellent consistency!' };
    if (days <= 9) return { stage: 'Young Tree', icon: '🪴', desc: 'A healthy sapling! You are building green habits.' };
    return { stage: 'Mighty Tree', icon: '🌳', desc: 'Amazing! Your consistent actions are nurturing a full forest!' };
  };

  const plantGrowth = getGrowthStage(streak);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 slide-active">
      
      {/* 1. Fun Equivalents Card */}
      <div className="md:col-span-6 bg-cream-card p-6 md:p-8 rounded-card border border-primary/5 shadow-soft flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-primary mb-1">Impact Equivalents</h3>
          <p className="text-xs text-charcoal-light mb-6">Your completed actions are equivalent to preventing:</p>
        </div>

        {monthlySaved > 0 ? (
          <div className="space-y-5">
            {/* Tree Equivalent */}
            <div className="flex items-center gap-4 bg-primary/5 p-4 rounded-card border border-primary/5">
              <div className="p-2.5 bg-primary/10 text-primary rounded-full shrink-0">
                <TreePine className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-charcoal-light tracking-wider block">Trees Planted Equivalent</span>
                <span className="text-lg font-extrabold text-primary">{treesPlanted} 🌳 trees absorbing CO₂ for a month</span>
              </div>
            </div>

            {/* Flight Equivalent */}
            <div className="flex items-center gap-4 bg-accent/10 p-4 rounded-card border border-accent/10">
              <div className="p-2.5 bg-accent/20 text-accent-dark rounded-full shrink-0">
                <Plane className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-charcoal-light tracking-wider block">Flights Avoided</span>
                <span className="text-lg font-extrabold text-primary">{flightsAvoided} ✈️ short-haul flights avoided</span>
              </div>
            </div>

            {/* Smartphone Charges Equivalent */}
            <div className="flex items-center gap-4 bg-yellow-50 p-4 rounded-card border border-yellow-100">
              <div className="p-2.5 bg-yellow-100 text-yellow-700 rounded-full shrink-0">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-charcoal-light tracking-wider block">Energy Saved</span>
                <span className="text-lg font-extrabold text-primary">{phoneCharges.toLocaleString()} 📱 smartphone charges saved</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-cream-light p-8 rounded-card border border-cream-dark/30 text-center italic text-xs text-charcoal-light my-auto">
            Check off some actions in your Plan feed to unlock and calculate your carbon offsets! 🌳
          </div>
        )}
      </div>

      {/* 2. Interactive Streak Counter */}
      <div className="md:col-span-6 bg-cream-card p-6 md:p-8 rounded-card border border-primary/5 shadow-soft flex flex-col justify-between items-center text-center">
        <div className="w-full">
          <h3 className="text-lg font-bold text-primary mb-1">Consistency Seedling</h3>
          <p className="text-xs text-charcoal-light">Log daily habits to grow your tree and save emissions</p>
        </div>

        {/* Streak Visual representation */}
        <div className="my-6 relative flex flex-col items-center justify-center">
          {/* Big Plant Icon */}
          <div className="text-7xl mb-2 filter drop-shadow-md select-none transition-transform duration-300 hover:scale-110">
            {plantGrowth.icon}
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/5 px-3 py-1 rounded-full border border-primary/10 mt-2">
            <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
            <span>{streak} Day Streak</span>
          </div>
        </div>

        <div className="w-full">
          <span className="text-xs font-extrabold text-primary uppercase block tracking-wider mb-1">
            Stage: {plantGrowth.stage}
          </span>
          <p className="text-xs text-charcoal-light px-4 leading-relaxed mb-6">
            {plantGrowth.desc}
          </p>

          <button
            onClick={onIncrementStreak}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-card bg-accent hover:bg-accent-hover text-primary font-bold text-xs shadow-soft transition-all duration-150 checkbox-bounce border border-accent/25"
          >
            <CalendarCheck className="w-4 h-4" />
            Log Daily Eco-Check
          </button>
        </div>
      </div>

      {/* 3. Monthly Summary Card */}
      <div className="md:col-span-12 bg-cream-card p-6 md:p-8 rounded-card border border-primary/5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-primary mb-1">Monthly Eco Summary</h3>
          <p className="text-xs text-charcoal-light leading-relaxed">
            With a current score of <strong>{activeScore.toFixed(2)} t CO₂/yr</strong>, you have implemented{' '}
            <strong>{completedCount} out of {totalCount}</strong> recommended actions this month, saving{' '}
            <strong>{monthlySaved} kg CO₂</strong> of carbon from entering the atmosphere.
          </p>
        </div>

        {/* Progress Circular Pill */}
        <div className="flex items-center gap-4 border-l border-cream-dark/30 pl-0 md:pl-6 shrink-0">
          <div className="p-3 bg-primary/5 text-primary rounded-full">
            <BookmarkCheck className="w-8 h-8" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-charcoal-light tracking-wider block">Action Completion Rate</span>
            <span className="text-xl font-extrabold text-primary">
              {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}% Complete
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
