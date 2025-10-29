'use client';

import { useState, useEffect } from 'react';
import { ZakatSnapshot } from '@/types';
import { loadHistoryFromLocalStorage, generateMonthlyDailyValues, saveHistoryToLocalStorage } from '@/utils/historyGenerator';

interface CryptoEntry {
  name: string;
  amount: number;
  currentPrice: number;
}

interface HistoryTrackerProps {
  cashTotal: number;
  cryptoEntries: CryptoEntry[];
  jewelryTotal: number;
  realEstateTotal: number;
  fundTotal: number;
  stockTotal: number;
}

export default function HistoryTracker({
  cashTotal,
  cryptoEntries,
  jewelryTotal,
  realEstateTotal,
  fundTotal,
  stockTotal
}: HistoryTrackerProps) {
  const [history, setHistory] = useState<ZakatSnapshot[]>([]);
  const [dailyData, setDailyData] = useState<ZakatSnapshot[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>('');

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
    if (cryptoEntries.length === 0 && cashTotal === 0 && jewelryTotal === 0 &&
        realEstateTotal === 0 && fundTotal === 0 && stockTotal === 0) {
      alert('Please enter some asset values first.');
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
      stockTotal
    );

    // Load existing history and merge with new daily data
    const existingHistory = loadHistoryFromLocalStorage();

    // Filter out ALL entries for this specific month (including the 1st)
    // The daily generation will include all days including the 1st
    const monthStart = new Date(year, month - 1, 1).toISOString().substring(0, 7); // YYYY-MM
    const filteredHistory = existingHistory.filter(entry => {
      const entryMonth = entry.date.substring(0, 7);
      // Keep only entries that are NOT in this month
      return entryMonth !== monthStart;
    });

    // Add the new daily entries
    const mergedHistory = [...filteredHistory, ...dailyHistory];

    // Sort by date
    mergedHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    saveHistoryToLocalStorage(mergedHistory);
    refreshHistory();

    // Set daily data to display in table
    const monthName = new Date(year, month - 1, 1).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    setSelectedMonth(monthName);
    setDailyData(dailyHistory);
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

  // Filter to only show monthly entries (1st of each month)
  const monthlyHistory = history.filter(snapshot => {
    const date = new Date(snapshot.date);
    return date.getDate() === 1;
  });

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
              <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Total Assets</th>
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

              return (
                <tr key={`monthly-${snapshot.date}`} style={{ borderBottom: '1px solid #f0f0f0', ...(rowBackground ? { backgroundColor: '#ffeb3b' } : {}) }}>
                  <td style={{ padding: '10px', textAlign: 'left' }}>{snapshot.dateFormatted}</td>
                  <td style={{ padding: '10px', textAlign: 'left', fontWeight: 'bold' }}>
                    ${snapshot.grandTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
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
                      style={{
                        background: 'linear-gradient(135deg, #6c63ff 0%, #4834d4 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        borderRadius: '15px',
                        cursor: 'pointer',
                        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
                        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                        whiteSpace: 'nowrap'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'scale(1.05)';
                        e.currentTarget.style.boxShadow = '0 3px 8px rgba(0, 0, 0, 0.3)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.boxShadow = '0 2px 5px rgba(0, 0, 0, 0.2)';
                      }}
                      title="Generate daily values for this month"
                    >
                      Generate Daily
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Daily Data Table */}
      {dailyData.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h4 style={{ color: 'white', fontSize: '18px', margin: 0 }}>
              Daily Breakdown - {selectedMonth}
            </h4>
            <button
              onClick={() => {
                setDailyData([]);
                setSelectedMonth('');
              }}
              style={{
                background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                fontSize: '12px',
                fontWeight: 'bold',
                borderRadius: '20px',
                cursor: 'pointer',
                boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.boxShadow = '0 3px 8px rgba(0, 0, 0, 0.3)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = '0 2px 5px rgba(0, 0, 0, 0.2)';
              }}
            >
              Close Daily View
            </button>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '15px', padding: '20px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)', maxHeight: '500px', overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead style={{ position: 'sticky', top: 0, background: 'rgba(255, 255, 255, 0.95)', zIndex: 1 }}>
                <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
                  <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Date</th>
                  <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Total Assets</th>
                  <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Nesab Threshold</th>
                  <th style={{ padding: '10px', textAlign: 'left', color: '#666' }}>Reached Nesab</th>
                </tr>
              </thead>
              <tbody>
                {dailyData.slice().reverse().map((snapshot, index) => {
                  const statusColor = snapshot.zakatStatus === 'Reached Nesab' ? '#c92a2a' : '#2f9e44';

                  return (
                    <tr key={`daily-${snapshot.date}-${index}`} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '10px', textAlign: 'left' }}>{snapshot.dateFormatted}</td>
                      <td style={{ padding: '10px', textAlign: 'left', fontWeight: 'bold' }}>
                        ${snapshot.grandTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'left' }}>
                        ${snapshot.nisabThreshold.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'left', color: statusColor, fontWeight: 'bold' }}>
                        {snapshot.zakatStatus}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Summary Stats */}
            <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '10px', display: 'flex', justifyContent: 'space-around' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>Total Days</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#333' }}>{dailyData.length}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>Days Reached Nesab</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#c92a2a' }}>
                  {dailyData.filter(d => d.zakatStatus === 'Reached Nesab').length}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>Days Did Not Reach</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2f9e44' }}>
                  {dailyData.filter(d => d.zakatStatus === 'Did not reach Nesab').length}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
