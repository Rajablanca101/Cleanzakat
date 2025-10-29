'use client';

import { useState, useEffect } from 'react';
import { ZakatSnapshot } from '@/types';
import { loadHistoryFromLocalStorage } from '@/utils/historyGenerator';

export default function HistoryTracker() {
  const [history, setHistory] = useState<ZakatSnapshot[]>([]);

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

  // Identify rows that should be highlighted (12th consecutive month of reaching Nesab)
  const yellowHighlightRows = new Set<number>();
  let consecutiveReachedCount = 0;

  history.forEach((snapshot, index) => {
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
            </tr>
          </thead>
          <tbody>
            {history.slice().reverse().map((snapshot, reverseIndex) => {
              const originalIndex = history.length - 1 - reverseIndex;
              const statusColor = snapshot.zakatStatus === 'Reached Nesab' ? '#c92a2a' : '#2f9e44';
              const rowBackground = yellowHighlightRows.has(originalIndex) ? 'background-color: #ffeb3b;' : '';

              return (
                <tr key={snapshot.date} style={{ borderBottom: '1px solid #f0f0f0', ...(rowBackground ? { backgroundColor: '#ffeb3b' } : {}) }}>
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
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
