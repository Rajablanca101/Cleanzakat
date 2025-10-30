import { ZakatSnapshot, CryptoEntry, GOLD_PRICE_85_GRAMS, GOLD_PRICE_PER_GRAM, ZAKAT_RATE } from '@/types';

interface CryptoEntryWithPrice extends CryptoEntry {
  currentPrice: number;
}

interface CashEntry {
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
  cashEntries?: CashEntry[]
): ZakatSnapshot[] {
  const history: ZakatSnapshot[] = [];
  const currentDate = new Date();
  const baseGoldPricePerGram = GOLD_PRICE_PER_GRAM;

  // Find the earliest cash date if cash entries are provided
  let startDate = new Date(currentDate);
  startDate.setMonth(currentDate.getMonth() - 23); // Default to 24 months ago

  if (cashEntries && cashEntries.length > 0) {
    // Filter out cash entries without dates and find the earliest date
    const cashDates = cashEntries
      .filter(entry => entry.date && entry.amount > 0)
      .map(entry => new Date(entry.date));
    
    if (cashDates.length > 0) {
      const earliestCashDate = new Date(Math.min(...cashDates.map(date => date.getTime())));
      // Use the earliest cash date as the start date
      startDate = earliestCashDate;
    }
  }

  // Calculate how many months from the start date to now
  const monthsFromStart = (currentDate.getFullYear() - startDate.getFullYear()) * 12 + 
                         (currentDate.getMonth() - startDate.getMonth());
  
  // Generate history from the start date to current date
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

    // Other assets with appreciation rates based on actual time range
    const cashHistorical = cashTotal; // Cash stays constant
    
    // Calculate appreciation based on the actual time elapsed
    const jewelryMultiplier = monthsFromStart > 0 ? (0.95 + progressRatio * 0.05) : 1;
    const realEstateMultiplier = monthsFromStart > 0 ? (0.85 + progressRatio * 0.15) : 1;
    const fundMultiplier = monthsFromStart > 0 ? (0.75 + progressRatio * 0.25) : 1;
    const stockMultiplier = monthsFromStart > 0 ? (0.60 + progressRatio * 0.40) : 1;
    
    const jewelryHistorical = jewelryTotal * jewelryMultiplier;
    const realEstateHistorical = realEstateTotal * realEstateMultiplier;
    const fundHistorical = fundTotal * fundMultiplier;
    const stockHistorical = stockTotal * stockMultiplier;

    const historicalGrandTotal = cashHistorical + historicalCryptoTotal + jewelryHistorical +
                                realEstateHistorical + fundHistorical + stockHistorical;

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
        cash: cashHistorical,
        crypto: historicalCryptoTotal,
        jewelry: jewelryHistorical,
        realEstate: realEstateHistorical,
        investmentFund: fundHistorical,
        stock: stockHistorical
      },
      grandTotal: historicalGrandTotal,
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
  const currentCryptoTotal = cryptoEntries.reduce((sum, c) => sum + (c.amount * c.currentPrice), 0);
  const currentGrandTotal = cashTotal + currentCryptoTotal + jewelryTotal +
                           realEstateTotal + fundTotal + stockTotal;

  const currentSnapshot: ZakatSnapshot = {
    date: currentDate1st.toISOString(),
    dateFormatted: currentDate1st.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    totals: {
      cash: cashTotal,
      crypto: currentCryptoTotal,
      jewelry: jewelryTotal,
      realEstate: realEstateTotal,
      investmentFund: fundTotal,
      stock: stockTotal
    },
    grandTotal: currentGrandTotal,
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
  cashEntries?: CashEntry[]
): ZakatSnapshot[] {
  const history: ZakatSnapshot[] = [];
  const currentDate = new Date();
  const baseGoldPricePerGram = GOLD_PRICE_PER_GRAM;

  // Find the earliest cash date if cash entries are provided
  let earliestCashDate: Date | null = null;
  if (cashEntries && cashEntries.length > 0) {
    const cashDates = cashEntries
      .filter(entry => entry.date && entry.amount > 0)
      .map(entry => new Date(entry.date));
    
    if (cashDates.length > 0) {
      earliestCashDate = new Date(Math.min(...cashDates.map(date => date.getTime())));
    }
  }

  // Calculate how many months ago this was
  const selectedDate = new Date(year, month - 1, 1);
  const monthsDiff = (currentDate.getFullYear() - selectedDate.getFullYear()) * 12 +
                    (currentDate.getMonth() - selectedDate.getMonth());

  // Get the number of days in the selected month
  const daysInMonth = new Date(year, month, 0).getDate();

  // Generate daily values for the selected month
  for (let day = 1; day <= daysInMonth; day++) {
    const historicalDate = new Date(year, month - 1, day);
    
    // Skip days before the earliest cash date
    if (earliestCashDate && historicalDate < earliestCashDate) {
      continue;
    }
    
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

    // Other assets
    const monthsAgo = 23 - monthsDiff;
    const cashHistorical = cashTotal;
    const jewelryHistorical = jewelryTotal * (0.95 + monthsAgo * 0.002) * dailyVariation;
    const realEstateHistorical = realEstateTotal * (0.85 + monthsAgo * 0.006) * dailyVariation;
    const fundHistorical = fundTotal * (0.75 + monthsAgo * 0.010) * dailyVariation;
    const stockHistorical = stockTotal * (0.60 + monthsAgo * 0.017) * dailyVariation;

    const historicalGrandTotal = cashHistorical + historicalCryptoTotal + jewelryHistorical +
                                realEstateHistorical + fundHistorical + stockHistorical;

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
        cash: cashHistorical,
        crypto: historicalCryptoTotal,
        jewelry: jewelryHistorical,
        realEstate: realEstateHistorical,
        investmentFund: fundHistorical,
        stock: stockHistorical
      },
      grandTotal: historicalGrandTotal,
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
