// Carbon Footprint Calculations based on Indian Grid and emission factors.

export const EMISSION_FACTORS = {
  transport: {
    car: 0.21,     // kg CO2 per km
    bike: 0.089,   // kg CO2 per km
    public: 0.027, // kg CO2 per km (average bus/train in India)
    walk: 0.0,     // kg CO2 per km
  },
  gridElectricity: 0.82, // kg CO2 per kWh (India grid emission factor)
  lpgCooking: 3.0,       // kg CO2 per week (~3kg per cylinder weekly usage)
  diet: {
    vegan: 0.5,           // tons CO2/year
    veg: 1.0,             // tons CO2/year
    occasionalMeat: 1.7,  // tons CO2/year
    regularMeat: 2.5,     // tons CO2/year
  },
  foodWaste: {
    low: 0.0,      // tons CO2/year addition
    medium: 0.15,  // tons CO2/year addition
    high: 0.35,    // tons CO2/year addition
  },
  shoppingBaseline: 0.8, // tons CO2/year baseline
};

// Map electricity bill range to estimated monthly kWh consumption in Indian households
export const billRangeToKwh = (range) => {
  switch (range) {
    case 'under_1000':
      return 80;  // approx 80 kWh/month
    case '1000_2500':
      return 220; // approx 220 kWh/month
    case '2500_5000':
      return 500; // approx 500 kWh/month
    case 'above_5000':
      return 900; // approx 900 kWh/month
    default:
      return 200;
  }
};

export const calculateCarbonScore = (inputs) => {
  const {
    transportMode = 'walk',
    weeklyKm = 0,
    electricityBill = '1000_2500',
    cookingFuel = 'both',
    meatFrequency = 'veg',
    foodWaste = 'medium'
  } = inputs;

  // 1. Transport CO2 (tons/year)
  const transportFactor = EMISSION_FACTORS.transport[transportMode] || 0;
  const transportTons = (weeklyKm * 52 * transportFactor) / 1000;

  // 2. Home Energy CO2 (tons/year)
  const monthlyKwh = billRangeToKwh(electricityBill);
  const electricityTons = (monthlyKwh * 12 * EMISSION_FACTORS.gridElectricity) / 1000;

  let lpgFactor = 0;
  if (cookingFuel === 'lpg') {
    lpgFactor = EMISSION_FACTORS.lpgCooking;
  } else if (cookingFuel === 'both') {
    lpgFactor = EMISSION_FACTORS.lpgCooking * 0.5;
  }
  const cookingTons = (lpgFactor * 52) / 1000;
  const homeTons = electricityTons + cookingTons;

  // 3. Diet CO2 (tons/year)
  const dietBase = EMISSION_FACTORS.diet[meatFrequency] || 1.0;
  const foodWasteAddition = EMISSION_FACTORS.foodWaste[foodWaste] || 0.15;
  const dietTons = dietBase + foodWasteAddition;

  // 4. Shopping CO2 (tons/year)
  const shoppingTons = EMISSION_FACTORS.shoppingBaseline;

  return {
    transport: parseFloat(transportTons.toFixed(2)),
    home: parseFloat(homeTons.toFixed(2)),
    diet: parseFloat(dietTons.toFixed(2)),
    shopping: parseFloat(shoppingTons.toFixed(2)),
    total: parseFloat((transportTons + homeTons + dietTons + shoppingTons).toFixed(2))
  };
};

// Actions Pool
export const ACTIONS_POOL = {
  transport: [
    {
      id: 'trans_carpool',
      title: 'Carpool to work or college',
      co2Saved: 45, // kg CO2 / month
      difficulty: 'Medium',
      category: 'transport',
      actionText: 'Share a ride with 2 colleagues'
    },
    {
      id: 'trans_public',
      title: 'Use public transit for 3 commutes/week',
      co2Saved: 30,
      difficulty: 'Easy',
      category: 'transport',
      actionText: 'Take the metro or local bus instead of driving'
    },
    {
      id: 'trans_cycle',
      title: 'Cycle for trips under 3 km',
      co2Saved: 16,
      difficulty: 'Easy',
      category: 'transport',
      actionText: 'Swap short car/bike trips for cycling'
    },
    {
      id: 'trans_tire_pressure',
      title: 'Maintain vehicle tire pressure',
      co2Saved: 6,
      difficulty: 'Easy',
      category: 'transport',
      actionText: 'Check tire pressure monthly to boost mileage'
    },
    {
      id: 'trans_eco_drive',
      title: 'Avoid sudden braking & accelerating',
      co2Saved: 12,
      difficulty: 'Medium',
      category: 'transport',
      actionText: 'Drive smoothly to increase fuel efficiency by 15%'
    }
  ],
  home: [
    {
      id: 'home_leds',
      title: 'Replace regular bulbs with LEDs',
      co2Saved: 15,
      difficulty: 'Easy',
      category: 'home',
      actionText: 'Upgrade remaining incandescent bulbs'
    },
    {
      id: 'home_vampire_power',
      title: 'Unplug devices on standby',
      co2Saved: 8,
      difficulty: 'Easy',
      category: 'home',
      actionText: 'Turn off power strips for TVs & computers overnight'
    },
    {
      id: 'home_ac_temp',
      title: 'Set AC thermostat to 24°C or 25°C',
      co2Saved: 35,
      difficulty: 'Easy',
      category: 'home',
      actionText: 'Every degree above 18°C saves about 6% electricity'
    },
    {
      id: 'home_geyser',
      title: 'Limit water heater (geyser) use to 15 min',
      co2Saved: 18,
      difficulty: 'Medium',
      category: 'home',
      actionText: 'Switch off geysers right after heating'
    },
    {
      id: 'home_dry_clothes',
      title: 'Hang dry clothes instead of using dryer',
      co2Saved: 12,
      difficulty: 'Easy',
      category: 'home',
      actionText: 'Make use of the natural Indian sunshine'
    }
  ],
  diet: [
    {
      id: 'diet_meatless',
      title: 'Try "Meatless Mondays"',
      co2Saved: 22,
      difficulty: 'Easy',
      category: 'diet',
      actionText: 'Swap meat with lentils, paneer, or tofu for one day'
    },
    {
      id: 'diet_food_waste',
      title: 'Zero-waste meal planning',
      co2Saved: 18,
      difficulty: 'Medium',
      category: 'diet',
      actionText: 'Shop with a list and utilize all leftovers'
    },
    {
      id: 'diet_compost',
      title: 'Compost kitchen waste',
      co2Saved: 10,
      difficulty: 'Medium',
      category: 'diet',
      actionText: 'Convert vegetable peels & tea leaves into organic compost'
    },
    {
      id: 'diet_local',
      title: 'Buy local and seasonal fruits/veggies',
      co2Saved: 8,
      difficulty: 'Easy',
      category: 'diet',
      actionText: 'Avoid imported food items with high food-miles'
    },
    {
      id: 'diet_dairy',
      title: 'Reduce dairy intake',
      co2Saved: 12,
      difficulty: 'Medium',
      category: 'diet',
      actionText: 'Try plant-based alternatives like oat or almond milk'
    }
  ],
  shopping: [
    {
      id: 'shop_bags',
      title: 'Keep cloth bags in your vehicle/bag',
      co2Saved: 5,
      difficulty: 'Easy',
      category: 'shopping',
      actionText: 'Never accept single-use plastic bags at checkout'
    },
    {
      id: 'shop_thrift',
      title: 'thrift or buy high-quality clothing',
      co2Saved: 28,
      difficulty: 'Medium',
      category: 'shopping',
      actionText: 'Reduce fast-fashion purchases. Aim for circular fashion'
    },
    {
      id: 'shop_repair',
      title: 'Repair items instead of replacing',
      co2Saved: 14,
      difficulty: 'Medium',
      category: 'shopping',
      actionText: 'Get shoes, electronics, or clothes repaired locally'
    },
    {
      id: 'shop_minimal_packaging',
      title: 'Choose items with minimal packaging',
      co2Saved: 7,
      difficulty: 'Easy',
      category: 'shopping',
      actionText: 'Buy in bulk or select cardboard over plastic trays'
    },
    {
      id: 'shop_paperless',
      title: 'Opt for paperless bills & bank statements',
      co2Saved: 3,
      difficulty: 'Easy',
      category: 'shopping',
      actionText: 'Switch to digital statements to save trees and energy'
    }
  ]
};

// Select a list of 7 actions: 4 from the highest category and 1 from each of the other three categories
export const generateActionsForUser = (breakdown) => {
  const categories = ['transport', 'home', 'diet', 'shopping'];
  
  // Find highest category
  let highestCategory = 'transport';
  let maxVal = -1;
  categories.forEach(cat => {
    if (breakdown[cat] > maxVal) {
      maxVal = breakdown[cat];
      highestCategory = cat;
    }
  });

  const actionsList = [];
  
  // 1. Get 4 actions from the highest category
  const highestPool = [...ACTIONS_POOL[highestCategory]];
  // Shuffle highestPool and pick 4
  const selectedHighest = highestPool.sort(() => 0.5 - Math.random()).slice(0, 4);
  actionsList.push(...selectedHighest);

  // 2. Get 1 action from each of the other categories
  categories.forEach(cat => {
    if (cat !== highestCategory) {
      const otherPool = [...ACTIONS_POOL[cat]];
      const selectedOther = otherPool.sort(() => 0.5 - Math.random()).slice(0, 1);
      actionsList.push(...selectedOther);
    }
  });

  return actionsList;
};
