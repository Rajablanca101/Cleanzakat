'use client';

import { useState, useEffect, useRef } from 'react';
import { ZakatSnapshot } from '@/types';
import { loadHistoryFromLocalStorage, generateMonthlyDailyValues, saveHistoryToLocalStorage } from '@/utils/historyGenerator';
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

interface HistoryTrackerProps {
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
  jewelryData: {value: number, date: string, option: string};
  realEstateEntries: PropertyEntry[];
  fundData: {value: number, date: string, option: string};
  stockData: {value: number, date: string, option: string};
  peopleOweMeTotal: number;
  iOweThemTotal: number;
}

export default function HistoryTracker({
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
  jewelryData,
  realEstateEntries,
  fundData,
  stockData,
  peopleOweMeTotal,
  iOweThemTotal
}: HistoryTrackerProps) {
  const [history, setHistory] = useState<ZakatSnapshot[]>([]);
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);
  const [showTable, setShowTable] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState<boolean>(false);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  // Check if screen is mobile size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 767);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Calculate 365th days for all assets
  const calculate365thDays = (): Date[] => {
    const eligibilityDates: Date[] = [];
    
    
    // Cash entries - add 365 days to each entry date
    cashEntries.forEach(entry => {
      if (entry.date && entry.amount > 0) {
        const purchaseDate = new Date(entry.date);
        const eligibilityDate = new Date(purchaseDate.getTime() + (365 * 24 * 60 * 60 * 1000));
        eligibilityDates.push(eligibilityDate);
      }
    });
    
    // Crypto entries - add 365 days to each entry date
    cryptoEntries.forEach(entry => {
      if (entry.date && entry.amount > 0) {
        const purchaseDate = new Date(entry.date);
        const eligibilityDate = new Date(purchaseDate.getTime() + (365 * 24 * 60 * 60 * 1000));
        eligibilityDates.push(eligibilityDate);
      }
    });
    
    // Jewelry - add 365 days to jewelry date
    if (jewelryData.date && jewelryData.value > 0) {
      const purchaseDate = new Date(jewelryData.date);
      const eligibilityDate = new Date(purchaseDate.getTime() + (365 * 24 * 60 * 60 * 1000));
      eligibilityDates.push(eligibilityDate);
    }
    
    // Real Estate - add 365 days to each property date (only hardship/investment properties)
    realEstateEntries.forEach(entry => {
      if (entry.date && entry.value > 0 && entry.option === 'hardship') {
        const purchaseDate = new Date(entry.date);
        const eligibilityDate = new Date(purchaseDate.getTime() + (365 * 24 * 60 * 60 * 1000));
        eligibilityDates.push(eligibilityDate);
      }
    });
    
    // Investment Fund - add 365 days to fund date (only voluntary and paperwork)
    if (fundData.date && fundData.value > 0 && (fundData.option === 'voluntary' || fundData.option === 'paperwork')) {
      const purchaseDate = new Date(fundData.date);
      const eligibilityDate = new Date(purchaseDate.getTime() + (365 * 24 * 60 * 60 * 1000));
      eligibilityDates.push(eligibilityDate);
    }
    
    // Stock - add 365 days to stock date (only daily trading)
    if (stockData.date && stockData.value > 0 && stockData.option === 'daily') {
      const purchaseDate = new Date(stockData.date);
      const eligibilityDate = new Date(purchaseDate.getTime() + (365 * 24 * 60 * 60 * 1000));
      eligibilityDates.push(eligibilityDate);
    }
    
    return eligibilityDates;
  };

  // Find exactly 365 days after portfolio first reached Nesab threshold
  const findNesab365thDay = (): Date | null => {
    if (history.length === 0) return null;
    
    // Sort history by date to find the first time Nesab was reached
    const sortedHistory = [...history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // Find the first entry where Nesab was reached
    // Prioritize daily entries (non-1st days) over monthly entries (1st days)
    let firstNesabEntry = null;
    
    for (let i = 0; i < sortedHistory.length; i++) {
      const entry = sortedHistory[i];
      
      if (entry.zakatStatus === 'Reached Nesab') {
        const entryDate = new Date(entry.date);
        const isMonthlyEntry = entryDate.getDate() === 1;
        
        if (!firstNesabEntry) {
          // First Nesab entry found
          firstNesabEntry = entry;
        } else {
          // If we already have a monthly entry but find a daily entry in the same month, use the daily entry
          const currentDate = new Date(firstNesabEntry.date);
          const currentIsMonthly = currentDate.getDate() === 1;
          
          if (currentIsMonthly && !isMonthlyEntry && 
              entryDate.getFullYear() === currentDate.getFullYear() && 
              entryDate.getMonth() === currentDate.getMonth()) {
            firstNesabEntry = entry;
          }
        }
        
        // If we found a daily entry, we can break since we prioritize daily entries
        if (!isMonthlyEntry) {
          break;
        }
      }
    }
    
    if (firstNesabEntry) {
      const firstNesabDate = new Date(firstNesabEntry.date);
      // Calculate exactly 365 days later
      const nesab365thDay = new Date(firstNesabDate.getTime() + (365 * 24 * 60 * 60 * 1000));
      console.log(`DEBUG: First Nesab reached on: ${firstNesabDate.toDateString()} (day ${firstNesabDate.getDate()})`);
      console.log(`DEBUG: 365th day will be: ${nesab365thDay.toDateString()} (day ${nesab365thDay.getDate()})`);
      return nesab365thDay;
    }
    
    return null;
  };

  // Check if a given date is the 365th day since portfolio first reached Nesab (only this one gets highlighted)
  const is365thDay = (checkDate: Date): boolean => {
    // Only check if it's the 365th day since portfolio first reached Nesab
    const nesab365thDay = findNesab365thDay();
    
    const isNesabMatch = nesab365thDay ? 
                        checkDate.getFullYear() === nesab365thDay.getFullYear() &&
                        checkDate.getMonth() === nesab365thDay.getMonth() &&
                        checkDate.getDate() === nesab365thDay.getDate() : false;
    
    return isNesabMatch;
  };

  useEffect(() => {
    // Load history from localStorage on mount
    const savedHistory = loadHistoryFromLocalStorage();
    setHistory(savedHistory);
    // Don't automatically show table on mount - only show when button is clicked
  }, []);

  // Refresh the history when localStorage changes
  const refreshHistory = () => {
    const savedHistory = loadHistoryFromLocalStorage();
    setHistory(savedHistory);
    // Don't automatically show table when refreshing - only show when explicitly requested
  };

  // Function to show the table
  const showHistoryTable = () => {
    setShowTable(true);
  };

  // Expose refresh and show functions globally so they can be called from other components
  useEffect(() => {
    (window as any).refreshHistoryTracker = refreshHistory;
    (window as any).showHistoryTable = showHistoryTable;
    return () => {
      delete (window as any).refreshHistoryTracker;
      delete (window as any).showHistoryTable;
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target as Node)) {
        setShowDownloadMenu(false);
      }
    };

    if (showDownloadMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showDownloadMenu]);

  // Generate daily entry for specific asset acquisition dates that might be the first Nesab date
  const generateAssetAcquisitionDays = () => {
    const assetDates: Date[] = [];
    
    // Collect all asset acquisition dates
    cashEntries.forEach(entry => {
      if (entry.date && entry.amount > 0) {
        assetDates.push(new Date(entry.date));
      }
    });
    
    cryptoEntries.forEach(entry => {
      if (entry.date && entry.amount > 0) {
        assetDates.push(new Date(entry.date));
      }
    });
    
    if (jewelryData.date && jewelryData.value > 0) {
      assetDates.push(new Date(jewelryData.date));
    }
    
    realEstateEntries.forEach(entry => {
      if (entry.date && entry.value > 0 && entry.option === 'hardship') {
        assetDates.push(new Date(entry.date));
      }
    });
    
    if (fundData.date && fundData.value > 0 && (fundData.option === 'voluntary' || fundData.option === 'paperwork')) {
      assetDates.push(new Date(fundData.date));
    }
    
    if (stockData.date && stockData.value > 0 && stockData.option === 'daily') {
      assetDates.push(new Date(stockData.date));
    }
    
    // Generate daily entries for each unique asset date
    const uniqueDates = [...new Set(assetDates.map(d => d.toISOString().substring(0, 10)))];
    const existingHistory = loadHistoryFromLocalStorage();
    let updatedHistory = [...existingHistory];
    
    uniqueDates.forEach(dateStr => {
      const assetDate = new Date(dateStr);
      
      // Check if daily entry already exists for this date
      const exists = existingHistory.some(entry => 
        entry.date.substring(0, 10) === dateStr
      );
      
      if (!exists && assetDate.getDate() !== 1) { // Don't duplicate monthly entries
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
        }
      }
    });
    
    // Sort and save updated history
    updatedHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    saveHistoryToLocalStorage(updatedHistory);
    refreshHistory();
  };

  const handleGenerateDaily = (date: string) => {
    // First, ensure we have daily entries for asset acquisition dates
    generateAssetAcquisitionDays();
    
    // Check if this month is already expanded
    const monthKey = date.substring(0, 7); // YYYY-MM format

    if (expandedMonth === monthKey) {
      // If already expanded, collapse it
      setExpandedMonth(null);
      return;
    }

    // Check if COMPLETE daily data already exists for this month (all days of the month)
    const [checkYear, checkMonth] = date.split('-').map(Number);
    const daysInMonth = new Date(checkYear, checkMonth, 0).getDate();
    
    const existingDailyDates = new Set(
      history
        .filter(entry => {
          const entryMonth = entry.date.substring(0, 7);
          const entryDate = new Date(entry.date);
          return entryMonth === monthKey && entryDate.getDate() !== 1;
        })
        .map(entry => new Date(entry.date).getDate())
    );
    
    const hasCompleteDailyData = existingDailyDates.size >= (daysInMonth - 1); // -1 because we exclude the 1st

    if (hasCompleteDailyData) {
      // Complete daily data already exists, just expand it
      setExpandedMonth(monthKey);
      return;
    }

    // Parse the date string (format: YYYY-MM-DD)
    const [year, month] = date.split('-').map(Number);

    const dailyHistory = generateMonthlyDailyValues(
      year,
      month,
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

    // Load existing history and merge with new daily data
    const existingHistory = loadHistoryFromLocalStorage();

    // Find the existing monthly entry (1st of the month) to preserve it
    const monthStart = new Date(year, month - 1, 1).toISOString().substring(0, 10); // YYYY-MM-DD
    const existingMonthlyEntry = existingHistory.find(entry => entry.date.substring(0, 10) === monthStart);

    // Filter out all entries for this specific month EXCEPT the 1st
    // We want to preserve the original monthly entry (1st day) that has correct loan calculation
    const monthYearKey = new Date(year, month - 1, 1).toISOString().substring(0, 7); // YYYY-MM
    const filteredHistory = existingHistory.filter(entry => {
      const entryMonth = entry.date.substring(0, 7);
      const entryDay = new Date(entry.date).getDate();
      // Keep entries that are NOT in this month, OR are the 1st day of this month
      return entryMonth !== monthYearKey || entryDay === 1;
    });

    // Add daily entries for days 2-31 only (preserve the original 1st day)
    const dailyHistoryToAdd = existingMonthlyEntry 
      ? dailyHistory.filter(entry => new Date(entry.date).getDate() !== 1)
      : dailyHistory;

    // Add the filtered daily entries
    const mergedHistory = [...filteredHistory, ...dailyHistoryToAdd];

    // Sort by date
    mergedHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    saveHistoryToLocalStorage(mergedHistory);
    refreshHistory();

    // Expand this month
    setExpandedMonth(monthKey);
  };

  if (!showTable) {
    return null;
  }

  // Filter to only show monthly entries (1st of each month) and deduplicate
  const monthlyMap = new Map<string, ZakatSnapshot>();
  history.forEach(snapshot => {
    const date = new Date(snapshot.date);
    if (date.getDate() === 1) {
      const monthKey = snapshot.date.substring(0, 7); // YYYY-MM
      // Keep the first occurrence (or you could keep the latest)
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, snapshot);
      }
    }
  });
  
  // Sort by date and keep all monthly history (24 months)
  const sortedMonthlyHistory = Array.from(monthlyMap.values())
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const monthlyHistory = sortedMonthlyHistory;

  // Identify rows that should be highlighted (month containing the 365th day after first reaching Nesab)
  const yellowHighlightRows = new Set<number>();
  
  // Find the 365th day after first reaching Nesab threshold
  const nesab365thDay = findNesab365thDay();
  
  if (nesab365thDay) {
    // Find the monthly entry that contains this 365th day
    monthlyHistory.forEach((snapshot, index) => {
      const snapshotDate = new Date(snapshot.date);
      const snapshotYear = snapshotDate.getFullYear();
      const snapshotMonth = snapshotDate.getMonth();
      
      // Check if the 365th day falls within this month
      if (nesab365thDay.getFullYear() === snapshotYear && 
          nesab365thDay.getMonth() === snapshotMonth) {
        yellowHighlightRows.add(index);
      }
    });
  }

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
    const table = document.querySelector('#historySection table');
    if (!table) return;
    
    // Create a new window with print-optimized content
    const printWindow = window.open('', '_blank');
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
        .controls { margin: 20px 0; }
        .controls button { 
            padding: 10px 20px; 
            margin: 0 10px; 
            cursor: pointer; 
            background: #007bff; 
            color: white; 
            border: none; 
            border-radius: 4px; 
        }
        .controls button:hover { background: #0056b3; }
        .hidden { display: none; }
        @media print {
            .controls { display: none; }
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            .hidden { display: table-row !important; }
        }
        @page { margin: 1in; }
    </style>
    <script>
        function expandTable() {
            const monthlyRows = document.querySelectorAll('.monthly-row');
            monthlyRows.forEach(row => {
                const monthKey = row.getAttribute('data-month');
                if (monthKey) {
                    expandMonth(monthKey);
                }
            });
            document.getElementById('expandBtn').style.display = 'none';
            document.getElementById('collapseBtn').style.display = 'inline-block';
        }
        
        function collapseTable() {
            const monthlyRows = document.querySelectorAll('.monthly-row');
            monthlyRows.forEach(row => {
                const monthKey = row.getAttribute('data-month');
                if (monthKey) {
                    collapseMonth(monthKey);
                }
            });
            document.getElementById('expandBtn').style.display = 'inline-block';
            document.getElementById('collapseBtn').style.display = 'none';
        }
        
        function printPDF() {
            window.print();
        }
        
        window.onload = function() {
            const monthlyRows = document.querySelectorAll('.monthly-row');
            if (monthlyRows.length > 0) {
                document.getElementById('expandBtn').style.display = 'inline-block';
            }
        }
    </script>
</head>
<body>
    <h1>Zakat History Report</h1>
    <p>Generated on: ${new Date().toLocaleDateString()}</p>
    <div class="controls">
        <button id="expandBtn" onclick="expandTable()" style="display: none;">Show All Months</button>
        <button id="collapseBtn" onclick="collapseTable()" style="display: none;">Show Less</button>
        <button onclick="printPDF()">Print / Save as PDF</button>
    </div>
    ${table.outerHTML}
</body>
</html>`;
    
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
    }
    setShowDownloadMenu(false);
  };

  const downloadAsHTML = () => {
    // Get the visible monthly history data
    const monthlyRows = document.querySelectorAll('#historySection .monthly-row');
    const monthlyData: any[] = [];
    
    console.log('Found monthly rows:', monthlyRows.length);
    
    monthlyRows.forEach(row => {
      const cells = row.querySelectorAll('td');
      if (cells.length >= 4) {
        const dateText = cells[0].textContent?.trim() || '';
        const monthMatch = dateText.match(/(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})/);
        
        if (monthMatch) {
          const monthName = monthMatch[1];
          const year = parseInt(monthMatch[2]);
          const monthIndex = ['January', 'February', 'March', 'April', 'May', 'June', 
                            'July', 'August', 'September', 'October', 'November', 'December'].indexOf(monthName);
          
          monthlyData.push({
            monthKey: `${year}-${String(monthIndex + 1).padStart(2, '0')}`,
            monthName,
            year,
            monthIndex,
            nesabThreshold: cells[1].textContent?.trim() || '',
            netTotal: cells[2].textContent?.trim() || '',
            zakatStatus: cells[3].textContent?.trim() || ''
          });
        }
      }
    });
    
    console.log('Collected monthly data:', monthlyData);
    
    // Generate the HTML table with both monthly and daily rows
    let tableHTML = `
      <table style="width: auto; border-collapse: collapse; fontSize: 14px;">
        <thead>
          <tr style="border-bottom: 2px solid #e0e0e0;">
            <th style="padding: 10px 30px; text-align: left; color: #666;">Date</th>
            <th style="padding: 10px 30px; text-align: left; color: #666;">Nesab Threshold</th>
            <th style="padding: 10px 30px; text-align: left; color: #666;">Net Total</th>
            <th style="padding: 10px 30px; text-align: left; color: #666;">Nesab Status</th>
          </tr>
        </thead>
        <tbody>`;
    
    // Generate rows for each month (in reverse order to match the original)
    monthlyData.reverse().forEach(monthData => {
      // Monthly row
      tableHTML += `
        <tr class="monthly-row" data-month="${monthData.monthKey}" style="border-bottom: 1px solid #f0f0f0;">
          <td style="padding: 10px; text-align: left; cursor: pointer;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="expand-arrow" style="fontSize: 12px; color: #666; transition: transform 0.2s ease; width: 12px; text-align: center;">▶</span>
              <span>${monthData.monthName} ${monthData.year}</span>
            </div>
          </td>
          <td style="padding: 10px 30px; text-align: left; color: crimson;">${monthData.nesabThreshold}</td>
          <td style="padding: 10px 30px; text-align: left; color: #003d7a;">${monthData.netTotal}</td>
          <td style="padding: 10px 30px; text-align: left; color: #666;">${monthData.zakatStatus.includes('Reached') ? 'Nesab Reached' : 'Not yet'}</td>
        </tr>`;
      
      // Daily rows for this month
      const daysInMonth = new Date(monthData.year, monthData.monthIndex + 1, 0).getDate();
      for (let day = 2; day <= daysInMonth; day++) {
        const dayDate = new Date(monthData.year, monthData.monthIndex, day);
        const formattedDate = dayDate.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
        
        tableHTML += `
          <tr class="daily-row" data-month="${monthData.monthKey}" style="border-bottom: 1px solid #f0f0f0; background-color: #f8f9fa; display: none;">
            <td style="padding: 10px 30px; text-align: left; padding-left: 50px; fontSize: 13px; color: #666;">${formattedDate}</td>
            <td style="padding: 10px 30px; text-align: left; fontSize: 13px; color: crimson;">${monthData.nesabThreshold}</td>
            <td style="padding: 10px 30px; text-align: left; fontSize: 13px; color: #003d7a;">${monthData.netTotal}</td>
            <td style="padding: 10px 30px; text-align: left; fontSize: 13px; color: ${monthData.zakatStatus.includes('Reached') ? '#424242' : '#666666'};">${monthData.zakatStatus.includes('Reached') ? 'Nesab Reached' : 'Not yet'}</td>
          </tr>`;
      }
    });
    
    tableHTML += `
        </tbody>
      </table>`;
    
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
        .controls { margin: 20px 0; }
        .controls button { 
            padding: 10px 20px; 
            margin: 0 10px; 
            cursor: pointer; 
            background: #007bff; 
            color: white; 
            border: none; 
            border-radius: 4px; 
        }
        .controls button:hover { background: #0056b3; }
        .monthly-row { cursor: pointer; }
        .monthly-row:hover { background-color: #f5f5f5; }
        .daily-row { 
            background-color: #f8f9fa; 
            display: none; 
        }
        .daily-row.show { 
            display: table-row; 
        }
        .expand-arrow {
            transition: transform 0.2s ease;
            display: inline-block;
        }
        .expand-arrow.expanded {
            transform: rotate(90deg);
        }
        @keyframes flash {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0.3; }
        }
        @media print {
            .controls { display: none; }
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            .daily-row { display: table-row !important; }
        }
    </style>
    <script>
        let expandedMonths = new Set();
        
        function expandAllMonths() {
            const monthlyRows = document.querySelectorAll('.monthly-row');
            monthlyRows.forEach(row => {
                const monthKey = row.getAttribute('data-month');
                if (monthKey && !expandedMonths.has(monthKey)) {
                    expandMonth(monthKey);
                }
            });
            document.getElementById('expandBtn').style.display = 'none';
            document.getElementById('collapseBtn').style.display = 'inline-block';
        }
        
        function collapseAllMonths() {
            const monthlyRows = document.querySelectorAll('.monthly-row');
            monthlyRows.forEach(row => {
                const monthKey = row.getAttribute('data-month');
                if (monthKey && expandedMonths.has(monthKey)) {
                    collapseMonth(monthKey);
                }
            });
            document.getElementById('expandBtn').style.display = 'inline-block';
            document.getElementById('collapseBtn').style.display = 'none';
        }
        
        function toggleMonth(monthKey) {
            if (expandedMonths.has(monthKey)) {
                collapseMonth(monthKey);
            } else {
                expandMonth(monthKey);
            }
        }
        
        function expandMonth(monthKey) {
            expandedMonths.add(monthKey);
            const dailyRows = document.querySelectorAll(\`[data-month="\${monthKey}"].daily-row\`);
            dailyRows.forEach(row => {
                row.classList.add('show');
            });
            
            const monthRow = document.querySelector(\`[data-month="\${monthKey}"].monthly-row\`);
            if (monthRow) {
                const arrow = monthRow.querySelector('.expand-arrow');
                if (arrow) {
                    arrow.classList.add('expanded');
                }
            }
        }
        
        function collapseMonth(monthKey) {
            expandedMonths.delete(monthKey);
            const dailyRows = document.querySelectorAll(\`[data-month="\${monthKey}"].daily-row\`);
            dailyRows.forEach(row => {
                row.classList.remove('show');
            });
            
            const monthRow = document.querySelector(\`[data-month="\${monthKey}"].monthly-row\`);
            if (monthRow) {
                const arrow = monthRow.querySelector('.expand-arrow');
                if (arrow) {
                    arrow.classList.remove('expanded');
                }
            }
        }
        
        window.onload = function() {
            console.log('HTML Downloaded - Setting up table...');
            
            // Check what we actually have in the downloaded HTML
            const allRows = document.querySelectorAll('tbody tr');
            console.log('Total rows found:', allRows.length);
            
            // Let's see what's actually in the table
            allRows.forEach((row, index) => {
                const cells = row.querySelectorAll('td');
                if (cells.length > 0) {
                    const firstCellText = cells[0].textContent.trim();
                    const hasMonthlyClass = row.classList.contains('monthly-row');
                    const hasDailyClass = row.classList.contains('daily-row');
                    const dataMonth = row.getAttribute('data-month');
                    
                    console.log(\`Row \${index}: "\${firstCellText}" - Monthly: \${hasMonthlyClass}, Daily: \${hasDailyClass}, Data-month: \${dataMonth}\`);
                    
                    // If this row has the monthly-row class, make it clickable
                    if (hasMonthlyClass && cells[0]) {
                        cells[0].style.cursor = 'pointer';
                        cells[0].addEventListener('click', function(e) {
                            e.stopPropagation();
                            const monthKey = row.getAttribute('data-month');
                            console.log('Clicked month:', monthKey);
                            if (monthKey) {
                                toggleMonth(monthKey);
                            }
                        });
                    }
                }
            });
            
            const monthlyRows = document.querySelectorAll('.monthly-row');
            const dailyRows = document.querySelectorAll('.daily-row');
            console.log('Found monthly rows:', monthlyRows.length);
            console.log('Found daily rows:', dailyRows.length);
            
            // Show control buttons if there are monthly rows
            if (monthlyRows.length > 0) {
                document.getElementById('expandBtn').style.display = 'inline-block';
            } else {
                console.log('No monthly rows found - controls hidden');
            }
        }
    </script>
</head>
<body>
    <h1>Zakat History Report</h1>
    <p>Generated on: ${new Date().toLocaleDateString()}</p>
    <div class="controls">
        <button id="expandBtn" onclick="expandAllMonths()" style="display: none;">Expand All Months</button>
        <button id="collapseBtn" onclick="collapseAllMonths()" style="display: none;">Collapse All Months</button>
        <button onclick="window.print()">Print / Save as PDF</button>
    </div>
    <div style="background: rgba(255, 255, 255, 0.95); border-radius: 5px; padding: 20px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);">
      ${tableHTML}
    </div>
</body>
</html>`;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zakat-history.html';
    a.click();
    URL.revokeObjectURL(url);
    setShowDownloadMenu(false);
  };

  return (
    <div id="historySection" className="history-section-container" style={{ marginTop: '0px', width: 'fit-content', marginLeft: 'auto', marginRight: 'auto', marginBottom: '40px' }}>
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes flash {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0.3; }
          }
        `
      }} />
      <div style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '5px', padding: '20px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)', position: 'relative' }}>
        {/* Download Icon */}
        <div 
          style={{ position: 'absolute', top: '-40px', right: '15px', zIndex: 10 }} 
        >
          <button
            onClick={downloadAsHTML}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '18px',
              color: '#FFD700',
              padding: '8px',
              borderRadius: '4px',
              transition: 'color 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseOver={(e) => e.currentTarget.style.color = '#28a745'}
            onMouseOut={(e) => e.currentTarget.style.color = '#FFD700'}
            title="Download as HTML"
          >
            <span style={{ marginRight: '5px', fontSize: '14px', fontWeight: 'bold' }}>Download</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 15L7 10L8.41 8.59L11 11.17V3H13V11.17L15.59 8.59L17 10L12 15ZM19 18V20H5V18H3V20C3 21.1 3.9 22 5 22H19C20.1 22 21 21.1 21 20V18H19Z"/>
            </svg>
          </button>
        </div>
        
        <table className="history-table responsive-table" style={{ width: 'auto', borderCollapse: 'collapse', fontSize: '14px', marginTop: '20px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
              <th style={{ padding: '3px 30px', textAlign: 'left', color: '#666' }}>Date</th>
              <th style={{ padding: '3px 30px', textAlign: 'left', color: '#666' }}>Nesab Threshold</th>
              <th style={{ padding: '3px 30px', textAlign: 'left', color: '#666' }}>Net Total</th>
              <th style={{ padding: '3px 30px', textAlign: 'left', color: '#666' }}>Nesab Status</th>
            </tr>
          </thead>
          <tbody style={{ paddingTop: '3px' }}>
            {monthlyHistory.map((snapshot, index) => {
              const originalIndex = index;
              const statusColor = snapshot.zakatStatus === 'Reached Nesab' ? '#424242' : '#666666';
              const rowBorder = '';
              const monthKey = snapshot.date.substring(0, 7);
              const isExpanded = expandedMonth === monthKey;

              // Get daily entries for this month if expanded
              const dailyEntries = isExpanded
                ? history.filter(entry => {
                    const entryMonth = entry.date.substring(0, 7);
                    const entryDate = new Date(entry.date);
                    const isFirstDay = entryDate.getDate() === 1;
                    const isFirst365thDay = isFirstDay && is365thDay(entryDate);
                    
                    // Include all days except 1st of month (since 1st is already shown as monthly entry)
                    return entryMonth === monthKey && entryDate.getDate() !== 1;
                  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                : [];

              // Check if daily data already exists for this month
              const hasDailyData = history.some(entry => {
                const entryMonth = entry.date.substring(0, 7);
                const entryDate = new Date(entry.date);
                return entryMonth === monthKey && entryDate.getDate() !== 1;
              });

              // Check if we have current asset values
              const hasAssetValues = !(cryptoEntries.length === 0 && cashTotal === 0 && jewelryTotal === 0 &&
                realEstateTotal === 0 && fundTotal === 0 && stockTotal === 0);

              // All months should be expandable
              const isButtonEnabled = true;

              return (
                <>
                  <tr key={`monthly-${snapshot.date}`} 
                    className="monthly-row expandable-row"
                    data-month={monthKey}
                    style={{ 
                    borderBottom: '1px solid #f0f0f0', 
                    ...(yellowHighlightRows.has(originalIndex) ? { backgroundColor: '#ced9ef' } : {})
                  }}>
                    <td 
                      style={{ 
                        padding: '10px 30px', 
                        textAlign: 'left', 
                        cursor: 'pointer',
                        userSelect: 'none',
                        ...(yellowHighlightRows.has(originalIndex) ? { paddingTop: '15px' } : {})
                      }}
                      onClick={() => handleGenerateDaily(snapshot.date)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="expand-arrow" style={{
                          fontSize: '12px',
                          color: '#666',
                          transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                          width: '12px',
                          textAlign: 'center'
                        }}>
                          ▶
                        </span>
                        <span>
                          {new Date(snapshot.date).toLocaleDateString('en-US', {
                            year: '2-digit',
                            month: 'short'
                          })}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 30px', textAlign: 'left', color: 'gray', ...(yellowHighlightRows.has(originalIndex) ? { paddingTop: '15px' } : {}) }}>
                      ${snapshot.nisabThreshold.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    </td>
                    <td style={{ padding: '10px 30px', textAlign: 'left', color: snapshot.zakatStatus === 'Reached Nesab' ? 'crimson' : '#003d7a', ...(yellowHighlightRows.has(originalIndex) ? { paddingTop: '15px' } : {}) }}>
                      ${(snapshot.grandTotal || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    </td>
                    <td style={{ padding: '10px 30px', textAlign: 'left', color: statusColor, ...(yellowHighlightRows.has(originalIndex) ? { paddingTop: '15px' } : {}) }}>
                      {snapshot.zakatStatus === 'Did not reach Nesab' ? (isMobile ? <span style={{ color: '#003d7a' }}>NO</span> : <span style={{ color: '#003d7a' }}>Not yet</span>) : (yellowHighlightRows.has(originalIndex) ? 
                        <span style={{ color: 'crimson', fontWeight: 'bold', animation: 'flash 1s infinite' }}>{isMobile ? 'ONE YEAR' : 'One year of consecutive Nesab'}</span> : (isMobile ? <span style={{ color: 'crimson' }}>YES</span> : <span style={{ color: 'crimson' }}>Nesab Reached</span>))}
                    </td>
                  </tr>

                  {/* Daily rows */}
                  {isExpanded && dailyEntries.map((dailySnapshot, dailyIndex) => {
                    const dailyStatusColor = dailySnapshot.zakatStatus === 'Reached Nesab' ? '#424242' : '#666666';
                    const snapshotDate = new Date(dailySnapshot.date);
                    const isEligibilityDay = is365thDay(snapshotDate);
                    
                    return (
                      <tr key={`daily-${dailySnapshot.date}-${dailyIndex}`} 
                        className="daily-row"
                        data-month={monthKey}
                        style={{
                        borderBottom: '1px solid #f0f0f0',
                        backgroundColor: isEligibilityDay ? '#666666' : '#f8f9fa'
                      }}>
                        <td style={{ padding: '10px 30px', textAlign: 'left', paddingLeft: '50px', fontSize: '13px', color: isEligibilityDay ? '#ffffff' : '#666' }}>
                          {new Date(dailySnapshot.date).toLocaleDateString('en-US', {
                            year: '2-digit',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </td>
                        <td style={{ padding: '10px 30px', textAlign: 'left', fontSize: '13px', color: isEligibilityDay ? '#ffffff' : 'gray' }}>
                          ${dailySnapshot.nisabThreshold.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        </td>
                        <td style={{ padding: '10px 30px', textAlign: 'left', fontSize: '13px', color: isEligibilityDay ? '#87CEEB' : (dailySnapshot.zakatStatus === 'Reached Nesab' ? 'crimson' : '#003d7a') }}>
                          ${(dailySnapshot.grandTotal || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        </td>
                        <td style={{ padding: '10px 30px', textAlign: 'left', color: isEligibilityDay ? '#ffffff' : dailyStatusColor, fontSize: '13px' }}>
                          {isEligibilityDay ? (
                            <span style={{
                              animation: 'flash 1s infinite',
                              color: '#FFD700',
                              fontWeight: 'bold'
                            }}>
                              ZAKAT IS DUE ON THIS DAY
                            </span>
                          ) : (dailySnapshot.zakatStatus === 'Did not reach Nesab' ? (isMobile ? <span style={{ color: '#003d7a' }}>NO</span> : <span style={{ color: '#003d7a' }}>Not yet</span>) : (isMobile ? <span style={{ color: 'crimson' }}>YES</span> : <span style={{ color: 'crimson' }}>Nesab Reached</span>))}
                        </td>
                      </tr>
                    );
                  })}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
