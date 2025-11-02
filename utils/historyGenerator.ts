import { ZakatSnapshot, CryptoEntry, GOLD_PRICE_85_GRAMS, GOLD_PRICE_PER_GRAM, ZAKAT_RATE } from '@/types';

interface CryptoEntryWithPrice extends CryptoEntry {
  currentPrice: number;
  date: string;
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

interface PropertyEntry {
  value: number;
  estimatedTax: number;
  equity: number;
  date: string;
  option: string | null;
  fees?: number;
  monthlyRent?: number;
  monthlyRentDate?: string;
  rentFees?: number;
  generatesRent?: boolean;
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
  feeOption?: 'subtract' | 'no-subtract',
  cryptoFees?: number,
  jewelryFees?: number,
  fundFees?: number,
  stockFees?: number,
  realEstateEntries?: PropertyEntry[],
  jewelryData?: {value: number, date: string, option: string},
  fundData?: {value: number, date: string, option: string},
  stockData?: {value: number, date: string, option: string},
  peopleOweMeTotal?: number,
  iOweThemTotal?: number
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

    // Don't generate entries for dates after today
    if (historicalDate > currentDate) {
      continue;
    }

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

    // Calculate the last day of this historical month (needed for date filtering)
    const lastDayOfMonth = new Date(historicalDate.getFullYear(), historicalDate.getMonth() + 1, 0);

    // Calculate crypto values at historical prices (showing price changes over time)
    // Only include crypto entries where the investment date is on or before the last day of this month
    let historicalCryptoTotal = 0;
    const cryptoBreakdown: CryptoEntry[] = [];

    cryptoEntries.forEach(crypto => {
      // Check if this crypto entry's date is on or before the last day of this historical month
      if (crypto.date && crypto.date.trim() !== '') {
        const cryptoDate = new Date(crypto.date);
        if (cryptoDate <= lastDayOfMonth) {
          let priceMultiplier = 1;

          // Use fixed multipliers based on crypto type to show historical prices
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
        }
      }
    });

    // Calculate cash based on date filtering (as of the last day of the month)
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

    // Only include fees and crypto fees for the current month (not historical months)
    const isCurrentMonth = (historicalDate.getFullYear() === currentDate.getFullYear() &&
                            historicalDate.getMonth() === currentDate.getMonth());

    // Add fees to liabilities if the option is "no-subtract" and it's current month
    let feesAsLiability = 0;
    if (fees && feeOption === 'no-subtract' && isCurrentMonth) {
      feesAsLiability = fees;
    }

    // Add crypto fees to liabilities (only for current month)
    const cryptoFeesAsLiability = isCurrentMonth ? (cryptoFees || 0) : 0;

    // Add jewelry fees to liabilities (only for current month)
    const jewelryFeesAsLiability = isCurrentMonth ? (jewelryFees || 0) : 0;

    // Add fund and stock fees to liabilities (only for current month)
    const fundFeesAsLiability = isCurrentMonth ? (fundFees || 0) : 0;
    const stockFeesAsLiability = isCurrentMonth ? (stockFees || 0) : 0;

    // Calculate total liabilities (loans + fees if applicable + crypto fees + jewelry fees + fund fees + stock fees)
    const totalLiabilities = loanHistorical + feesAsLiability + cryptoFeesAsLiability + jewelryFeesAsLiability + fundFeesAsLiability + stockFeesAsLiability;

    // Calculate net cash (cash minus loans)
    const netCashHistorical = cashHistorical - loanHistorical;
    
    // Calculate jewelry value based on acquisition date
    let jewelryHistorical = 0;
    if (jewelryData && jewelryData.date && jewelryData.value > 0) {
      const jewelryDate = new Date(jewelryData.date);
      if (jewelryDate <= lastDayOfMonth) {
        jewelryHistorical = jewelryData.value;
      }
    }

    // Calculate real estate value based on acquisition dates
    let realEstateHistorical = 0;
    if (realEstateEntries && realEstateEntries.length > 0) {
      realEstateEntries.forEach(entry => {
        if (entry.date && entry.equity > 0 && entry.option === 'hardship') {
          const propertyDate = new Date(entry.date);
          if (propertyDate <= lastDayOfMonth) {
            const netEquityValue = entry.equity - (entry.fees || 0);
            const netRentValue = entry.generatesRent ? (entry.monthlyRent || 0) : 0;
            realEstateHistorical += netEquityValue - netRentValue;
          }
        }
      });
    }

    // Calculate fund value based on acquisition date (only voluntary and paperwork)
    let fundHistorical = 0;
    if (fundData && fundData.date && fundData.value > 0 && (fundData.option === 'voluntary' || fundData.option === 'paperwork')) {
      const fundDate = new Date(fundData.date);
      if (fundDate <= lastDayOfMonth) {
        fundHistorical = fundData.value;
      }
    }

    // Calculate stock value based on acquisition date (only daily trading)
    let stockHistorical = 0;
    if (stockData && stockData.date && stockData.value > 0 && stockData.option === 'daily') {
      const stockDate = new Date(stockData.date);
      if (stockDate <= lastDayOfMonth) {
        stockHistorical = stockData.value;
      }
    }

    // Calculate total assets (what you own) - use today's values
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

  // Add current crypto fees to liabilities (always included)
  const currentCryptoFeesAsLiability = cryptoFees || 0;

  // Add current jewelry fees to liabilities (always included)
  const currentJewelryFeesAsLiability = jewelryFees || 0;

  // Add current fund and stock fees to liabilities (always included)
  const currentFundFeesAsLiability = fundFees || 0;
  const currentStockFeesAsLiability = stockFees || 0;

  // Calculate total current liabilities (loans + fees if applicable + crypto fees + jewelry fees + fund fees + stock fees)
  const currentTotalLiabilities = currentLoanTotal + currentFeesAsLiability + currentCryptoFeesAsLiability + currentJewelryFeesAsLiability + currentFundFeesAsLiability + currentStockFeesAsLiability;

  // Calculate current crypto total
  // Only include crypto entries where the investment date is on or before the last day of current month
  const currentCryptoTotal = cryptoEntries.reduce((sum, c) => {
    if (c.date && c.date.trim() !== '') {
      const cryptoDate = new Date(c.date);
      if (cryptoDate <= lastDayOfCurrentMonth) {
        return sum + (c.amount * c.currentPrice);
      }
    }
    return sum;
  }, 0);
  
  // Calculate current real estate value based on acquisition dates
  let currentRealEstateTotal = 0;
  if (realEstateEntries && realEstateEntries.length > 0) {
    realEstateEntries.forEach(entry => {
      if (entry.date && entry.equity > 0 && entry.option === 'hardship') {
        const propertyDate = new Date(entry.date);
        if (propertyDate <= lastDayOfCurrentMonth) {
          const netEquityValue = entry.equity - (entry.fees || 0);
          const netRentValue = entry.generatesRent ? (entry.monthlyRent || 0) : 0;
          currentRealEstateTotal += netEquityValue - netRentValue;
        }
      }
    });
  }

  // Calculate current jewelry value
  let currentJewelryTotal = 0;
  if (jewelryData && jewelryData.date && jewelryData.value > 0) {
    const jewelryDate = new Date(jewelryData.date);
    if (jewelryDate <= lastDayOfCurrentMonth) {
      currentJewelryTotal = jewelryData.value;
    }
  }

  // Calculate current fund value
  let currentFundTotal = 0;
  if (fundData && fundData.date && fundData.value > 0 && (fundData.option === 'voluntary' || fundData.option === 'paperwork')) {
    const fundDate = new Date(fundData.date);
    if (fundDate <= lastDayOfCurrentMonth) {
      currentFundTotal = fundData.value;
    }
  }

  // Calculate current stock value
  let currentStockTotal = 0;
  if (stockData && stockData.date && stockData.value > 0 && stockData.option === 'daily') {
    const stockDate = new Date(stockData.date);
    if (stockDate <= lastDayOfCurrentMonth) {
      currentStockTotal = stockData.value;
    }
  }

  // Calculate total current assets (what you own)
  const currentTotalAssets = currentCashTotal + currentCryptoTotal + currentJewelryTotal +
                            currentRealEstateTotal + currentFundTotal + currentStockTotal;
  
  // Calculate net current total (assets minus liabilities)
  const currentNetCash = currentCashTotal - currentLoanTotal;
  const currentGrandTotal = currentTotalAssets - currentTotalLiabilities;

  // Filter crypto entries to only include those on or before the last day of current month
  const currentCryptoBreakdown = cryptoEntries.filter(c => {
    if (c.date && c.date.trim() !== '') {
      const cryptoDate = new Date(c.date);
      return cryptoDate <= lastDayOfCurrentMonth;
    }
    return false;
  });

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
      jewelry: currentJewelryTotal,
      realEstate: currentRealEstateTotal,
      investmentFund: currentFundTotal,
      stock: currentStockTotal
    },
    grandTotal: currentGrandTotal,
    totalAssets: currentTotalAssets,
    totalLiabilities: currentTotalLiabilities,
    zakatStatus: currentGrandTotal >= GOLD_PRICE_85_GRAMS ? 'Reached Nesab' : 'Did not reach Nesab',
    zakatAmount: currentGrandTotal >= GOLD_PRICE_85_GRAMS ? (currentGrandTotal * ZAKAT_RATE) : 0,
    nisabThreshold: GOLD_PRICE_85_GRAMS,
    goldPricePerGram: GOLD_PRICE_PER_GRAM,
    cryptoBreakdown: currentCryptoBreakdown
  };

  history.push(currentSnapshot);

  return history;
}

export function generateFlexibleMonthHistory(
  numberOfMonths: number,
  cashTotal: number,
  cryptoEntries: CryptoEntryWithPrice[],
  jewelryTotal: number,
  realEstateTotal: number,
  fundTotal: number,
  stockTotal: number,
  cashEntries?: CashEntry[],
  loanEntries?: LoanEntry[],
  fees?: number,
  feeOption?: 'subtract' | 'no-subtract',
  cryptoFees?: number,
  jewelryFees?: number,
  fundFees?: number,
  stockFees?: number,
  realEstateEntries?: PropertyEntry[],
  jewelryData?: {value: number, date: string, option: string},
  fundData?: {value: number, date: string, option: string},
  stockData?: {value: number, date: string, option: string},
  peopleOweMeTotal?: number,
  iOweThemTotal?: number
): ZakatSnapshot[] {
  const history: ZakatSnapshot[] = [];
  const currentDate = new Date();
  const baseGoldPricePerGram = GOLD_PRICE_PER_GRAM;

  // Generate history for the specified number of months
  const monthsFromStart = numberOfMonths - 1;
  
  // Generate history for the past numberOfMonths months
  for (let i = monthsFromStart; i >= 0; i--) {
    const historicalDate = new Date(currentDate);
    historicalDate.setMonth(currentDate.getMonth() - i);
    historicalDate.setDate(1); // Set to 1st of the month
    historicalDate.setHours(0, 30, 0, 0); // Set to 00:30:00 AM

    // Don't generate entries for dates after today
    if (historicalDate > currentDate) {
      continue;
    }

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

    // Calculate the last day of this historical month (needed for date filtering)
    const lastDayOfMonth = new Date(historicalDate.getFullYear(), historicalDate.getMonth() + 1, 0);

    // Calculate crypto values at historical prices (showing price changes over time)
    // Only include crypto entries where the investment date is on or before the last day of this month
    let historicalCryptoTotal = 0;
    const cryptoBreakdown: CryptoEntry[] = [];

    cryptoEntries.forEach(crypto => {
      // Check if this crypto entry's date is on or before the last day of this historical month
      if (crypto.date && crypto.date.trim() !== '') {
        const cryptoDate = new Date(crypto.date);
        if (cryptoDate <= lastDayOfMonth) {
          let priceMultiplier = 1;

          // Use fixed multipliers based on crypto type to show historical prices
          if (crypto.name.includes('Dogecoin')) {
            priceMultiplier = dogeMultiplier;
          } else if (crypto.name.includes('Bitcoin')) {
            priceMultiplier = btcMultiplier;
          } else if (crypto.name.includes('Ethereum')) {
            priceMultiplier = ethMultiplier;
          }

          const historicalPrice = crypto.currentPrice * priceMultiplier;
          const entryValue = crypto.amount * historicalPrice;
          historicalCryptoTotal += entryValue;

          cryptoBreakdown.push({
            name: crypto.name,
            amount: crypto.amount,
            currentPrice: historicalPrice
          });
        }
      }
    });

    // Calculate historical cash total
    // Only include cash entries where the deposit date is on or before the last day of this month
    let historicalCashTotal = 0;
    if (cashEntries) {
      cashEntries.forEach(cash => {
        if (cash.date && cash.date.trim() !== '') {
          const cashDate = new Date(cash.date);
          if (cashDate <= lastDayOfMonth) {
            historicalCashTotal += cash.amount;
          }
        }
      });
    }

    // Calculate historical loan total
    // Only include loan entries where the borrowing date is on or before the last day of this month
    let historicalLoanTotal = 0;
    if (loanEntries) {
      loanEntries.forEach(loan => {
        if (loan.date && loan.date.trim() !== '') {
          const loanDate = new Date(loan.date);
          if (loanDate <= lastDayOfMonth) {
            historicalLoanTotal += loan.amount;
          }
        }
      });
    }

    // Calculate fee liability for this historical month (only if no-subtract option)
    const historicalFeeTotal = (feeOption === 'no-subtract') ? (fees || 0) : 0;

    // Calculate total liabilities for this historical month
    const historicalTotalLiabilities = historicalLoanTotal + historicalFeeTotal + 
                                      (cryptoFees || 0) + (jewelryFees || 0) + (fundFees || 0) + (stockFees || 0) +
                                      (iOweThemTotal || 0);

    // Calculate historical jewelry value
    let historicalJewelryTotal = 0;
    if (jewelryData && jewelryData.date && jewelryData.value > 0) {
      const jewelryDate = new Date(jewelryData.date);
      if (jewelryDate <= lastDayOfMonth) {
        historicalJewelryTotal = jewelryData.value;
      }
    }

    // Calculate historical real estate value
    let historicalRealEstateTotal = 0;
    if (realEstateEntries) {
      realEstateEntries.forEach(property => {
        if (property.date && property.option === 'hardship') {
          const propertyDate = new Date(property.date);
          if (propertyDate <= lastDayOfMonth) {
            historicalRealEstateTotal += property.equity - (property.fees || 0);
          }
        }
      });
    }

    // Calculate historical fund value
    let historicalFundTotal = 0;
    if (fundData && fundData.date && fundData.value > 0 && (fundData.option === 'voluntary' || fundData.option === 'paperwork')) {
      const fundDate = new Date(fundData.date);
      if (fundDate <= lastDayOfMonth) {
        historicalFundTotal = fundData.value;
      }
    }

    // Calculate historical stock value
    let historicalStockTotal = 0;
    if (stockData && stockData.date && stockData.value > 0 && stockData.option === 'daily') {
      const stockDate = new Date(stockData.date);
      if (stockDate <= lastDayOfMonth) {
        historicalStockTotal = stockData.value;
      }
    }

    // Calculate total historical assets (what you owned at that time)
    const historicalTotalAssets = historicalCashTotal + historicalCryptoTotal + historicalJewelryTotal +
                                historicalRealEstateTotal + historicalFundTotal + historicalStockTotal;
    
    // Calculate net historical total (assets minus liabilities)
    const historicalNetCash = historicalCashTotal - historicalLoanTotal;
    const historicalGrandTotal = historicalTotalAssets - historicalTotalLiabilities + (peopleOweMeTotal || 0);

    // Determine zakat status for this historical month
    const zakatReached = historicalGrandTotal >= historicalNesab;
    const zakatAmount = zakatReached ? historicalGrandTotal * ZAKAT_RATE : 0;

    const snapshot: ZakatSnapshot = {
      date: historicalDate.toISOString(),
      dateFormatted: historicalDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      totals: {
        cash: historicalNetCash,
        crypto: historicalCryptoTotal,
        jewelry: historicalJewelryTotal,
        realEstate: historicalRealEstateTotal,
        investmentFund: historicalFundTotal,
        stock: historicalStockTotal
      },
      grandTotal: historicalGrandTotal,
      totalAssets: historicalTotalAssets,
      totalLiabilities: historicalTotalLiabilities,
      zakatStatus: zakatReached ? 'Reached Nesab' : 'Did not reach Nesab',
      zakatAmount: zakatAmount,
      nisabThreshold: historicalNesab,
      goldPricePerGram: historicalGoldPricePerGram,
      cryptoBreakdown: cryptoBreakdown
    };

    history.push(snapshot);
  }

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
  feeOption?: 'subtract' | 'no-subtract',
  cryptoFees?: number,
  jewelryFees?: number,
  fundFees?: number,
  stockFees?: number,
  realEstateEntries?: PropertyEntry[],
  jewelryData?: {value: number, date: string, option: string},
  fundData?: {value: number, date: string, option: string},
  stockData?: {value: number, date: string, option: string},
  peopleOweMeTotal?: number,
  iOweThemTotal?: number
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

    // Don't generate entries for dates after today
    if (historicalDate > currentDate) {
      break;
    }

    // Calculate multipliers based on how many months ago
    // Add small daily variations within the month (±2% range)
    const dailyVariation = 0.98 + (day / daysInMonth) * 0.04;

    // Fixed base multipliers for the month (adjusted for 23 months)
    const goldMultiplier = (0.7 + ((23 - monthsDiff) * 0.013)) * dailyVariation;
    const dogeMultiplier = (0.25 + ((23 - monthsDiff) * 0.031)) * dailyVariation;
    const btcMultiplier = (0.175 + ((23 - monthsDiff) * 0.034)) * dailyVariation;
    const ethMultiplier = (0.16 + ((23 - monthsDiff) * 0.035)) * dailyVariation;

    // Calculate historical gold price
    const historicalGoldPricePerGram = baseGoldPricePerGram * goldMultiplier;
    const historicalNesab = historicalGoldPricePerGram * 85;

    // Calculate crypto values at historical prices (showing price changes over time)
    // Only include crypto entries where the investment date is on or before this historical date
    let historicalCryptoTotal = 0;
    const cryptoBreakdown: CryptoEntry[] = [];

    cryptoEntries.forEach(crypto => {
      // Check if this crypto entry's date is on or before this historical date
      if (crypto.date && crypto.date.trim() !== '') {
        const cryptoDate = new Date(crypto.date);

        // For the 1st day of the month, use end-of-month logic to match monthly view
        let compareDate: Date;
        if (historicalDate.getDate() === 1) {
          compareDate = new Date(historicalDate.getFullYear(), historicalDate.getMonth() + 1, 0);
        } else {
          compareDate = historicalDate;
        }

        if (cryptoDate <= compareDate) {
          let priceMultiplier = 1;

          // Use multipliers to show historical prices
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
        }
      }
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

    // Only include fees and crypto fees for the current month (not historical months)
    const isCurrentMonth = (historicalDate.getFullYear() === currentDate.getFullYear() &&
                            historicalDate.getMonth() === currentDate.getMonth() &&
                            historicalDate.getDate() === currentDate.getDate());

    // Add fees to liabilities if the option is "no-subtract" and it's current date
    let feesAsLiability = 0;
    if (fees && feeOption === 'no-subtract' && isCurrentMonth) {
      feesAsLiability = fees;
    }

    // Add crypto fees to liabilities (only for current date)
    const cryptoFeesAsLiability = isCurrentMonth ? (cryptoFees || 0) : 0;

    // Add jewelry fees to liabilities (only for current date)
    const jewelryFeesAsLiability = isCurrentMonth ? (jewelryFees || 0) : 0;

    // Add fund and stock fees to liabilities (only for current date)
    const fundFeesAsLiability = isCurrentMonth ? (fundFees || 0) : 0;
    const stockFeesAsLiability = isCurrentMonth ? (stockFees || 0) : 0;

    // Calculate total liabilities (loans + fees if applicable + crypto fees + jewelry fees + fund fees + stock fees)
    const totalLiabilities = loanHistorical + feesAsLiability + cryptoFeesAsLiability + jewelryFeesAsLiability + fundFeesAsLiability + stockFeesAsLiability;

    // Calculate jewelry value based on acquisition date
    let jewelryHistorical = 0;
    if (jewelryData && jewelryData.date && jewelryData.value > 0) {
      const jewelryDate = new Date(jewelryData.date);
      
      // For the 1st day of the month, use end-of-month logic to match monthly view
      let compareDate: Date;
      if (historicalDate.getDate() === 1) {
        compareDate = new Date(historicalDate.getFullYear(), historicalDate.getMonth() + 1, 0);
      } else {
        compareDate = historicalDate;
      }
      
      if (jewelryDate <= compareDate) {
        jewelryHistorical = jewelryData.value;
      }
    }

    // Calculate real estate value based on acquisition dates
    let realEstateHistorical = 0;
    if (realEstateEntries && realEstateEntries.length > 0) {
      realEstateEntries.forEach(entry => {
        if (entry.date && entry.equity > 0 && entry.option === 'hardship') {
          const propertyDate = new Date(entry.date);
          
          // For the 1st day of the month, use end-of-month logic to match monthly view
          let compareDate: Date;
          if (historicalDate.getDate() === 1) {
            compareDate = new Date(historicalDate.getFullYear(), historicalDate.getMonth() + 1, 0);
          } else {
            compareDate = historicalDate;
          }
          
          if (propertyDate <= compareDate) {
            const netEquityValue = entry.equity - (entry.fees || 0);
            const netRentValue = entry.generatesRent ? (entry.monthlyRent || 0) : 0;
            realEstateHistorical += netEquityValue - netRentValue;
          }
        }
      });
    }

    // Calculate fund value based on acquisition date (only voluntary and paperwork)
    let fundHistorical = 0;
    if (fundData && fundData.date && fundData.value > 0 && (fundData.option === 'voluntary' || fundData.option === 'paperwork')) {
      const fundDate = new Date(fundData.date);
      
      // For the 1st day of the month, use end-of-month logic to match monthly view
      let compareDate: Date;
      if (historicalDate.getDate() === 1) {
        compareDate = new Date(historicalDate.getFullYear(), historicalDate.getMonth() + 1, 0);
      } else {
        compareDate = historicalDate;
      }
      
      if (fundDate <= compareDate) {
        fundHistorical = fundData.value;
      }
    }

    // Calculate stock value based on acquisition date (only daily trading)
    let stockHistorical = 0;
    if (stockData && stockData.date && stockData.value > 0 && stockData.option === 'daily') {
      const stockDate = new Date(stockData.date);
      
      // For the 1st day of the month, use end-of-month logic to match monthly view
      let compareDate: Date;
      if (historicalDate.getDate() === 1) {
        compareDate = new Date(historicalDate.getFullYear(), historicalDate.getMonth() + 1, 0);
      } else {
        compareDate = historicalDate;
      }
      
      if (stockDate <= compareDate) {
        stockHistorical = stockData.value;
      }
    }

    // Calculate total assets (what you own) - use today's values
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
