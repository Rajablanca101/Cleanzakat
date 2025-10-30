'use client';

import { useState, useEffect } from 'react';
import { ZakatSnapshot } from '@/types';
import { loadHistoryFromLocalStorage, generateMonthlyDailyValues, saveHistoryToLocalStorage } from '@/utils/historyGenerator';
import { CashEntry, LoanEntry } from './calculators/CashCalculator';

interface CryptoEntry {
  name: string;
  amount: number;
  currentPrice: number;
}

interface HistoryTrackerProps {
  cashTotal: number;
  cashEntries: CashEntry[];
  loanEntries: LoanEntry[];
  fees: number;
  feeOption: 'subtract' | 'no-subtract';
  cryptoEntries: CryptoEntry[];
  jewelryTotal: number;
  realEstateTotal: number;
  fundTotal: number;
  stockTotal: number;
}

export default function HistoryTracker({
  cashTotal,
  cashEntries,
  loanEntries,
  fees,
  feeOption,
  cryptoEntries,
  jewelryTotal,
  realEstateTotal,
  fundTotal,
  stockTotal
}: HistoryTrackerProps) {
  const [history, setHistory] = useState<ZakatSnapshot[]>([]);
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);

  useEffect(() => {
    // Load history from localStorage on mount
    const savedHistory = loadHistoryFromLocalStorage();
    setHistory(savedHistory);
  }, []);

  // Refresh the history when localStorage changes
  const refreshHistory = () => {
    const savedHistory = loadHistoryFromLocalStorage();
    setHistory(savedHistory);
  };

  // Expose refresh function globally so it can be called from other components
  useEffect(() => {
    (window as any).refreshHistoryTracker = refreshHistory;
    return () => {
      delete (window as any).refreshHistoryTracker;
    };
  }, []);

  const handleGenerateDaily = (date: string) => {
    // Check if this month is already expanded
    const monthKey = date.substring(0, 7); // YYYY-MM format

    if (expandedMonth === monthKey) {
      // If already expanded, collapse it
      setExpandedMonth(null);
      return;
    }

    // Check if daily data already exists for this month
    const existingDailyData = history.some(entry => {
      const entryMonth = entry.date.substring(0, 7);
      const entryDate = new Date(entry.date);
      return entryMonth === monthKey && entryDate.getDate() !== 1;
    });

    if (existingDailyData) {
      // Daily data already exists, just expand it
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
      feeOption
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

  if (history.length === 0) {
    return (
      <div id="historySection" style={{ marginTop: '40px', width: '70%', marginLeft: 'auto', marginRight: 'auto', marginBottom: '40px' }}>
        <h3 style={{ color: 'white', textAlign: 'center', marginBottom: '20px', fontSize: '20px' }}>
          Asset Tracking History
        </h3>
        <div style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '15px', padding: '20px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)' }}>
          <p style={{ textAlign: 'center', color: '#666' }}>
            No saved history yet. Click &quot;Generate 24-Month History&quot; to start tracking.
          </p>
        </div>
      </div>
    );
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
  const monthlyHistory = Array.from(monthlyMap.values());

  // Identify rows that should be highlighted (12th consecutive month of reaching Nesab)
  const yellowHighlightRows = new Set<number>();
  let consecutiveReachedCount = 0;

  monthlyHistory.forEach((snapshot, index) => {
    if (snapshot.zakatStatus === 'Reached Nesab') {
      consecutiveReachedCount++;
      if (consecutiveReachedCount === 12 || (consecutiveReachedCount > 12 && consecutiveReachedCount % 12 === 0)) {
        yellowHighlightRows.add(index);
      }
    } else {
      consecutiveReachedCount = 0;
    }
  });

  return (
    <div id="historySection" style={{ marginTop: '40px', width: '70%', marginLeft: 'auto', marginRight: 'auto', marginBottom: '40px' }}>
      <h3 style={{ color: 'white', textAlign: 'center', marginBottom: '20px', fontSize: '20px' }}>
        Asset Tracking History
      </h3>
      <div style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '15px', padding: '20px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
              <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Date</th>
              <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Assets (Own)</th>
              <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Liabilities (Owe)</th>
              <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Net Total</th>
              <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Nesab Threshold</th>
              <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Reached Nesab</th>
              <th style={{ padding: '10px', textAlign: 'center', color: '#666' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {monthlyHistory.slice().reverse().map((snapshot, reverseIndex) => {
              const originalIndex = monthlyHistory.length - 1 - reverseIndex;
              const statusColor = snapshot.zakatStatus === 'Reached Nesab' ? '#c92a2a' : '#2f9e44';
              const rowBackground = yellowHighlightRows.has(originalIndex) ? 'background-color: #ffeb3b;' : '';
              const monthKey = snapshot.date.substring(0, 7);
              const isExpanded = expandedMonth === monthKey;

              // Get daily entries for this month if expanded
              const dailyEntries = isExpanded
                ? history.filter(entry => {
                    const entryMonth = entry.date.substring(0, 7);
                    const entryDate = new Date(entry.date);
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

              // Button should be enabled if daily data exists OR if we have asset values to generate it
              const isButtonEnabled = hasDailyData || hasAssetValues;

              return (
                <>
                  <tr key={`monthly-${snapshot.date}`} style={{ borderBottom: '1px solid #f0f0f0', ...(rowBackground ? { backgroundColor: '#ffeb3b' } : {}) }}>
                    <td style={{ padding: '10px', textAlign: 'left' }}>{snapshot.dateFormatted}</td>
                    <td style={{ padding: '10px', textAlign: 'left', fontWeight: 'bold', color: '#2f9e44' }}>
                      ${(snapshot.totalAssets || snapshot.grandTotal || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    </td>
                    <td style={{ padding: '10px', textAlign: 'left', fontWeight: 'bold', color: '#c92a2a' }}>
                      ${(snapshot.totalLiabilities || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    </td>
                    <td style={{ padding: '10px', textAlign: 'left', fontWeight: 'bold' }}>
                      ${((snapshot.totalAssets || snapshot.grandTotal || 0) - (snapshot.totalLiabilities || 0)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    </td>
                    <td style={{ padding: '10px', textAlign: 'left' }}>
                      ${snapshot.nisabThreshold.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    </td>
                    <td style={{ padding: '10px', textAlign: 'left', color: statusColor, fontWeight: 'bold' }}>
                      {snapshot.zakatStatus}{yellowHighlightRows.has(originalIndex) ? ' (12 months!)' : ''}
                    </td>
                    <td style={{ padding: '10px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleGenerateDaily(snapshot.date)}
                        disabled={!isButtonEnabled}
                        style={{
                          background: isExpanded
                            ? 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)'
                            : isButtonEnabled
                            ? 'linear-gradient(135deg, #20c997 0%, #12b886 100%)'
                            : 'linear-gradient(135deg, #999 0%, #777 100%)',
                          color: 'white',
                          border: 'none',
                          padding: '6px 12px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          borderRadius: '15px',
                          cursor: isButtonEnabled ? 'pointer' : 'not-allowed',
                          boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
                          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                          whiteSpace: 'nowrap',
                          opacity: isButtonEnabled ? 1 : 0.6
                        }}
                        onMouseOver={(e) => {
                          if (isButtonEnabled) {
                            e.currentTarget.style.transform = 'scale(1.05)';
                            e.currentTarget.style.boxShadow = '0 3px 8px rgba(0, 0, 0, 0.3)';
                          }
                        }}
                        onMouseOut={(e) => {
                          if (isButtonEnabled) {
                            e.currentTarget.style.transform = 'scale(1)';
                            e.currentTarget.style.boxShadow = '0 2px 5px rgba(0, 0, 0, 0.2)';
                          }
                        }}
                        title={
                          !isButtonEnabled
                            ? "Enter asset values to generate daily data"
                            : isExpanded
                            ? "Hide daily values"
                            : "Show daily values"
                        }
                      >
                        {isExpanded ? 'Hide Daily' : 'Show Daily'}
                      </button>
                    </td>
                  </tr>

                  {/* Daily rows */}
                  {isExpanded && dailyEntries.map((dailySnapshot, dailyIndex) => {
                    const dailyStatusColor = dailySnapshot.zakatStatus === 'Reached Nesab' ? '#c92a2a' : '#2f9e44';
                    return (
                      <tr key={`daily-${dailySnapshot.date}`} style={{
                        borderBottom: '1px solid #f0f0f0',
                        backgroundColor: '#f8f9fa'
                      }}>
                        <td style={{ padding: '10px', textAlign: 'left', paddingLeft: '30px', fontSize: '13px', color: '#666' }}>
                          {dailySnapshot.dateFormatted}
                        </td>
                        <td style={{ padding: '10px', textAlign: 'left', fontSize: '13px', color: '#2f9e44' }}>
                          ${(dailySnapshot.totalAssets || dailySnapshot.grandTotal || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        </td>
                        <td style={{ padding: '10px', textAlign: 'left', fontSize: '13px', color: '#c92a2a' }}>
                          ${(dailySnapshot.totalLiabilities || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        </td>
                        <td style={{ padding: '10px', textAlign: 'left', fontSize: '13px' }}>
                          ${((dailySnapshot.totalAssets || dailySnapshot.grandTotal || 0) - (dailySnapshot.totalLiabilities || 0)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        </td>
                        <td style={{ padding: '10px', textAlign: 'left', fontSize: '13px' }}>
                          ${dailySnapshot.nisabThreshold.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        </td>
                        <td style={{ padding: '10px', textAlign: 'left', color: dailyStatusColor, fontSize: '13px' }}>
                          {dailySnapshot.zakatStatus}
                        </td>
                        <td style={{ padding: '10px', textAlign: 'center' }}>
                          {/* Empty cell for daily rows */}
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
