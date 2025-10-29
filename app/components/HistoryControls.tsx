'use client';

import { useState, useEffect } from 'react';
import {
  generate24MonthHistory,
  generateMonthlyDailyValues,
  saveHistoryToLocalStorage
} from '@/utils/historyGenerator';

interface CryptoEntry {
  name: string;
  amount: number;
  currentPrice: number;
}

interface HistoryControlsProps {
  cashTotal: number;
  cryptoEntries: CryptoEntry[];
  jewelryTotal: number;
  realEstateTotal: number;
  fundTotal: number;
  stockTotal: number;
}

export default function HistoryControls({
  cashTotal,
  cryptoEntries,
  jewelryTotal,
  realEstateTotal,
  fundTotal,
  stockTotal
}: HistoryControlsProps) {
  const [selectedMonth, setSelectedMonth] = useState('');
  const [months, setMonths] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    // Populate month selector with last 24 months
    const currentDate = new Date();
    const monthOptions = [];

    for (let i = 23; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setMonth(currentDate.getMonth() - i);
      const monthYear = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      const value = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;

      monthOptions.push({ value, label: monthYear });
    }

    setMonths(monthOptions);
  }, []);

  const handleGenerate24MonthHistory = () => {
    if (cryptoEntries.length === 0 && cashTotal === 0 && jewelryTotal === 0 &&
        realEstateTotal === 0 && fundTotal === 0 && stockTotal === 0) {
      alert('Please enter some asset values first before generating historical tracking.');
      return;
    }

    const history = generate24MonthHistory(
      cashTotal,
      cryptoEntries,
      jewelryTotal,
      realEstateTotal,
      fundTotal,
      stockTotal
    );

    saveHistoryToLocalStorage(history);

    // Refresh the history tracker
    if ((window as any).refreshHistoryTracker) {
      (window as any).refreshHistoryTracker();
    }

    // History generated successfully - no alert needed
  };

  const handleGenerateMonthlyDetails = () => {
    if (!selectedMonth) {
      alert('Please select a month first.');
      return;
    }

    if (cryptoEntries.length === 0 && cashTotal === 0 && jewelryTotal === 0 &&
        realEstateTotal === 0 && fundTotal === 0 && stockTotal === 0) {
      alert('Please enter some asset values first.');
      return;
    }

    const [year, month] = selectedMonth.split('-').map(Number);
    const history = generateMonthlyDailyValues(
      year,
      month,
      cashTotal,
      cryptoEntries,
      jewelryTotal,
      realEstateTotal,
      fundTotal,
      stockTotal
    );

    saveHistoryToLocalStorage(history);

    // Refresh the history tracker
    if ((window as any).refreshHistoryTracker) {
      (window as any).refreshHistoryTracker();
    }

    // Show summary
    const zakatableDays = history.filter(h => h.zakatStatus === 'Reached Nesab').length;
    const nonZakatableDays = history.filter(h => h.zakatStatus === 'Did not reach Nesab').length;
    const monthName = new Date(year, month - 1, 1).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    const daysInMonth = history.length;

    alert(`Daily Values Generated for ${monthName}!\n\nDays in month: ${daysInMonth}\n• Days Reached Nesab: ${zakatableDays}\n• Days Did Not Reach Nesab: ${nonZakatableDays}\n\nAll values calculated at 00:30:00 AM each day.`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '40px' }}>
      <button
        onClick={handleGenerate24MonthHistory}
        style={{
          background: 'linear-gradient(135deg, #20c997 0%, #12b886 100%)',
          color: 'white',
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
        title="Generate 24 months of historical data based on current values"
      >
        Generate 24-Month History
      </button>

      <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          style={{
            padding: '8px 15px',
            fontSize: '14px',
            border: '2px solid #20c997',
            borderRadius: '20px',
            background: 'white',
            color: '#333',
            cursor: 'pointer'
          }}
        >
          <option value="">Select a month...</option>
          {months.map(month => (
            <option key={month.value} value={month.value}>
              {month.label}
            </option>
          ))}
        </select>
        <button
          onClick={handleGenerateMonthlyDetails}
          style={{
            background: 'linear-gradient(135deg, #6c63ff 0%, #4834d4 100%)',
            color: 'white',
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
          title="Generate daily values for the selected month"
        >
          Generate Daily Values for Month
        </button>
      </div>
    </div>
  );
}
