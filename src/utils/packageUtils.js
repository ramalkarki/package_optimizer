// Courier pricing tiers based on weight
const COURIER_RATES = [
  { maxWeight: 200, charge: 5 },
  { maxWeight: 500, charge: 10 },
  { maxWeight: 1000, charge: 15 },
  { maxWeight: 5000, charge: 20 }
];

// Maximum price allowed per package for customs
const MAX_PACKAGE_PRICE = 250;

/**
 * Calculate courier charge based on total package weight
 * @param {number} weight - Total weight in grams
 * @returns {number} Courier charge in dollars
 */
export const calculateCourierCharge = (weight) => {
  for (const rate of COURIER_RATES) {
    if (weight <= rate.maxWeight) {
      return rate.charge;
    }
  }
  return COURIER_RATES[COURIER_RATES.length - 1].charge;
};

/**
 * Optimize package distribution using a greedy bin-packing approach
 * Attempts to create balanced packages while respecting price constraints
 * @param {Array} items - Selected items to package
 * @returns {Array} Array of package objects
 */
export const optimizePackages = (items) => {
  if (items.length === 0) return [];
  
  // Sort items by weight (descending) for better packing efficiency
  const sortedItems = [...items].sort((a, b) => b.weight - a.weight);
  const packages = [];
  
  for (const item of sortedItems) {
    let placed = false;
    
    // Try to fit item into existing package
    for (const pkg of packages) {
      const newPrice = pkg.totalPrice + item.price;
      
      // Check if item fits within price constraint
      if (newPrice <= MAX_PACKAGE_PRICE) {
        pkg.items.push(item);
        pkg.totalWeight += item.weight;
        pkg.totalPrice += item.price;
        placed = true;
        break;
      }
    }
    
    // Create new package if item doesn't fit anywhere
    if (!placed) {
      packages.push({
        items: [item],
        totalWeight: item.weight,
        totalPrice: item.price
      });
    }
  }
  
  // Balance weights across packages if multiple packages exist
  if (packages.length > 1) {
    balancePackageWeights(packages);
  }
  
  // Calculate courier charges for each package
  packages.forEach(pkg => {
    pkg.courierCharge = calculateCourierCharge(pkg.totalWeight);
  });
  
  return packages;
};

/**
 * Balance weights across packages to minimize shipping costs
 * Uses item swapping to achieve more even weight distribution
 * @param {Array} packages - Array of package objects to balance
 */
const balancePackageWeights = (packages) => {
  const maxIterations = 100;
  let improved = true;
  let iteration = 0;
  
  while (improved && iteration < maxIterations) {
    improved = false;
    iteration++;
    
    // Try swapping items between packages
    for (let i = 0; i < packages.length; i++) {
      for (let j = i + 1; j < packages.length; j++) {
        const pkg1 = packages[i];
        const pkg2 = packages[j];
        
        // Try swapping each item from pkg1 with each item from pkg2
        for (let item1Idx = 0; item1Idx < pkg1.items.length; item1Idx++) {
          for (let item2Idx = 0; item2Idx < pkg2.items.length; item2Idx++) {
            const item1 = pkg1.items[item1Idx];
            const item2 = pkg2.items[item2Idx];
            
            // Calculate new prices after swap
            const newPkg1Price = pkg1.totalPrice - item1.price + item2.price;
            const newPkg2Price = pkg2.totalPrice - item2.price + item1.price;
            
            // Check if swap maintains price constraints
            if (newPkg1Price <= MAX_PACKAGE_PRICE && newPkg2Price <= MAX_PACKAGE_PRICE) {
              const newPkg1Weight = pkg1.totalWeight - item1.weight + item2.weight;
              const newPkg2Weight = pkg2.totalWeight - item2.weight + item1.weight;
              
              const oldWeightDiff = Math.abs(pkg1.totalWeight - pkg2.totalWeight);
              const newWeightDiff = Math.abs(newPkg1Weight - newPkg2Weight);
              
              // Perform swap if it improves weight balance
              if (newWeightDiff < oldWeightDiff) {
                pkg1.items[item1Idx] = item2;
                pkg2.items[item2Idx] = item1;
                
                pkg1.totalWeight = newPkg1Weight;
                pkg2.totalWeight = newPkg2Weight;
                pkg1.totalPrice = newPkg1Price;
                pkg2.totalPrice = newPkg2Price;
                
                improved = true;
              }
            }
          }
        }
      }
    }
  }
};