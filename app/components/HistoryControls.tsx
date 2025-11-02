'use client';

import { useState } from 'react';
import {
  generate24MonthHistory,
  generateFlexibleMonthHistory,
  generateMonthlyDailyValues,
  saveHistoryToLocalStorage
} from '@/utils/historyGenerator';
import { CashEntry, LoanEntry } from './calculators/CashCalculator';

interface CryptoEntry {
  name: string;
  amount: number;
  currentPrice: number;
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

interface HistoryControlsProps {
  cashTotal: number;
  cashEntries: CashEntry[];
  loanEntries: LoanEntry[];
  fees: number;
  feeOption: 'subtract' | 'no-subtract';
  cryptoEntries: CryptoEntry[];
  cryptoFees: number;
  jewelryTotal: number;
  jewelryFees: number;
  realEstateTotal: number;
  fundTotal: number;
  fundFees: number;
  stockTotal: number;
  stockFees: number;
  grandTotal: number;
  isCashValid: boolean;
  isCryptoValid: boolean;
  isJewelryValid: boolean;
  isRealEstateValid: boolean;
  isFundValid: boolean;
  isStockValid: boolean;
  realEstateEntries: PropertyEntry[];
  jewelryData: {value: number, date: string, option: string};
  fundData: {value: number, date: string, option: string};
  stockData: {value: number, date: string, option: string};
  peopleOweMeTotal: number;
  iOweThemTotal: number;
}

export default function HistoryControls({
  cashTotal,
  cashEntries,
  loanEntries,
  fees,
  feeOption,
  cryptoEntries,
  cryptoFees,
  jewelryTotal,
  jewelryFees,
  realEstateTotal,
  fundTotal,
  fundFees,
  stockTotal,
  stockFees,
  grandTotal,
  isCashValid,
  isCryptoValid,
  isJewelryValid,
  isRealEstateValid,
  isFundValid,
  isStockValid,
  realEstateEntries,
  jewelryData,
  fundData,
  stockData,
  peopleOweMeTotal,
  iOweThemTotal
}: HistoryControlsProps) {
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [reportPeriod, setReportPeriod] = useState<'13-months' | '2-years' | '5-years'>('13-months');

  const handleGenerateHistory = () => {
    console.log('Generate button clicked - always generating table');
    
    // Always generate table regardless of validation or asset amounts  
    setErrorMessage('');

    // Determine number of months based on selected period
    let monthsToGenerate = 13; // default
    if (reportPeriod === '2-years') {
      monthsToGenerate = 24;
    } else if (reportPeriod === '5-years') {
      monthsToGenerate = 60;
    }

    console.log(`Generating history for ${monthsToGenerate} months...`);
    
    // First generate the monthly history
    const history = generateFlexibleMonthHistory(
      monthsToGenerate,
      cashTotal,
      cryptoEntries,
      jewelryTotal,
      realEstateTotal,
      fundTotal,
      stockTotal,
      cashEntries,
      loanEntries,
      fees,
      feeOption,
      cryptoFees,
      jewelryFees,
      fundFees,
      stockFees,
      realEstateEntries,
      jewelryData,
      fundData,
      stockData,
      peopleOweMeTotal,
      iOweThemTotal
    );

    console.log('History generated:', history.length, 'entries');
    let updatedHistory = [...history];
    
    // Now generate daily entries for key asset acquisition dates
    const assetDates: Date[] = [];
    
    // Collect all asset acquisition dates
    if (cashEntries) {
      cashEntries.forEach(entry => {
        if (entry.date && entry.amount > 0) {
          assetDates.push(new Date(entry.date));
        }
      });
    }
    
    if (cryptoEntries) {
      cryptoEntries.forEach(entry => {
        if (entry.date && entry.amount > 0) {
          assetDates.push(new Date(entry.date));
        }
      });
    }
    
    if (jewelryData && jewelryData.date && jewelryData.value > 0) {
      assetDates.push(new Date(jewelryData.date));
    }
    
    if (realEstateEntries) {
      realEstateEntries.forEach(entry => {
        if (entry.date && entry.value > 0 && entry.option === 'hardship') {
          assetDates.push(new Date(entry.date));
        }
      });
    }
    
    if (fundData && fundData.date && fundData.value > 0 && (fundData.option === 'voluntary' || fundData.option === 'paperwork')) {
      assetDates.push(new Date(fundData.date));
    }
    
    if (stockData && stockData.date && stockData.value > 0 && stockData.option === 'daily') {
      assetDates.push(new Date(stockData.date));
    }
    
    // Generate daily entries for each unique asset date that might be the first Nesab day
    const uniqueDates = [...new Set(assetDates.map(d => d.toISOString().substring(0, 10)))];
    
    uniqueDates.forEach(dateStr => {
      const assetDate = new Date(dateStr);
      
      // Check if daily entry already exists for this date
      const exists = updatedHistory.some(entry => 
        entry.date.substring(0, 10) === dateStr
      );
      
      if (!exists && assetDate.getDate() !== 1) { // Don't duplicate monthly entries
        console.log(`Generating daily entry for asset acquisition date: ${dateStr}`);
        
        // Generate daily entry for this specific date
        
        const dailyHistory = generateMonthlyDailyValues(
          assetDate.getFullYear(),
          assetDate.getMonth() + 1,
          cashTotal,
          cryptoEntries,
          jewelryTotal,
          realEstateTotal,
          fundTotal,
          stockTotal,
          cashEntries,
          loanEntries,
          fees,
          feeOption,
          cryptoFees,
          jewelryFees,
          fundFees,
          stockFees,
          realEstateEntries,
          jewelryData,
          fundData,
          stockData,
          peopleOweMeTotal,
          iOweThemTotal
        );
        
        // Find the entry for this specific date
        const specificDayEntry = dailyHistory.find(entry => 
          entry.date.substring(0, 10) === dateStr
        );
        
        if (specificDayEntry) {
          updatedHistory.push(specificDayEntry);
          console.log(`Added daily entry for ${dateStr}: ${specificDayEntry.zakatStatus}`);
        }
      }
    });
    
    // Sort and save updated history
    updatedHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    saveHistoryToLocalStorage(updatedHistory);

    // Show the history table
    if ((window as any).showHistoryTable) {
      (window as any).showHistoryTable();
    }

    // Refresh the history tracker
    if ((window as any).refreshHistoryTracker) {
      (window as any).refreshHistoryTracker();
    }

    // History generated successfully - no alert needed
  };

  const downloadTableAsHTML = () => {
    const table = document.querySelector('#historySection table');
    if (!table) return;
    
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Zakat History Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .reached-yes { color: #dc3545; font-weight: bold; }
        .reached-no { color: #28a745; font-weight: bold; }
    </style>
</head>
<body>
    <h1>Zakat History Report</h1>
    <p>Generated on: ${new Date().toLocaleDateString()}</p>
    ${table.outerHTML}
</body>
</html>`;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zakat-history.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadTableAsPDF = () => {
    window.print();
  };

  // Always render the button regardless of any conditions
  return (
    <div style={{ marginBottom: '50px' }}>
      {/* Radio buttons for report period */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'row', 
        gap: '20px', 
        marginBottom: '20px',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        textAlign: 'center'
      }}>
        <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: 'white', cursor: 'pointer' }}>
          <input
            type="radio"
            name="reportPeriod"
            value="13-months"
            checked={reportPeriod === '13-months'}
            onChange={(e) => setReportPeriod(e.target.value as '13-months' | '2-years' | '5-years')}
            style={{ marginRight: '8px' }}
          />
          <span>13 Months</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: 'white', cursor: 'pointer' }}>
          <input
            type="radio"
            name="reportPeriod"
            value="2-years"
            checked={reportPeriod === '2-years'}
            onChange={(e) => setReportPeriod(e.target.value as '13-months' | '2-years' | '5-years')}
            style={{ marginRight: '8px' }}
          />
          <span>2 years</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: 'white', cursor: 'pointer' }}>
          <input
            type="radio"
            name="reportPeriod"
            value="5-years"
            checked={reportPeriod === '5-years'}
            onChange={(e) => setReportPeriod(e.target.value as '13-months' | '2-years' | '5-years')}
            style={{ marginRight: '8px' }}
          />
          <span>5 years</span>
        </label>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
        <button
          onClick={handleGenerateHistory}
          style={{
            background: '#98c1ff',
            color: '#003366',
            border: 'none',
            padding: '12px 25px',
            fontSize: '14px',
            fontWeight: 'bold',
            borderRadius: '25px',
            cursor: 'pointer',
            boxShadow: '0 3px 10px rgba(0, 0, 0, 0.2)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)';
            e.currentTarget.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.3)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = '0 3px 10px rgba(0, 0, 0, 0.2)';
          }}
          title="Generate Zakat report based on current values"
        >
          Generate Zakat Report
        </button>
      </div>
      {errorMessage && (
        <div style={{
          marginTop: '15px',
          color: '#ffc107',
          fontSize: '14px',
          fontWeight: '500',
          textAlign: 'center'
        }}>
          {errorMessage}
        </div>
      )}
    </div>
  );
}