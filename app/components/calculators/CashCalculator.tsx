'use client';

import { useState, useEffect } from 'react';

interface CashCalculatorProps {
  onTotalChange: (total: number) => void;
  onCashEntriesChange?: (entries: CashEntry[]) => void;
  onLoanEntriesChange?: (entries: LoanEntry[]) => void;
  onFeesChange?: (fees: number, feeOption: 'subtract' | 'no-subtract') => void;
}

export interface CashEntry {
  id: number;
  amount: number;
  date: string;
  noCash?: boolean;
}

export interface LoanEntry {
  id: number;
  amount: number;
  date: string;
  noLoan?: boolean;
}

export default function CashCalculator({ onTotalChange, onCashEntriesChange, onLoanEntriesChange, onFeesChange }: CashCalculatorProps) {
  const [cashEntries, setCashEntries] = useState<CashEntry[]>([
    { id: 1, amount: 0, date: '', noCash: false }
  ]);
  const [nextCashId, setNextCashId] = useState(2);
  const [loanEntries, setLoanEntries] = useState<LoanEntry[]>([
    { id: 1, amount: 0, date: '', noLoan: false }
  ]);
  const [nextLoanId, setNextLoanId] = useState(2);
  const [fees, setFees] = useState<number>(0);
  const [feeOption, setFeeOption] = useState<'subtract' | 'no-subtract'>('subtract');

  useEffect(() => {
    // Cash fields are required - check if any cash entry has empty date or no valid number amount
    // Exclude entries marked as "No cash"
    const activeCashEntries = cashEntries.filter(entry => !entry.noCash);
    const hasEmptyCashDate = activeCashEntries.some(entry => !entry.date || entry.date.trim() === '');
    const hasEmptyCashAmount = activeCashEntries.some(entry => 
      entry.amount === '' || entry.amount === null || entry.amount === undefined || 
      (!entry.amount && entry.amount !== 0)
    );
    
    // Loan fields are optional - only validate if they have values
    // Exclude entries marked as "No loan"
    const activeLoanEntries = loanEntries.filter(entry => !entry.noLoan);
    const hasIncompleteLoanEntries = activeLoanEntries.some(entry => {
      const hasAmount = (entry.amount || entry.amount === 0) && entry.amount !== '';
      const hasDate = entry.date && entry.date.trim() !== '';
      // If either amount or date is filled, both must be filled
      return (hasAmount && !hasDate) || (!hasAmount && hasDate);
    });
    
    // Check if fees field is required but empty
    const isFeesRequired = feeOption === 'no-subtract';
    const hasEmptyFees = isFeesRequired && (!fees || fees === 0);
    
    if (hasEmptyCashDate || hasEmptyCashAmount || hasIncompleteLoanEntries || hasEmptyFees) {
      // Don't perform any calculations if any required fields are missing
      onTotalChange(0);
      if (onCashEntriesChange) {
        onCashEntriesChange([]);
      }
      if (onLoanEntriesChange) {
        onLoanEntriesChange([]);
      }
      if (onFeesChange) {
        onFeesChange(fees, feeOption);
      }
      return;
    }
    
    // All required fields are filled - calculate normally
    // Only include active cash entries (not marked as "No cash")
    const totalCash = cashEntries
      .filter(entry => !entry.noCash)
      .reduce((sum, entry) => sum + (typeof entry.amount === 'number' ? entry.amount : 0), 0);
    
    // Only include loan entries that have both amount and date filled and are not marked as "No loan"
    const validLoanEntries = loanEntries.filter(entry => {
      if (entry.noLoan) return false;
      const hasAmount = (entry.amount || entry.amount === 0) && entry.amount !== '';
      const hasDate = entry.date && entry.date.trim() !== '';
      return hasAmount && hasDate;
    });
    const totalLoan = validLoanEntries.reduce((sum, entry) => sum + (typeof entry.amount === 'number' ? entry.amount : 0), 0);
    
    // Add fees to liabilities if "no-subtract" option is selected
    const feesAsLiability = feeOption === 'no-subtract' ? fees : 0;
    const netTotal = totalCash - totalLoan - feesAsLiability;
    onTotalChange(netTotal);

    // Pass cash entries and only valid loan entries to parent
    if (onCashEntriesChange) {
      onCashEntriesChange(cashEntries);
    }
    if (onLoanEntriesChange) {
      onLoanEntriesChange(validLoanEntries);
    }
    if (onFeesChange) {
      onFeesChange(fees, feeOption);
    }
  }, [cashEntries, loanEntries, fees, feeOption, onTotalChange, onCashEntriesChange, onLoanEntriesChange, onFeesChange]);

  const addCashEntry = () => {
    // Check if all existing cash entries have dates filled
    const hasEmptyDates = cashEntries.some(entry => !entry.date || entry.date.trim() === '');
    if (hasEmptyDates) {
      alert('Please fill in the date for all existing cash entries before adding a new one.');
      return;
    }
    setCashEntries([...cashEntries, { id: nextCashId, amount: 0, date: '', noCash: false }]);
    setNextCashId(nextCashId + 1);
  };

  const removeCashEntry = (id: number) => {
    if (cashEntries.length > 1) {
      setCashEntries(cashEntries.filter(entry => entry.id !== id));
    }
  };

  const updateCashEntry = (id: number, field: 'amount' | 'date' | 'noCash', value: number | string | boolean) => {
    setCashEntries(cashEntries.map(entry =>
      entry.id === id ? { ...entry, [field]: value } : entry
    ));
  };

  const addLoanEntry = () => {
    // Check if all existing loan entries have dates filled
    const hasEmptyDates = loanEntries.some(entry => !entry.date || entry.date.trim() === '');
    if (hasEmptyDates) {
      alert('Please fill in the date for all existing loan entries before adding a new one.');
      return;
    }
    setLoanEntries([...loanEntries, { id: nextLoanId, amount: 0, date: '', noLoan: false }]);
    setNextLoanId(nextLoanId + 1);
  };

  const removeLoanEntry = (id: number) => {
    if (loanEntries.length > 1) {
      setLoanEntries(loanEntries.filter(entry => entry.id !== id));
    }
  };

  const updateLoanEntry = (id: number, field: 'amount' | 'date' | 'noLoan', value: number | string | boolean) => {
    setLoanEntries(loanEntries.map(entry =>
      entry.id === id ? { ...entry, [field]: value } : entry
    ));
  };

  // Calculate display totals and check if all required fields are complete
  // Exclude entries marked as "No cash"
  const activeCashEntriesForDisplay = cashEntries.filter(entry => !entry.noCash);
  const hasEmptyCashDate = activeCashEntriesForDisplay.some(entry => !entry.date || entry.date.trim() === '');
  const hasEmptyCashAmount = activeCashEntriesForDisplay.some(entry => 
    entry.amount === '' || entry.amount === null || entry.amount === undefined || 
    (!entry.amount && entry.amount !== 0)
  );
  
  // Loan fields are optional - only validate if they have values
  // Exclude entries marked as "No loan"
  const activeLoanEntriesForDisplay = loanEntries.filter(entry => !entry.noLoan);
  const hasIncompleteLoanEntries = activeLoanEntriesForDisplay.some(entry => {
    const hasAmount = (entry.amount || entry.amount === 0) && entry.amount !== '';
    const hasDate = entry.date && entry.date.trim() !== '';
    // If either amount or date is filled, both must be filled
    return (hasAmount && !hasDate) || (!hasAmount && hasDate);
  });
  
  const isFeesRequired = feeOption === 'no-subtract';
  const hasEmptyFees = isFeesRequired && (!fees || fees === 0);
  const allFieldsComplete = !hasEmptyCashDate && !hasEmptyCashAmount && !hasIncompleteLoanEntries && !hasEmptyFees;
  
  let total = 0;
  if (allFieldsComplete) {
    const totalCash = cashEntries
      .filter(entry => !entry.noCash)
      .reduce((sum, entry) => sum + (typeof entry.amount === 'number' ? entry.amount : 0), 0);
    
    // Only include loan entries that have both amount and date filled and are not marked as "No loan"
    const validLoanEntries = loanEntries.filter(entry => {
      if (entry.noLoan) return false;
      const hasAmount = (entry.amount || entry.amount === 0) && entry.amount !== '';
      const hasDate = entry.date && entry.date.trim() !== '';
      return hasAmount && hasDate;
    });
    const totalLoan = validLoanEntries.reduce((sum, entry) => sum + (typeof entry.amount === 'number' ? entry.amount : 0), 0);
    
    // Add fees to liabilities if "no-subtract" option is selected
    const feesAsLiability = feeOption === 'no-subtract' ? fees : 0;
    total = totalCash - totalLoan - feesAsLiability;
  }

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
              <div key={entry.id} style={{ marginBottom: index < cashEntries.length - 1 ? '8px' : '0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name={`cashOption-${entry.id}`}
                      checked={!entry.noCash}
                      onChange={() => updateCashEntry(entry.id, 'noCash', false)}
                      style={{ marginRight: '4px' }}
                    />
                    <span>Has cash</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name={`cashOption-${entry.id}`}
                      checked={entry.noCash}
                      onChange={() => updateCashEntry(entry.id, 'noCash', true)}
                      style={{ marginRight: '4px' }}
                    />
                    <span>No cash</span>
                  </label>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                    <input
                      type="number"
                      value={entry.amount || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || value === null || value === undefined) {
                          updateCashEntry(entry.id, 'amount', '');
                        } else {
                          updateCashEntry(entry.id, 'amount', parseFloat(value));
                        }
                      }}
                      placeholder="Amount"
                      step="any"
                      min="0"
                      disabled={entry.noCash}
                      style={{ 
                        opacity: entry.noCash ? 0.5 : 1,
                        backgroundColor: entry.noCash ? '#f5f5f5' : 'white'
                      }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <input
                      type="date"
                      value={entry.date}
                      onChange={(e) => updateCashEntry(entry.id, 'date', e.target.value)}
                      onClick={(e) => e.currentTarget.showPicker?.()}
                      required
                      disabled={entry.noCash}
                      style={{
                        width: '100%',
                        cursor: entry.noCash ? 'not-allowed' : 'pointer',
                        padding: '8px 12px',
                        opacity: entry.noCash ? 0.5 : 1,
                        backgroundColor: entry.noCash ? '#f5f5f5' : 'white'
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
              <div>
                {cashEntries.length > 1 && (
                  <button
                    onClick={() => removeCashEntry(cashEntries[cashEntries.length - 1].id)}
                    style={{
                      padding: '0',
                      fontSize: '16px',
                      background: 'transparent',
                      color: '#999',
                      border: '1px solid #ddd',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      fontWeight: 'normal',
                      lineHeight: '1',
                      flexShrink: 0,
                      width: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    title="Remove last cash entry"
                  >
                    −
                  </button>
                )}
              </div>
              <button
                onClick={addCashEntry}
                style={{
                  padding: '4px 8px',
                  fontSize: '16px',
                  background: 'transparent',
                  color: '#666',
                  border: '1px solid #ddd',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontWeight: 'normal',
                  lineHeight: '1',
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Add another cash entry"
              >
                +
              </button>
            </div>
          </div>

          {/* Credit Card Loans Rows */}
          <div style={{ margin: '10px 0' }}>
            <div className="label" style={{ fontSize: '11px', marginBottom: '4px', textAlign: 'left', color: '#666' }}>
              Credit Card Loans
            </div>
            {loanEntries.map((entry, index) => (
              <div key={entry.id} style={{ marginBottom: index < loanEntries.length - 1 ? '8px' : '0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name={`loanOption-${entry.id}`}
                      checked={!entry.noLoan}
                      onChange={() => updateLoanEntry(entry.id, 'noLoan', false)}
                      style={{ marginRight: '4px' }}
                    />
                    <span>Has loan</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name={`loanOption-${entry.id}`}
                      checked={entry.noLoan}
                      onChange={() => updateLoanEntry(entry.id, 'noLoan', true)}
                      style={{ marginRight: '4px' }}
                    />
                    <span>No loan</span>
                  </label>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                    <input
                      type="number"
                      value={entry.amount || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || value === null || value === undefined) {
                          updateLoanEntry(entry.id, 'amount', '');
                        } else {
                          updateLoanEntry(entry.id, 'amount', parseFloat(value));
                        }
                      }}
                      placeholder="Amount"
                      step="any"
                      min="0"
                      disabled={entry.noLoan}
                      style={{ 
                        opacity: entry.noLoan ? 0.5 : 1,
                        backgroundColor: entry.noLoan ? '#f5f5f5' : 'white'
                      }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <input
                      type="date"
                      value={entry.date}
                      onChange={(e) => updateLoanEntry(entry.id, 'date', e.target.value)}
                      onClick={(e) => e.currentTarget.showPicker?.()}
                      required
                      disabled={entry.noLoan}
                      style={{
                        width: '100%',
                        cursor: entry.noLoan ? 'not-allowed' : 'pointer',
                        padding: '8px 12px',
                        opacity: entry.noLoan ? 0.5 : 1,
                        backgroundColor: entry.noLoan ? '#f5f5f5' : 'white'
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
              <div>
                {loanEntries.length > 1 && (
                  <button
                    onClick={() => removeLoanEntry(loanEntries[loanEntries.length - 1].id)}
                    style={{
                      padding: '0',
                      fontSize: '16px',
                      background: 'transparent',
                      color: '#999',
                      border: '1px solid #ddd',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      fontWeight: 'normal',
                      lineHeight: '1',
                      flexShrink: 0,
                      width: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    title="Remove last loan entry"
                  >
                    −
                  </button>
                )}
              </div>
              <button
                onClick={addLoanEntry}
                style={{
                  padding: '4px 8px',
                  fontSize: '16px',
                  background: 'transparent',
                  color: '#666',
                  border: '1px solid #ddd',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontWeight: 'normal',
                  lineHeight: '1',
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Add another loan entry"
              >
                +
              </button>
            </div>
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
          {allFieldsComplete ? (
            <>
              <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Total: </span>
              <span style={{ color: total < 0 ? '#ff0000' : '#333' }}>
                ${total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
              Please fill out all the fields
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
