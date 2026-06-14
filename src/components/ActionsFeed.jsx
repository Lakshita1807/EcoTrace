import { useState } from 'react';
import { 
  Car, 
  Zap, 
  Utensils, 
  ShoppingBag, 
  CheckCircle, 
  ChevronDown, 
  ChevronUp, 
  Sparkles,
  ArrowRight,
  TrendingDown
} from 'lucide-react';

export default function ActionsFeed({ actions, completedIds, onToggleAction }) {
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [isCompletedExpanded, setIsCompletedExpanded] = useState(true);

  // Divide actions into Active and Completed
  const activeActions = actions.filter(act => !completedIds.includes(act.id));
  const completedActions = actions.filter(act => completedIds.includes(act.id));

  // Tally total monthly carbon savings
  const totalSavedMonthly = completedActions.reduce((sum, act) => sum + act.co2Saved, 0);

  // Filter handlers
  const filteredActiveActions = activeActions.filter(act => {
    const matchesCat = filterCategory === 'all' || act.category === filterCategory;
    const matchesDiff = filterDifficulty === 'all' || act.difficulty.toLowerCase() === filterDifficulty;
    return matchesCat && matchesDiff;
  });

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'transport': return <Car className="w-4 h-4" />;
      case 'home': return <Zap className="w-4 h-4" />;
      case 'diet': return <Utensils className="w-4 h-4" />;
      case 'shopping': return <ShoppingBag className="w-4 h-4" />;
      default: return null;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'transport': return 'bg-primary/10 text-primary';
      case 'home': return 'bg-accent/20 text-accent-dark';
      case 'diet': return 'bg-yellow-100 text-yellow-800';
      case 'shopping': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6 slide-active">
      
      {/* Filters & Header Card */}
      <div className="bg-cream-card p-6 rounded-card border border-primary/5 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-primary flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-accent" />
              Your Action Plan
            </h3>
            <p className="text-xs text-charcoal-light">Simple micro-actions tailored to shrink your highest footprint category</p>
          </div>
          
          {/* Total Saved Count Badge */}
          <div className="bg-primary text-cream-light px-4 py-2 rounded-card flex items-center gap-2 shrink-0 self-start md:self-auto shadow-soft">
            <Sparkles className="w-4 h-4 text-accent animate-pulse" />
            <span className="text-xs font-bold">Monthly Savings: </span>
            <span className="text-sm font-extrabold">{totalSavedMonthly} kg CO₂</span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-cream-dark/20 text-xs">
          <span className="font-semibold text-charcoal-light uppercase tracking-wider text-[10px]">Filter Category:</span>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'transport', label: 'Transport' },
              { id: 'home', label: 'Home Energy' },
              { id: 'diet', label: 'Diet & Food' },
              { id: 'shopping', label: 'Shopping' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setFilterCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full font-medium transition-all ${
                  filterCategory === cat.id 
                    ? 'bg-primary text-cream-light shadow-sm' 
                    : 'bg-cream-light text-charcoal-light hover:bg-cream-dark/20 border border-cream-dark/30'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-cream-dark/30 hidden md:block mx-1" />

          <span className="font-semibold text-charcoal-light uppercase tracking-wider text-[10px] ml-0 md:ml-2">Difficulty:</span>
          <div className="flex gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'easy', label: 'Easy' },
              { id: 'medium', label: 'Medium' }
            ].map(diff => (
              <button
                key={diff.id}
                onClick={() => setFilterDifficulty(diff.id)}
                className={`px-3 py-1.5 rounded-full font-medium transition-all ${
                  filterDifficulty === diff.id 
                    ? 'bg-primary text-cream-light shadow-sm' 
                    : 'bg-cream-light text-charcoal-light hover:bg-cream-dark/20 border border-cream-dark/30'
                }`}
              >
                {diff.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Actions Feed */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold text-charcoal-light uppercase tracking-widest px-2">Active Recommendations</h4>
        
        {filteredActiveActions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredActiveActions.map(action => (
              <div 
                key={action.id} 
                className="bg-cream-card p-5 rounded-card border border-primary/5 shadow-soft hover:shadow-soft-hover transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  {/* Category and Difficulty Header */}
                  <div className="flex items-center justify-between mb-3">
                    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getCategoryColor(action.category)}`}>
                      {getCategoryIcon(action.category)}
                      {action.category}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      action.difficulty === 'Easy' 
                        ? 'border-[#7FB069]/30 text-[#5E9346] bg-[#7FB069]/5' 
                        : 'border-yellow-300 text-yellow-700 bg-yellow-50'
                    }`}>
                      {action.difficulty}
                    </span>
                  </div>

                  <h5 className="font-bold text-primary text-sm group-hover:text-primary-light transition-colors mb-1.5">
                    {action.title}
                  </h5>
                  <p className="text-xs text-charcoal-light mb-4 leading-relaxed">
                    {action.actionText}
                  </p>
                </div>

                {/* Savings and Done Toggle */}
                <div className="flex items-center justify-between pt-3 border-t border-cream-light/60 mt-auto">
                  <div className="text-xs">
                    <span className="text-charcoal-light">Saves </span>
                    <strong className="text-primary font-bold text-sm">-{action.co2Saved} kg</strong>
                    <span className="text-[10px] text-charcoal-light block">CO₂ / month</span>
                  </div>
                  
                  <button
                    onClick={() => onToggleAction(action.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-card border-2 border-accent text-accent-dark hover:bg-accent/10 transition-all font-bold text-xs checkbox-bounce"
                  >
                    Mark Done <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-cream-card p-10 rounded-card border border-primary/5 text-center shadow-soft">
            <CheckCircle className="w-12 h-12 text-accent mx-auto mb-3 animate-float" />
            <h5 className="font-bold text-primary mb-1">All Checked Off!</h5>
            <p className="text-xs text-charcoal-light max-w-sm mx-auto">
              No actions match your filters, or you have completed all recommendations. Try expanding your search or check your completed feed!
            </p>
          </div>
        )}
      </div>

      {/* Completed Actions Section (Collapsible Done Section) */}
      {completedActions.length > 0 && (
        <div className="bg-cream-card/65 rounded-card border border-cream-dark/30 shadow-soft overflow-hidden">
          {/* Header Accordion Toggle */}
          <button
            onClick={() => setIsCompletedExpanded(!isCompletedExpanded)}
            className="w-full flex items-center justify-between px-6 py-4 hover:bg-cream-dark/10 transition-colors text-left"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle className="w-5 h-5 text-accent" />
              <span className="font-bold text-primary text-sm">Completed Actions ({completedActions.length})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-accent">+{totalSavedMonthly} kg saved</span>
              {isCompletedExpanded ? <ChevronUp className="w-4 h-4 text-charcoal-light" /> : <ChevronDown className="w-4 h-4 text-charcoal-light" />}
            </div>
          </button>

          {/* Collapsible Content */}
          {isCompletedExpanded && (
            <div className="border-t border-cream-dark/20 p-5 divide-y divide-cream-dark/20">
              {completedActions.map(action => (
                <div key={action.id} className="py-3 flex items-center justify-between text-xs first:pt-0 last:pb-0">
                  <div className="flex items-start gap-3 flex-1 min-w-0 pr-4">
                    <span className="w-2 h-2 rounded-full bg-accent mt-1.5 shrink-0" />
                    <div>
                      <h6 className="font-bold text-primary line-clamp-1">{action.title}</h6>
                      <span className="text-[10px] text-charcoal-light italic">
                        {action.category} • saved {action.co2Saved} kg/mo
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => onToggleAction(action.id)}
                    className="text-[10px] font-bold text-charcoal-light hover:text-red-600 bg-cream hover:bg-red-50 border border-cream-dark/30 hover:border-red-200 px-2 py-1 rounded-full transition-all shrink-0"
                  >
                    Undo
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
