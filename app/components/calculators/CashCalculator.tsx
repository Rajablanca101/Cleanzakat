'use client';

import { useState, useEffect } from 'react';

interface CashCalculatorProps {
  onTotalChange: (total: number) => void;
  onCashEntriesChange?: (entries: CashEntry[]) => void;
  onLoanEntriesChange?: (entries: LoanEntry[]) => void;
}

export interface CashEntry {
  id: number;
  amount: number;
  date: string;
}

export interface LoanEntry {
  id: number;
  amount: number;
  date: string;
}

export default function CashCalculator({ onTotalChange, onCashEntriesChange, onLoanEntriesChange }: CashCalculatorProps) {
  const [cashEntries, setCashEntries] = useState<CashEntry[]>([
    { id: 1, amount: 0, date: '' }
  ]);
  const [nextCashId, setNextCashId] = useState(2);
  const [loanEntries, setLoanEntries] = useState<LoanEntry[]>([
    { id: 1, amount: 0, date: '' }
  ]);
  const [nextLoanId, setNextLoanId] = useState(2);
  const [fees, setFees] = useState<number>(0);
  const [feeOption, setFeeOption] = useState<'subtract' | 'no-subtract'>('subtract');

  useEffect(() => {
    const totalCash = cashEntries.reduce((sum, entry) => sum + entry.amount, 0);
    const totalLoan = loanEntries.reduce((sum, entry) => sum + entry.amount, 0);
    const netTotal = totalCash - totalLoan;
    onTotalChange(netTotal);

    // Pass the entries to parent if callbacks are provided
    if (onCashEntriesChange) {
      onCashEntriesChange(cashEntries);
    }
    if (onLoanEntriesChange) {
      onLoanEntriesChange(loanEntries);
    }
  }, [cashEntries, loanEntries, fees, feeOption, onTotalChange, onCashEntriesChange, onLoanEntriesChange]);

  const addCashEntry = () => {
    setCashEntries([...cashEntries, { id: nextCashId, amount: 0, date: '' }]);
    setNextCashId(nextCashId + 1);
  };

  const removeCashEntry = (id: number) => {
    if (cashEntries.length > 1) {
      setCashEntries(cashEntries.filter(entry => entry.id !== id));
    }
  };

  const updateCashEntry = (id: number, field: 'amount' | 'date', value: number | string) => {
    setCashEntries(cashEntries.map(entry =>
      entry.id === id ? { ...entry, [field]: value } : entry
    ));
  };

  const addLoanEntry = () => {
    setLoanEntries([...loanEntries, { id: nextLoanId, amount: 0, date: '' }]);
    setNextLoanId(nextLoanId + 1);
  };

  const removeLoanEntry = (id: number) => {
    if (loanEntries.length > 1) {
      setLoanEntries(loanEntries.filter(entry => entry.id !== id));
    }
  };

  const updateLoanEntry = (id: number, field: 'amount' | 'date', value: number | string) => {
    setLoanEntries(loanEntries.map(entry =>
      entry.id === id ? { ...entry, [field]: value } : entry
    ));
  };

  const totalCash = cashEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const totalLoan = loanEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const total = totalCash - totalLoan;

  return (
    <div className="labeled-box">
      <div className="calculator-box">
        <span style={{ position: 'absolute', top: '10px', left: '15px', fontSize: '20px', fontWeight: 'bold', color: '#764ba2', background: 'white', padding: '0 5px' }}>
          A
        </span>
        <div className="label" style={{ fontSize: '12px', marginBottom: '6px' }}>Cash & Loans</div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around' }}>
          {/* Cash in Bank Rows */}
          <div style={{ margin: '10px 0' }}>
            <div className="label" style={{ fontSize: '11px', marginBottom: '4px', textAlign: 'left', color: '#666' }}>
              Cash in Bank
            </div>
            {cashEntries.map((entry, index) => (
              <div key={entry.id} style={{ display: 'flex', gap: '10px', marginBottom: index < cashEntries.length - 1 ? '8px' : '0' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                  <input
                    type="number"
                    value={entry.amount || ''}
                    onChange={(e) => updateCashEntry(entry.id, 'amount', parseFloat(e.target.value) || 0)}
                    placeholder="Amount"
                    step="any"
                    min="0"
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <input
                    type="date"
                    value={entry.date}
                    onChange={(e) => updateCashEntry(entry.id, 'date', e.target.value)}
                  />
                </div>
                {index === cashEntries.length - 1 ? (
                  <button
                    onClick={addCashEntry}
                    style={{
                      padding: '8px 12px',
                      fontSize: '18px',
                      background: 'linear-gradient(135deg, #20c997 0%, #12b886 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      lineHeight: '1',
                      flexShrink: 0,
                      height: '38px',
                      minWidth: '38px'
                    }}
                    title="Add another cash entry"
                  >
                    +
                  </button>
                ) : (
                  <button
                    onClick={() => removeCashEntry(entry.id)}
                    style={{
                      padding: '8px 12px',
                      fontSize: '18px',
                      background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      lineHeight: '1',
                      flexShrink: 0,
                      height: '38px',
                      minWidth: '38px'
                    }}
                    title="Remove this cash entry"
                  >
                    −
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Credit Card Loans Rows */}
          <div style={{ margin: '10px 0' }}>
            <div className="label" style={{ fontSize: '11px', marginBottom: '4px', textAlign: 'left', color: '#666' }}>
              Credit Card Loans
            </div>
            {loanEntries.map((entry, index) => (
              <div key={entry.id} style={{ display: 'flex', gap: '10px', marginBottom: index < loanEntries.length - 1 ? '8px' : '0' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                  <input
                    type="number"
                    value={entry.amount || ''}
                    onChange={(e) => updateLoanEntry(entry.id, 'amount', parseFloat(e.target.value) || 0)}
                    placeholder="Amount"
                    step="any"
                    min="0"
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <input
                    type="date"
                    value={entry.date}
                    onChange={(e) => updateLoanEntry(entry.id, 'date', e.target.value)}
                  />
                </div>
                {index === loanEntries.length - 1 ? (
                  <button
                    onClick={addLoanEntry}
                    style={{
                      padding: '8px 12px',
                      fontSize: '18px',
                      background: 'linear-gradient(135deg, #20c997 0%, #12b886 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      lineHeight: '1',
                      flexShrink: 0,
                      height: '38px',
                      minWidth: '38px'
                    }}
                    title="Add another loan entry"
                  >
                    +
                  </button>
                ) : (
                  <button
                    onClick={() => removeLoanEntry(entry.id)}
                    style={{
                      padding: '8px 12px',
                      fontSize: '18px',
                      background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      lineHeight: '1',
                      flexShrink: 0,
                      height: '38px',
                      minWidth: '38px'
                    }}
                    title="Remove this loan entry"
                  >
                    −
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={{ margin: '8px 0', padding: '8px 0' }}>
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '5px', cursor: 'pointer', textAlign: 'left' }}>
              <input
                type="radio"
                name="cashFeeOption"
                value="subtract"
                checked={feeOption === 'subtract'}
                onChange={() => setFeeOption('subtract')}
                style={{ marginRight: '5px', flexShrink: 0 }}
              />
              <span>Penalties, fees and taxes subtracted</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer', textAlign: 'left' }}>
              <input
                type="radio"
                name="cashFeeOption"
                value="no-subtract"
                checked={feeOption === 'no-subtract'}
                onChange={() => setFeeOption('no-subtract')}
                style={{ marginRight: '5px', flexShrink: 0 }}
              />
              <span>Penalties, fees and taxes not subtracted</span>
            </label>
          </div>

          {feeOption === 'no-subtract' && (
            <div style={{ margin: '10px 0', paddingTop: '10px', borderTop: '1px solid #e0e0e0' }}>
              <div className="label" style={{ fontSize: '11px', marginBottom: '4px', textAlign: 'left', color: '#666' }}>
                Fees, Tax, and Penalties
              </div>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                <input
                  type="number"
                  value={fees || ''}
                  onChange={(e) => setFees(parseFloat(e.target.value) || 0)}
                  placeholder="Enter total fees"
                  step="any"
                  min="0"
                />
              </div>
            </div>
          )}
        </div>

        <div className="result">
          <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Total: </span>
          <span style={{ color: total < 0 ? '#ff0000' : '#333' }}>
            ${total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          </span>
        </div>
      </div>
    </div>
  );
}
