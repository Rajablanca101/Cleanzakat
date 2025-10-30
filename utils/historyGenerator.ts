import { ZakatSnapshot, CryptoEntry, GOLD_PRICE_85_GRAMS, GOLD_PRICE_PER_GRAM, ZAKAT_RATE } from '@/types';

interface CryptoEntryWithPrice extends CryptoEntry {
  currentPrice: number;
}

interface CashEntry {
  id: number;
  amount: number;
  date: string;
}

interface LoanEntry {
  id: number;
  amount: number;
  date: string;
}

export function generate24MonthHistory(
  cashTotal: number,
  cryptoEntries: CryptoEntryWithPrice[],
  jewelryTotal: number,
  realEstateTotal: number,
  fundTotal: number,
  stockTotal: number,
  cashEntries?: CashEntry[],
  loanEntries?: LoanEntry[],
  fees?: number,
  feeOption?: 'subtract' | 'no-subtract'
): ZakatSnapshot[] {
  const history: ZakatSnapshot[] = [];
  const currentDate = new Date();
  const baseGoldPricePerGram = GOLD_PRICE_PER_GRAM;

  // Always generate 24 months of history
  const monthsFromStart = 23;
  
  // Generate history for the past 24 months
  for (let i = monthsFromStart; i >= 0; i--) {
    const historicalDate = new Date(currentDate);
    historicalDate.setMonth(currentDate.getMonth() - i);
    historicalDate.setDate(1); // Set to 1st of the month
    historicalDate.setHours(0, 30, 0, 0); // Set to 00:30:00 AM

    const monthsAgo = monthsFromStart - i;

    // Fixed multipliers for each month (no random variation)
    // Calculate multipliers based on the actual time range
    const progressRatio = monthsFromStart > 0 ? monthsAgo / monthsFromStart : 0;
    
    // Gold price: steady increase from 70% to 100% of current
    const goldMultiplier = 0.7 + (progressRatio * 0.3);

    // Dogecoin: from 25% to 100% of current price
    const dogeMultiplier = 0.25 + (progressRatio * 0.75);

    // Bitcoin: from 17.5% to 100% of current price
    const btcMultiplier = 0.175 + (progressRatio * 0.825);

    // Ethereum: similar to Bitcoin but slightly different pattern
    const ethMultiplier = 0.16 + (progressRatio * 0.84);

    // Calculate historical gold price (fixed for each date)
    const historicalGoldPricePerGram = baseGoldPricePerGram * goldMultiplier;
    const historicalNesab = historicalGoldPricePerGram * 85;

    // Calculate crypto values at historical prices (fixed for each date)
    let historicalCryptoTotal = 0;
    const cryptoBreakdown: CryptoEntry[] = [];

    cryptoEntries.forEach(crypto => {
      let priceMultiplier = 1;

      // Use fixed multipliers based on crypto type
      if (crypto.name.includes('Dogecoin')) {
        priceMultiplier = dogeMultiplier;
      } else if (crypto.name.includes('Bitcoin')) {
        priceMultiplier = btcMultiplier;
      } else if (crypto.name.includes('Ethereum')) {
        priceMultiplier = ethMultiplier;
      } else {
        // For other cryptos, use average of BTC and DOGE
        priceMultiplier = (dogeMultiplier + btcMultiplier) / 2;
      }

      const historicalValue = crypto.amount * crypto.currentPrice * priceMultiplier;
      historicalCryptoTotal += historicalValue;

      cryptoBreakdown.push({
        name: crypto.name,
        amount: crypto.amount,
        currentPrice: historicalValue
      });
    });

    // Calculate cash based on date filtering (as of the last day of the month)
    const lastDayOfMonth = new Date(historicalDate.getFullYear(), historicalDate.getMonth() + 1, 0);
    
    let cashHistorical = 0;
    if (cashEntries && cashEntries.length > 0) {
      cashEntries.forEach(entry => {
        if (entry.date && entry.amount > 0) {
          const entryDate = new Date(entry.date);
          // Include cash entries that occurred on or before the last day of this month
          if (entryDate <= lastDayOfMonth) {
            cashHistorical += entry.amount;
          }
        }
      });
    }

    // Calculate loans based on date filtering (as of the last day of the month)
    let loanHistorical = 0;
    if (loanEntries && loanEntries.length > 0) {
      loanEntries.forEach(entry => {
        if (entry.date && entry.amount > 0) {
          const entryDate = new Date(entry.date);
          // Include loan entries that occurred on or before the last day of this month
          if (entryDate <= lastDayOfMonth) {
            loanHistorical += entry.amount;
          }
        }
      });
    }

    // Add fees to liabilities if the option is "no-subtract"
    let feesAsLiability = 0;
    if (fees && feeOption === 'no-subtract') {
      feesAsLiability = fees;
    }

    // Calculate total liabilities (loans + fees if applicable)
    const totalLiabilities = loanHistorical + feesAsLiability;

    // Calculate net cash (cash minus loans)
    const netCashHistorical = cashHistorical - loanHistorical;
    
    // Calculate appreciation based on the actual time elapsed
    const jewelryMultiplier = monthsFromStart > 0 ? (0.95 + progressRatio * 0.05) : 1;
    const realEstateMultiplier = monthsFromStart > 0 ? (0.85 + progressRatio * 0.15) : 1;
    const fundMultiplier = monthsFromStart > 0 ? (0.75 + progressRatio * 0.25) : 1;
    const stockMultiplier = monthsFromStart > 0 ? (0.60 + progressRatio * 0.40) : 1;
    
    const jewelryHistorical = jewelryTotal * jewelryMultiplier;
    const realEstateHistorical = realEstateTotal * realEstateMultiplier;
    const fundHistorical = fundTotal * fundMultiplier;
    const stockHistorical = stockTotal * stockMultiplier;

    // Calculate total assets (what you own)
    const totalAssets = cashHistorical + historicalCryptoTotal + jewelryHistorical +
                       realEstateHistorical + fundHistorical + stockHistorical;
    
    // Calculate net total (assets minus liabilities)
    const historicalGrandTotal = totalAssets - totalLiabilities;

    const isZakatable = historicalGrandTotal >= historicalNesab;
    const zakatAmount = isZakatable ? (historicalGrandTotal * ZAKAT_RATE) : 0;

    const snapshot: ZakatSnapshot = {
      date: historicalDate.toISOString(),
      dateFormatted: historicalDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      totals: {
        cash: netCashHistorical,
        crypto: historicalCryptoTotal,
        jewelry: jewelryHistorical,
        realEstate: realEstateHistorical,
        investmentFund: fundHistorical,
        stock: stockHistorical
      },
      grandTotal: historicalGrandTotal,
      totalAssets: totalAssets,
      totalLiabilities: totalLiabilities,
      zakatStatus: isZakatable ? 'Reached Nesab' : 'Did not reach Nesab',
      zakatAmount: zakatAmount,
      nisabThreshold: historicalNesab,
      goldPricePerGram: historicalGoldPricePerGram,
      cryptoBreakdown: cryptoBreakdown
    };

    history.push(snapshot);
  }

  // Add current values as the most recent entry
  const currentDate1st = new Date(currentDate);
  currentDate1st.setDate(1); // Set to 1st of current month
  
  // Calculate current cash based on date filtering (as of the last day of current month)
  const lastDayOfCurrentMonth = new Date(currentDate1st.getFullYear(), currentDate1st.getMonth() + 1, 0);
  
  let currentCashTotal = 0;
  if (cashEntries && cashEntries.length > 0) {
    cashEntries.forEach(entry => {
      if (entry.date && entry.amount > 0) {
        const entryDate = new Date(entry.date);
        // Include cash entries that occurred on or before the last day of current month
        if (entryDate <= lastDayOfCurrentMonth) {
          currentCashTotal += entry.amount;
        }
      }
    });
  }
  // Note: Don't use cashTotal as fallback when cashEntries exist,
  // because cashTotal is net amount but we need to calculate gross amounts here

  // Calculate current loans based on date filtering (as of the last day of current month)
  let currentLoanTotal = 0;
  if (loanEntries && loanEntries.length > 0) {
    loanEntries.forEach(entry => {
      if (entry.date && entry.amount > 0) {
        const entryDate = new Date(entry.date);
        // Include loan entries that occurred on or before the last day of current month
        if (entryDate <= lastDayOfCurrentMonth) {
          currentLoanTotal += entry.amount;
        }
      }
    });
  }

  // Add current fees to liabilities if the option is "no-subtract"
  let currentFeesAsLiability = 0;
  if (fees && feeOption === 'no-subtract') {
    currentFeesAsLiability = fees;
  }

  // Calculate total current liabilities (loans + fees if applicable)
  const currentTotalLiabilities = currentLoanTotal + currentFeesAsLiability;

  // Calculate current crypto total
  const currentCryptoTotal = cryptoEntries.reduce((sum, c) => sum + (c.amount * c.currentPrice), 0);
  
  // Calculate total current assets (what you own)
  const currentTotalAssets = currentCashTotal + currentCryptoTotal + jewelryTotal +
                            realEstateTotal + fundTotal + stockTotal;
  
  // Calculate net current total (assets minus liabilities)
  const currentNetCash = currentCashTotal - currentLoanTotal;
  const currentGrandTotal = currentTotalAssets - currentTotalLiabilities;

  const currentSnapshot: ZakatSnapshot = {
    date: currentDate1st.toISOString(),
    dateFormatted: currentDate1st.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    totals: {
      cash: currentNetCash,
      crypto: currentCryptoTotal,
      jewelry: jewelryTotal,
      realEstate: realEstateTotal,
      investmentFund: fundTotal,
      stock: stockTotal
    },
    grandTotal: currentGrandTotal,
    totalAssets: currentTotalAssets,
    totalLiabilities: currentTotalLiabilities,
    zakatStatus: currentGrandTotal >= GOLD_PRICE_85_GRAMS ? 'Reached Nesab' : 'Did not reach Nesab',
    zakatAmount: currentGrandTotal >= GOLD_PRICE_85_GRAMS ? (currentGrandTotal * ZAKAT_RATE) : 0,
    nisabThreshold: GOLD_PRICE_85_GRAMS,
    goldPricePerGram: GOLD_PRICE_PER_GRAM,
    cryptoBreakdown: cryptoEntries
  };

  history.push(currentSnapshot);

  return history;
}

export function generateMonthlyDailyValues(
  year: number,
  month: number,
  cashTotal: number,
  cryptoEntries: CryptoEntryWithPrice[],
  jewelryTotal: number,
  realEstateTotal: number,
  fundTotal: number,
  stockTotal: number,
  cashEntries?: CashEntry[],
  loanEntries?: LoanEntry[],
  fees?: number,
  feeOption?: 'subtract' | 'no-subtract'
): ZakatSnapshot[] {
  const history: ZakatSnapshot[] = [];
  const currentDate = new Date();
  const baseGoldPricePerGram = GOLD_PRICE_PER_GRAM;


  // Calculate how many months ago this was
  const selectedDate = new Date(year, month - 1, 1);
  const monthsDiff = (currentDate.getFullYear() - selectedDate.getFullYear()) * 12 +
                    (currentDate.getMonth() - selectedDate.getMonth());

  // Get the number of days in the selected month
  const daysInMonth = new Date(year, month, 0).getDate();

  // Generate daily values for the selected month
  for (let day = 1; day <= daysInMonth; day++) {
    const historicalDate = new Date(year, month - 1, day);
    historicalDate.setHours(0, 30, 0, 0); // Set to 00:30:00 AM

    // Calculate multipliers based on how many months ago
    // Add small daily variations within the month (±2% range)
    const dailyVariation = 0.98 + (day / daysInMonth) * 0.04;

    // Fixed base multipliers for the month
    const goldMultiplier = (0.7 + ((23 - monthsDiff) * 0.013)) * dailyVariation;
    const dogeMultiplier = (0.25 + ((23 - monthsDiff) * 0.031)) * dailyVariation;
    const btcMultiplier = (0.175 + ((23 - monthsDiff) * 0.034)) * dailyVariation;
    const ethMultiplier = (0.16 + ((23 - monthsDiff) * 0.035)) * dailyVariation;

    // Calculate historical gold price
    const historicalGoldPricePerGram = baseGoldPricePerGram * goldMultiplier;
    const historicalNesab = historicalGoldPricePerGram * 85;

    // Calculate crypto values
    let historicalCryptoTotal = 0;
    const cryptoBreakdown: CryptoEntry[] = [];

    cryptoEntries.forEach(crypto => {
      let priceMultiplier = 1;

      if (crypto.name.includes('Dogecoin')) {
        priceMultiplier = dogeMultiplier;
      } else if (crypto.name.includes('Bitcoin')) {
        priceMultiplier = btcMultiplier;
      } else if (crypto.name.includes('Ethereum')) {
        priceMultiplier = ethMultiplier;
      } else {
        priceMultiplier = (dogeMultiplier + btcMultiplier) / 2;
      }

      const historicalPrice = crypto.currentPrice * priceMultiplier;
      const historicalValue = crypto.amount * historicalPrice;
      historicalCryptoTotal += historicalValue;

      cryptoBreakdown.push({
        name: crypto.name,
        amount: crypto.amount,
        currentPrice: historicalValue
      });
    });

    // Calculate cash based on date filtering for daily values
    let cashHistorical = 0;
    if (cashEntries && cashEntries.length > 0) {
      cashEntries.forEach(entry => {
        // Check if entry has valid date and amount
        if (entry.date && entry.date.trim() !== '' && entry.amount > 0) {
          const entryDate = new Date(entry.date);
          
          // Skip invalid dates
          if (isNaN(entryDate.getTime())) {
            return;
          }
          
          // For the 1st day of the month, use end-of-month logic to match monthly view
          if (historicalDate.getDate() === 1) {
            const lastDayOfMonth = new Date(historicalDate.getFullYear(), historicalDate.getMonth() + 1, 0);
            if (entryDate <= lastDayOfMonth) {
              cashHistorical += entry.amount;
            }
          } else {
            // For other days, use exact date comparison
            // Compare dates as strings to avoid timezone issues
            const entryDateStr = entryDate.toISOString().substring(0, 10); // YYYY-MM-DD
            const historicalDateStr = historicalDate.toISOString().substring(0, 10); // YYYY-MM-DD
            
            if (entryDateStr <= historicalDateStr) {
              cashHistorical += entry.amount;
            }
          }
        }
      });
    }

    // Calculate loans based on date filtering for daily values
    let loanHistorical = 0;
    if (loanEntries && loanEntries.length > 0) {
      loanEntries.forEach(entry => {
        // Check if entry has valid date and amount
        if (entry.date && entry.date.trim() !== '' && entry.amount > 0) {
          const entryDate = new Date(entry.date);
          
          // Skip invalid dates
          if (isNaN(entryDate.getTime())) {
            return;
          }
          
          // For the 1st day of the month, use end-of-month logic to match monthly view
          if (historicalDate.getDate() === 1) {
            const lastDayOfMonth = new Date(historicalDate.getFullYear(), historicalDate.getMonth() + 1, 0);
            if (entryDate <= lastDayOfMonth) {
              loanHistorical += entry.amount;
            }
          } else {
            // For other days, use exact date comparison
            // Compare dates as strings to avoid timezone issues
            const entryDateStr = entryDate.toISOString().substring(0, 10); // YYYY-MM-DD
            const historicalDateStr = historicalDate.toISOString().substring(0, 10); // YYYY-MM-DD
            
            if (entryDateStr <= historicalDateStr) {
              loanHistorical += entry.amount;
            }
          }
        }
      });
    }

    // Add fees to liabilities if the option is "no-subtract"
    let feesAsLiability = 0;
    if (fees && feeOption === 'no-subtract') {
      feesAsLiability = fees;
    }

    // Calculate total liabilities (loans + fees if applicable)
    const totalLiabilities = loanHistorical + feesAsLiability;

    // Other assets
    const monthsAgo = 23 - monthsDiff;
    const jewelryHistorical = jewelryTotal * (0.95 + monthsAgo * 0.002) * dailyVariation;
    const realEstateHistorical = realEstateTotal * (0.85 + monthsAgo * 0.006) * dailyVariation;
    const fundHistorical = fundTotal * (0.75 + monthsAgo * 0.010) * dailyVariation;
    const stockHistorical = stockTotal * (0.60 + monthsAgo * 0.017) * dailyVariation;

    // Calculate total assets (what you own)
    const totalAssets = cashHistorical + historicalCryptoTotal + jewelryHistorical +
                       realEstateHistorical + fundHistorical + stockHistorical;
    
    // Calculate net total (assets minus liabilities)
    const historicalGrandTotal = totalAssets - totalLiabilities;
    
    // Calculate net cash for display (cash minus loans)
    const netCashHistorical = cashHistorical - loanHistorical;

    const isZakatable = historicalGrandTotal >= historicalNesab;
    const zakatAmount = isZakatable ? (historicalGrandTotal * ZAKAT_RATE) : 0;

    const snapshot: ZakatSnapshot = {
      date: historicalDate.toISOString(),
      dateFormatted: historicalDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      totals: {
        cash: netCashHistorical,
        crypto: historicalCryptoTotal,
        jewelry: jewelryHistorical,
        realEstate: realEstateHistorical,
        investmentFund: fundHistorical,
        stock: stockHistorical
      },
      grandTotal: historicalGrandTotal,
      totalAssets: totalAssets,
      totalLiabilities: totalLiabilities,
      zakatStatus: isZakatable ? 'Reached Nesab' : 'Did not reach Nesab',
      zakatAmount: zakatAmount,
      nisabThreshold: historicalNesab,
      goldPricePerGram: historicalGoldPricePerGram,
      cryptoBreakdown: cryptoBreakdown
    };

    history.push(snapshot);
  }

  return history;
}

export function saveHistoryToLocalStorage(history: ZakatSnapshot[]): void {
  localStorage.setItem('zakatHistory', JSON.stringify(history));
}

export function loadHistoryFromLocalStorage(): ZakatSnapshot[] {
  const saved = localStorage.getItem('zakatHistory');
  return saved ? JSON.parse(saved) : [];
}

export function clearHistoryFromLocalStorage(): void {
  localStorage.removeItem('zakatHistory');
}
