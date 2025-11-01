/**
 * Utility functions to check Zakat eligibility based on 365-day holding period
 */

/**
 * Check if a date is at least 365 days old from today
 */
export function isEligibleFor365Days(dateString: string): boolean {
  if (!dateString || dateString.trim() === '') {
    return false;
  }
  
  const assetDate = new Date(dateString);
  const today = new Date();
  
  // Calculate the difference in milliseconds
  const diffInMs = today.getTime() - assetDate.getTime();
  
  // Convert to days (365 days = 365 * 24 * 60 * 60 * 1000 milliseconds)
  const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
  
  return diffInDays >= 365;
}

/**
 * Check if cash entries are eligible based on 365-day holding period
 * Also handles loan deductions
 */
export function getEligibleCashTotal(
  cashEntries: Array<{amount: number, date: string}>, 
  loanEntries: Array<{amount: number, date: string}> = []
): number {
  if (!cashEntries || cashEntries.length === 0) {
    return 0;
  }
  
  // Calculate eligible cash (held for 365+ days)
  const eligibleCash = cashEntries.reduce((total, entry) => {
    if (entry.amount > 0 && isEligibleFor365Days(entry.date)) {
      return total + entry.amount;
    }
    return total;
  }, 0);
  
  // Calculate total loans (all loans reduce the cash total regardless of when borrowed)
  const totalLoans = loanEntries.reduce((total, entry) => {
    return total + (entry.amount || 0);
  }, 0);
  
  // Return net cash (eligible cash minus all loans)
  return Math.max(0, eligibleCash - totalLoans);
}

/**
 * Check if crypto entries are eligible based on 365-day holding period
 */
export function getEligibleCryptoTotal(cryptoEntries: Array<{amount: number, currentPrice: number, date: string}>, cryptoFees: number = 0): number {
  if (!cryptoEntries || cryptoEntries.length === 0) {
    return 0;
  }
  
  const grossTotal = cryptoEntries.reduce((total, entry) => {
    if (entry.amount > 0 && isEligibleFor365Days(entry.date)) {
      return total + (entry.amount * entry.currentPrice);
    }
    return total;
  }, 0);
  
  // Subtract crypto fees from the gross total
  return Math.max(0, grossTotal - cryptoFees);
}

/**
 * Check if jewelry is eligible based on 365-day holding period
 */
export function getEligibleJewelryTotal(jewelryValue: number, jewelryDate: string): number {
  if (jewelryValue > 0 && isEligibleFor365Days(jewelryDate)) {
    return jewelryValue;
  }
  return 0;
}

/**
 * Check if real estate entries are eligible based on 365-day holding period
 */
export function getEligibleRealEstateTotal(realEstateEntries: Array<{
  value: number, 
  date: string, 
  option: string | null,
  fees?: number,
  monthlyRent?: number,
  monthlyRentDate?: string,
  rentFees?: number,
  generatesRent?: boolean
}>): number {
  if (!realEstateEntries || realEstateEntries.length === 0) {
    return 0;
  }
  
  return realEstateEntries.reduce((total, entry) => {
    // Only include 'hardship' (investment) properties for Zakat
    if (entry.option === 'hardship' && entry.value > 0 && isEligibleFor365Days(entry.date)) {
      const netPropertyValue = entry.value - (entry.fees || 0);
      // Add monthly rent starting from property acquisition date
      let netRentValue = 0;
      if (entry.generatesRent && entry.monthlyRent) {
        // Use property acquisition date as rent start date
        const propertyDate = new Date(entry.date);
        const propertyAcquisitionMonth = new Date(propertyDate.getFullYear(), propertyDate.getMonth(), 1);
        const today = new Date();
        const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        
        // Only add this month's rent if current month is at or after the property acquisition month
        if (currentMonth >= propertyAcquisitionMonth) {
          netRentValue = entry.monthlyRent || 0;
        }
      }
      return total + netPropertyValue + netRentValue;
    }
    return total;
  }, 0);
}

/**
 * Check if investment fund is eligible based on 365-day holding period
 */
export function getEligibleFundTotal(fundValue: number, fundDate: string, option: string): number {
  // Only voluntary and paperwork options are zakatable
  if ((option === 'voluntary' || option === 'paperwork') && fundValue > 0 && isEligibleFor365Days(fundDate)) {
    return fundValue;
  }
  return 0;
}

/**
 * Check if stock is eligible based on 365-day holding period
 */
export function getEligibleStockTotal(stockValue: number, stockDate: string, option: string): number {
  // Only daily trading option is zakatable
  if (option === 'daily' && stockValue > 0 && isEligibleFor365Days(stockDate)) {
    return stockValue;
  }
  return 0;
}

/**
 * Calculate the minimum amount that has been continuously owned for 365 days
 * This represents the lowest balance over the past 365 days
 */
export function getMinimumContinuousOwnership(
  cashEntries: Array<{amount: number, date: string}>,
  loanEntries: Array<{amount: number, date: string}> = [],
  cryptoEntries: Array<{amount: number, currentPrice: number, date: string}> = [],
  jewelryValue: number = 0,
  jewelryDate: string = '',
  realEstateEntries: Array<{value: number, date: string, option: string | null, fees?: number, monthlyRent?: number, rentFees?: number, generatesRent?: boolean}> = [],
  fundValue: number = 0,
  fundDate: string = '',
  fundOption: string = '',
  stockValue: number = 0,
  stockDate: string = '',
  stockOption: string = ''
): number {
  const today = new Date();
  const oneYearAgo = new Date(today.getTime() - (365 * 24 * 60 * 60 * 1000));
  
  // Create timeline of all asset changes over the past 365 days
  const timeline: Array<{date: Date, cashChange: number, cryptoChange: number, jewelryChange: number, realEstateChange: number, fundChange: number, stockChange: number}> = [];
  
  // Add cash entries
  cashEntries.forEach(entry => {
    const entryDate = new Date(entry.date);
    if (entryDate >= oneYearAgo && entryDate <= today) {
      timeline.push({
        date: entryDate,
        cashChange: entry.amount,
        cryptoChange: 0,
        jewelryChange: 0,
        realEstateChange: 0,
        fundChange: 0,
        stockChange: 0
      });
    }
  });
  
  // Add loan entries (negative cash)
  loanEntries.forEach(entry => {
    const entryDate = new Date(entry.date);
    if (entryDate >= oneYearAgo && entryDate <= today) {
      timeline.push({
        date: entryDate,
        cashChange: -entry.amount,
        cryptoChange: 0,
        jewelryChange: 0,
        realEstateChange: 0,
        fundChange: 0,
        stockChange: 0
      });
    }
  });
  
  // Add crypto entries
  cryptoEntries.forEach(entry => {
    const entryDate = new Date(entry.date);
    if (entryDate >= oneYearAgo && entryDate <= today) {
      timeline.push({
        date: entryDate,
        cashChange: 0,
        cryptoChange: entry.amount * entry.currentPrice,
        jewelryChange: 0,
        realEstateChange: 0,
        fundChange: 0,
        stockChange: 0
      });
    }
  });
  
  // Add jewelry if date is within range and it's zakatable
  if (jewelryValue > 0 && jewelryDate) {
    const jewelryEntryDate = new Date(jewelryDate);
    if (jewelryEntryDate >= oneYearAgo && jewelryEntryDate <= today) {
      timeline.push({
        date: jewelryEntryDate,
        cashChange: 0,
        cryptoChange: 0,
        jewelryChange: jewelryValue,
        realEstateChange: 0,
        fundChange: 0,
        stockChange: 0
      });
    }
  }
  
  // Add real estate entries (only hardship/investment properties)
  realEstateEntries.forEach(entry => {
    if (entry.option === 'hardship' && entry.value > 0 && entry.date) {
      const entryDate = new Date(entry.date);
      if (entryDate >= oneYearAgo && entryDate <= today) {
        // Add monthly rent for eligibility check starting from property acquisition
        let rentValue = 0;
        if (entry.generatesRent && entry.monthlyRent) {
          // Use property acquisition date as rent start date
          const propertyDate = new Date(entry.date);
          const propertyAcquisitionMonth = new Date(propertyDate.getFullYear(), propertyDate.getMonth(), 1);
          const checkDate = new Date(entry.date);
          checkDate.setFullYear(checkDate.getFullYear() + 1); // 365 days later
          const checkMonth = new Date(checkDate.getFullYear(), checkDate.getMonth(), 1);
          
          // Only add this month's rent if check month is at or after the property acquisition month
          if (checkMonth >= propertyAcquisitionMonth) {
            rentValue = entry.monthlyRent || 0;
          }
        }
        const netValue = entry.value - (entry.fees || 0) + rentValue;
        timeline.push({
          date: entryDate,
          cashChange: 0,
          cryptoChange: 0,
          jewelryChange: 0,
          realEstateChange: netValue,
          fundChange: 0,
          stockChange: 0
        });
      }
    }
  });
  
  // Add fund if zakatable
  if (fundValue > 0 && fundDate && (fundOption === 'voluntary' || fundOption === 'paperwork')) {
    const fundEntryDate = new Date(fundDate);
    if (fundEntryDate >= oneYearAgo && fundEntryDate <= today) {
      timeline.push({
        date: fundEntryDate,
        cashChange: 0,
        cryptoChange: 0,
        jewelryChange: 0,
        realEstateChange: 0,
        fundChange: fundValue,
        stockChange: 0
      });
    }
  }
  
  // Add stock if zakatable (daily trading)
  if (stockValue > 0 && stockDate && stockOption === 'daily') {
    const stockEntryDate = new Date(stockDate);
    if (stockEntryDate >= oneYearAgo && stockEntryDate <= today) {
      timeline.push({
        date: stockEntryDate,
        cashChange: 0,
        cryptoChange: 0,
        jewelryChange: 0,
        realEstateChange: 0,
        fundChange: 0,
        stockChange: stockValue
      });
    }
  }
  
  // Sort timeline by date
  timeline.sort((a, b) => a.date.getTime() - b.date.getTime());
  
  // Calculate running totals and find minimum
  let runningCash = 0;
  let runningCrypto = 0;
  let runningJewelry = 0;
  let runningRealEstate = 0;
  let runningFund = 0;
  let runningStock = 0;
  let minimumTotal = 0;
  
  // If we have no timeline entries, check current values that were acquired before one year ago
  if (timeline.length === 0) {
    // Check each asset type to see if it was acquired more than 365 days ago
    let total = 0;
    
    // Cash entries older than 365 days
    const oldCashTotal = cashEntries.reduce((sum, entry) => {
      const entryDate = new Date(entry.date);
      return entryDate < oneYearAgo ? sum + entry.amount : sum;
    }, 0);
    
    const oldLoanTotal = loanEntries.reduce((sum, entry) => {
      const entryDate = new Date(entry.date);
      return entryDate < oneYearAgo ? sum + entry.amount : sum;
    }, 0);
    
    total += Math.max(0, oldCashTotal - oldLoanTotal);
    
    // Add other assets if they're old enough
    if (jewelryValue > 0 && jewelryDate && new Date(jewelryDate) < oneYearAgo) {
      total += jewelryValue;
    }
    
    // Add old crypto
    cryptoEntries.forEach(entry => {
      if (new Date(entry.date) < oneYearAgo) {
        total += entry.amount * entry.currentPrice;
      }
    });
    
    // Add old real estate
    realEstateEntries.forEach(entry => {
      if (entry.option === 'hardship' && entry.value > 0 && entry.date && new Date(entry.date) < oneYearAgo) {
        // Add monthly rent for eligibility check starting from property acquisition
        let rentValue = 0;
        if (entry.generatesRent && entry.monthlyRent) {
          // Use property acquisition date as rent start date
          const propertyDate = new Date(entry.date);
          const propertyAcquisitionMonth = new Date(propertyDate.getFullYear(), propertyDate.getMonth(), 1);
          const checkDate = new Date(entry.date);
          checkDate.setFullYear(checkDate.getFullYear() + 1); // 365 days later
          const checkMonth = new Date(checkDate.getFullYear(), checkDate.getMonth(), 1);
          
          // Only add this month's rent if check month is at or after the property acquisition month
          if (checkMonth >= propertyAcquisitionMonth) {
            rentValue = entry.monthlyRent || 0;
          }
        }
        const netValue = entry.value - (entry.fees || 0) + rentValue;
        total += netValue;
      }
    });
    
    // Add old fund
    if (fundValue > 0 && fundDate && (fundOption === 'voluntary' || fundOption === 'paperwork') && new Date(fundDate) < oneYearAgo) {
      total += fundValue;
    }
    
    // Add old stock
    if (stockValue > 0 && stockDate && stockOption === 'daily' && new Date(stockDate) < oneYearAgo) {
      total += stockValue;
    }
    
    return total;
  }
  
  // Process timeline to find minimum balance
  for (const entry of timeline) {
    runningCash += entry.cashChange;
    runningCrypto += entry.cryptoChange;
    runningJewelry += entry.jewelryChange;
    runningRealEstate += entry.realEstateChange;
    runningFund += entry.fundChange;
    runningStock += entry.stockChange;
    
    const currentTotal = runningCash + runningCrypto + runningJewelry + runningRealEstate + runningFund + runningStock;
    
    // Only consider this balance if it's been 365 days since this date
    const daysSinceEntry = (today.getTime() - entry.date.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceEntry >= 365) {
      minimumTotal = Math.min(minimumTotal, currentTotal);
    }
  }
  
  return Math.max(0, minimumTotal);
}

/**
 * Get days remaining until an asset becomes eligible for Zakat
 */
export function getDaysUntilEligible(dateString: string): number {
  if (!dateString || dateString.trim() === '') {
    return 365;
  }
  
  const assetDate = new Date(dateString);
  const today = new Date();
  
  // Calculate the difference in milliseconds
  const diffInMs = today.getTime() - assetDate.getTime();
  
  // Convert to days
  const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
  
  if (diffInDays >= 365) {
    return 0; // Already eligible
  }
  
  return Math.ceil(365 - diffInDays);
}