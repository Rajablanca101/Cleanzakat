'use client';

import {
  generate24MonthHistory,
  saveHistoryToLocalStorage
} from '@/utils/historyGenerator';
import { CashEntry, LoanEntry } from './calculators/CashCalculator';

interface CryptoEntry {
  name: string;
  amount: number;
  currentPrice: number;
}

interface HistoryControlsProps {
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
  grandTotal: number;
}

export default function HistoryControls({
  cashTotal,
  cashEntries,
  loanEntries,
  fees,
  feeOption,
  cryptoEntries,
  jewelryTotal,
  realEstateTotal,
  fundTotal,
  stockTotal,
  grandTotal
}: HistoryControlsProps) {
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
      stockTotal,
      cashEntries,
      loanEntries,
      fees,
      feeOption
    );

    saveHistoryToLocalStorage(history);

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

  // Don't render the button if grand total is 0
  if (grandTotal === 0) {
    return null;
  }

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
    </div>
  );
}
