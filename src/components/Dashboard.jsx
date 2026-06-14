import { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip,
  AreaChart, 
  Area, 
  XAxis, 
  YAxis 
} from 'recharts';
import { Leaf, Award, ArrowDown } from 'lucide-react';

export default function Dashboard({ breakdown, initialBreakdown, completedActionsTotalSaved }) {
  // Current active score (after action deductions)
  const activeScore = Math.max(0, breakdown.total);
  const initialScore = initialBreakdown.total;

  // Animated Count-Up for Score
  const [displayScore, setDisplayScore] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = activeScore;
    if (end === 0) {
      requestAnimationFrame(() => setDisplayScore(0));
      return;
    }
    const duration = 1000; // 1 second animation
    const stepTime = 16;   // ~60fps
    const steps = duration / stepTime;
    const increment = end / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayScore(end);
        clearInterval(timer);
      } else {
        setDisplayScore(parseFloat(start.toFixed(2)));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [activeScore]);

  // Donut Chart Data
  const donutData = [
    { name: 'Transport', value: Math.max(0, breakdown.transport), color: '#1A3C2B' }, // Primary Deep Green
    { name: 'Home Energy', value: Math.max(0, breakdown.home), color: '#7FB069' },  // Accent Sage
    { name: 'Diet & Food', value: Math.max(0, breakdown.diet), color: '#E5A93B' },  // Amber/Ochre
    { name: 'Shopping', value: Math.max(0, breakdown.shopping), color: '#3A6053' }, // Eucalyptus Green
  ];

  // Filter out zero-valued segments for cleaner chart rendering
  const filteredDonutData = donutData.filter(d => d.value > 0);

  // Sparkline Trend Data (6 Weeks)
  // Maps a realistic reduction trend from the initial score to the current active score
  const trendData = [
    { week: 'Wk 1', score: initialScore },
    { week: 'Wk 2', score: parseFloat((initialScore - (completedActionsTotalSaved * 0.15) / 1000 * 12).toFixed(2)) },
    { week: 'Wk 3', score: parseFloat((initialScore - (completedActionsTotalSaved * 0.35) / 1000 * 12).toFixed(2)) },
    { week: 'Wk 4', score: parseFloat((initialScore - (completedActionsTotalSaved * 0.60) / 1000 * 12).toFixed(2)) },
    { week: 'Wk 5', score: parseFloat((initialScore - (completedActionsTotalSaved * 0.85) / 1000 * 12).toFixed(2)) },
    { week: 'Wk 6', score: activeScore }
  ].map(item => ({
    ...item,
    score: Math.max(0, item.score)
  }));

  // Gauge parameters
  const maxGaugeValue = 10; // tons
  const radius = 80;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(1, activeScore / maxGaugeValue);
  const strokeDashoffset = circumference - percentage * circumference;

  // Gauge Color based on Carbon Score
  const getGaugeColor = (score) => {
    if (score <= 2.5) return 'text-[#7FB069]'; // Sage / Good
    if (score <= 5.5) return 'text-[#E5A93B]'; // Orange / Moderate
    return 'text-[#C84B31]'; // Red / High
  };


  const getRatingLabel = (score) => {
    if (score <= 2.5) return { label: 'Low Impact 🌱', text: 'Excellent! Your footprint is close to sustainable targets.' };
    if (score <= 5.5) return { label: 'Moderate Impact ⚠️', text: 'Good, but there is room for eco-friendly changes.' };
    return { label: 'High Impact 🚨', text: 'Your footprint is quite high. Try checking off actions below!' };
  };

  const rating = getRatingLabel(activeScore);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 slide-active">
      
      {/* 1. Hero Score Card (Circular Gauge) */}
      <div className="md:col-span-5 bg-cream-card p-6 md:p-8 rounded-card border border-primary/5 shadow-soft flex flex-col justify-between items-center text-center">
        <div>
          <h3 className="text-lg font-bold text-primary mb-1">Your Carbon Score</h3>
          <p className="text-xs text-charcoal-light">Tons of CO₂ equivalent per year</p>
        </div>

        {/* Circular Gauge */}
        <div className="relative w-48 h-48 my-6 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background Circle */}
            <circle
              className="stroke-cream-dark/30"
              fill="transparent"
              strokeWidth={strokeWidth}
              r={radius}
              cx="96"
              cy="96"
            />
            {/* Active Circle Gauge */}
            <circle
              className={`gauge-circle ${getGaugeColor(activeScore)}`}
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              cx="96"
              cy="96"
              r={radius}
              style={{
                stroke: 'currentColor'
              }}
            />
          </svg>
          
          {/* Inner Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-extrabold text-primary font-heading tracking-tight">
              {displayScore}
            </span>
            <span className="text-xs font-bold text-charcoal-light uppercase tracking-wider mt-1">
              Tons / Yr
            </span>
          </div>
        </div>

        {/* Impact Rating Info */}
        <div className="w-full">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
            activeScore <= 2.5 ? 'bg-accent/15 text-primary' :
            activeScore <= 5.5 ? 'bg-[#E5A93B]/15 text-[#8A601A]' : 'bg-[#C84B31]/15 text-[#882816]'
          } mb-2`}>
            {rating.label}
          </span>
          <p className="text-xs text-charcoal-light leading-relaxed px-4">
            {rating.text}
          </p>
        </div>
      </div>

      {/* 2. Breakdown Donut Chart */}
      <div className="md:col-span-7 bg-cream-card p-6 md:p-8 rounded-card border border-primary/5 shadow-soft flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-primary mb-1">Emission Breakdown</h3>
          <p className="text-xs text-charcoal-light">Distribution of your footprint by lifestyle category</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center my-4">
          {/* Recharts Pie Chart */}
          <div className="h-48 relative flex items-center justify-center">
            {filteredDonutData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={filteredDonutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {filteredDonutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`${value} Tons CO₂/yr`, 'Emissions']}
                    contentStyle={{ 
                      backgroundColor: '#FFFFFF', 
                      borderRadius: '12px', 
                      border: '1px solid rgba(26,60,43,0.1)', 
                      fontSize: '12px',
                      color: '#2D2D2D',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-sm text-charcoal-light italic">Zero Emissions! 🎉</div>
            )}
            
            {/* Center icon / value */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <Leaf className="w-6 h-6 text-primary/30" />
            </div>
          </div>

          {/* Custom Legends */}
          <div className="space-y-3 px-2">
            {donutData.map((item, idx) => {
              const share = activeScore > 0 ? ((item.value / activeScore) * 100).toFixed(0) : 0;
              return (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="font-medium text-charcoal-light">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-primary">{item.value.toFixed(1)} t </span>
                    <span className="text-[10px] text-charcoal-light">({share}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Comparison Chart Bar */}
      <div className="md:col-span-7 bg-cream-card p-6 md:p-8 rounded-card border border-primary/5 shadow-soft">
        <h3 className="text-lg font-bold text-primary mb-1">How You Compare</h3>
        <p className="text-xs text-charcoal-light mb-6">Your score compared to national, global averages, and climate targets</p>
        
        <div className="space-y-5">
          {/* User Score Bar */}
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-primary flex items-center gap-1">Your EcoTrace Score <Award className="w-3.5 h-3.5 text-accent" /></span>
              <span className="font-bold text-primary">{activeScore.toFixed(2)} Tons CO₂/yr</span>
            </div>
            <div className="w-full h-4 bg-cream-dark/30 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-700 ease-out ${
                  activeScore <= 1.9 ? 'bg-accent' :
                  activeScore <= 4.8 ? 'bg-[#E5A93B]' : 'bg-[#C84B31]'
                }`}
                style={{ width: `${Math.min(100, (activeScore / 10) * 100)}%` }}
              />
            </div>
          </div>

          {/* Average Indian Bar */}
          <div>
            <div className="flex justify-between text-xs text-charcoal-light mb-1">
              <span>Average Indian</span>
              <span className="font-bold">1.90 Tons CO₂/yr</span>
            </div>
            <div className="w-full h-3 bg-cream-dark/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-charcoal-light/40 rounded-full"
                style={{ width: `${(1.9 / 10) * 100}%` }}
              />
            </div>
          </div>

          {/* Target for 1.5C Bar */}
          <div>
            <div className="flex justify-between text-xs text-charcoal-light mb-1">
              <span className="text-primary-light font-medium flex items-center gap-1">Sustainable Global Target (Paris Accord)</span>
              <span className="font-bold">1.50 Tons CO₂/yr</span>
            </div>
            <div className="w-full h-3 bg-cream-dark/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary/45 rounded-full"
                style={{ width: `${(1.5 / 10) * 100}%` }}
              />
            </div>
          </div>
          
          {/* Average Global Citizen */}
          <div>
            <div className="flex justify-between text-xs text-charcoal-light mb-1">
              <span>Average Global Citizen</span>
              <span className="font-bold">4.80 Tons CO₂/yr</span>
            </div>
            <div className="w-full h-3 bg-cream-dark/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-charcoal-light/25 rounded-full"
                style={{ width: `${(4.8 / 10) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Motivational Comparison Summary */}
        <div className="mt-6 pt-4 border-t border-cream-dark/20 text-xs text-charcoal-light leading-relaxed flex items-center gap-2">
          {activeScore <= 1.9 ? (
            <span className="text-primary-dark font-medium">🎉 Amazing! You are performing better than the average Indian citizen. Keep taking actions to reach the 1.5-ton climate goal!</span>
          ) : (
            <span className="text-charcoal-light">
              Your carbon score is <strong>{(activeScore / 1.9).toFixed(1)}x</strong> the average Indian citizen (1.9 tons). Completing the micro-actions below can help you trim your footprint!
            </span>
          )}
        </div>
      </div>

      {/* 4. Weekly Trend Sparkline */}
      <div className="md:col-span-5 bg-cream-card p-6 md:p-8 rounded-card border border-primary/5 shadow-soft flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-bold text-primary mb-1">Footprint Trend</h3>
              <p className="text-xs text-charcoal-light">Trajectory over 6 weeks of active tracking</p>
            </div>
            {completedActionsTotalSaved > 0 && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                <ArrowDown className="w-3 h-3" />
                Saved {(completedActionsTotalSaved * 12 / 1000).toFixed(2)} t/yr
              </span>
            )}
          </div>
        </div>

        <div className="h-32 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7FB069" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#7FB069" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="week" 
                tickLine={false} 
                axisLine={false} 
                style={{ fontSize: '10px', fill: '#888888', fontWeight: 500 }} 
              />
              <YAxis 
                domain={['auto', 'auto']} 
                tickLine={false} 
                axisLine={false}
                style={{ fontSize: '10px', fill: '#888888', fontWeight: 500 }} 
              />
              <Tooltip 
                formatter={(value) => [`${value} t CO₂/yr`, 'Tons/Yr']}
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  borderRadius: '10px', 
                  border: '1px solid rgba(26,60,43,0.1)', 
                  fontSize: '11px',
                  color: '#2D2D2D',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="score" 
                stroke="#7FB069" 
                strokeWidth={2.5} 
                fillOpacity={1} 
                fill="url(#colorScore)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        <p className="text-[10px] text-charcoal-light italic text-center mt-3">
          Updates dynamically as you complete and toggle micro-actions
        </p>
      </div>

    </div>
  );
}
