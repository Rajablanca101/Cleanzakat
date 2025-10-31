'use client';

import { useState, useEffect } from 'react';
import DatePicker from '../DatePicker';

interface CashCalculatorProps {
  onTotalChange: (total: number) => void;
  onCashEntriesChange?: (entries: CashEntry[]) => void;
  onLoanEntriesChange?: (entries: LoanEntry[]) => void;
  onFeesChange?: (fees: number, feeOption: 'subtract' | 'no-subtract') => void;
  onValidationChange?: (isValid: boolean) => void;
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

export default function CashCalculator({ onTotalChange, onCashEntriesChange, onLoanEntriesChange, onFeesChange, onValidationChange }: CashCalculatorProps) {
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
  const [noCashGlobal, setNoCashGlobal] = useState(true);
  const [noLoanGlobal, setNoLoanGlobal] = useState(true);
  const [cashError, setCashError] = useState('');
  const [loanError, setLoanError] = useState('');

  useEffect(() => {
    // Cash fields are required - check if any cash entry has empty date or no valid number amount
    // Exclude if "No cash" global option is selected
    let hasEmptyCashDate = false;
    let hasEmptyCashAmount = false;
    
    if (!noCashGlobal) {
      hasEmptyCashDate = cashEntries.some(entry => !entry.date || entry.date.trim() === '');
      hasEmptyCashAmount = cashEntries.some(entry => 
        typeof entry.amount === 'string' && entry.amount === '' || entry.amount === null || entry.amount === undefined || 
        (!entry.amount && entry.amount !== 0)
      );
    }
    
    // Loan fields are optional - only validate if they have values
    // Exclude if "No loan" global option is selected
    let hasIncompleteLoanEntries = false;
    
    if (!noLoanGlobal) {
      hasIncompleteLoanEntries = loanEntries.some(entry => {
        const hasAmount = (entry.amount || entry.amount === 0) && entry.amount !== '';
        const hasDate = entry.date && entry.date.trim() !== '';
        // If either amount or date is filled, both must be filled
        return (hasAmount && !hasDate) || (!hasAmount && hasDate);
      });
    }
    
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
      if (onValidationChange) {
        onValidationChange(false);
      }
      return;
    }

    // All fields are complete
    if (onValidationChange) {
      onValidationChange(true);
    }
    
    // All required fields are filled - calculate normally
    // Only include cash if not globally disabled
    const totalCash = noCashGlobal ? 0 : cashEntries
      .reduce((sum, entry) => sum + (typeof entry.amount === 'number' ? entry.amount : 0), 0);
    
    // Only include loan entries if not globally disabled
    const validLoanEntries = noLoanGlobal ? [] : loanEntries.filter(entry => {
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
      setCashError('Use the first input first');
      setTimeout(() => setCashError(''), 3000);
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
      setLoanError('Use the first input first');
      setTimeout(() => setLoanError(''), 3000);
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
  // Use global state instead of individual entry state
  let hasEmptyCashDateDisplay = false;
  let hasEmptyCashAmountDisplay = false;
  
  if (!noCashGlobal) {
    hasEmptyCashDateDisplay = cashEntries.some(entry => !entry.date || entry.date.trim() === '');
    hasEmptyCashAmountDisplay = cashEntries.some(entry => 
      entry.amount === '' || entry.amount === null || entry.amount === undefined || 
      (!entry.amount && entry.amount !== 0)
    );
  }
  
  // Loan fields are optional - only validate if they have values
  // Use global state instead of individual entry state
  let hasIncompleteLoanEntriesDisplay = false;
  
  if (!noLoanGlobal) {
    hasIncompleteLoanEntriesDisplay = loanEntries.some(entry => {
      const hasAmount = (entry.amount || entry.amount === 0) && entry.amount !== '';
      const hasDate = entry.date && entry.date.trim() !== '';
      // If either amount or date is filled, both must be filled
      return (hasAmount && !hasDate) || (!hasAmount && hasDate);
    });
  }
  
  const isFeesRequired = feeOption === 'no-subtract';
  const hasEmptyFees = isFeesRequired && (!fees || fees === 0);
  const allFieldsComplete = !hasEmptyCashDateDisplay && !hasEmptyCashAmountDisplay && !hasIncompleteLoanEntriesDisplay && !hasEmptyFees;
  
  let total = 0;
  if (allFieldsComplete) {
    const totalCash = noCashGlobal ? 0 : cashEntries
      .reduce((sum, entry) => sum + (typeof entry.amount === 'number' ? entry.amount : 0), 0);
    
    // Only include loan entries if not globally disabled
    const validLoanEntries = noLoanGlobal ? [] : loanEntries.filter(entry => {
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
      <div className="calculator-box" style={{ borderRadius: '12px' }}>
        <div style={{ position: 'absolute', top: '10px', left: '5%', fontSize: '15.6px', fontWeight: 'bold', color: '#1773cc', textTransform: 'uppercase', marginBottom: '10%' }}>
          Cash & Debt
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', paddingTop: '5%' }}>
          {/* Cash in Bank Rows */}
          <div style={{ margin: '10px 0' }}>
            <div className="label" style={{ fontSize: '13.2px', marginBottom: '4px', textAlign: 'left', color: '#525252', marginTop: '-5%' }}>
              Cash in Bank
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="cashGlobalOption"
                  checked={noCashGlobal}
                  onChange={() => {
                    setNoCashGlobal(true);
                    // Keep only one entry and clear it when "No cash" is selected
                    setCashEntries([{ id: 1, amount: '', date: '', noCash: false }]);
                    setNextCashId(2);
                  }}
                  style={{ marginRight: '4px' }}
                />
                <span>No cash</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="cashGlobalOption"
                  checked={!noCashGlobal}
                  onChange={() => setNoCashGlobal(false)}
                  style={{ marginRight: '4px' }}
                />
                <span>Cash</span>
              </label>
            </div>
            {noCashGlobal && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                marginTop: '10px'
              }}>
                <div style={{ 
                  padding: '15px', 
                  backgroundColor: '#f5f5f5', 
                  borderRadius: '8px', 
                  textAlign: 'center'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                    <span style={{ fontSize: '16px', color: '#28a745' }}>✓</span>
                    <span style={{ fontSize: '14px', color: '#999999', textTransform: 'uppercase' }}>
                      YOU DON'T OWE ZAKAT ON THIS
                    </span>
                  </div>
                </div>
              </div>
            )}
            {!noCashGlobal && (
              <>
                {cashEntries.map((entry, index) => (
                  <div key={entry.id} style={{ marginBottom: index < cashEntries.length - 1 ? '8px' : '0' }}>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                      <div style={{ position: 'relative', flex: 1 }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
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
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <DatePicker
                          value={entry.date}
                          onChange={(date) => updateCashEntry(entry.id, 'date', date)}
                          placeholder="Select date"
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
                          color: '#7a7a7a',
                          border: 'none',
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
                  <div style={{ position: 'relative' }}>
                    <button
                      onClick={addCashEntry}
                      style={{
                        padding: '4px 8px',
                        fontSize: '16px',
                        background: 'transparent',
                        color: '#1e90ff',
                        border: 'none',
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
                    {cashError && (
                      <div style={{
                        position: 'absolute',
                        top: '0',
                        right: '30px',
                        fontSize: '11px',
                        color: '#d32f2f',
                        whiteSpace: 'nowrap'
                      }}>
                        {cashError}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Credit Card debt Rows */}
          <div style={{ margin: '10px 0' }}>
            <div className="label" style={{ fontSize: '13.2px', marginBottom: '4px', textAlign: 'left', color: '#525252' }}>
              Credit Card debt
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="loanGlobalOption"
                  checked={noLoanGlobal}
                  onChange={() => {
                    setNoLoanGlobal(true);
                    // Keep only one entry and clear it when "No loan" is selected
                    setLoanEntries([{ id: 1, amount: '', date: '', noLoan: false }]);
                    setNextLoanId(2);
                  }}
                  style={{ marginRight: '4px' }}
                />
                <span>No debt</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="loanGlobalOption"
                  checked={!noLoanGlobal}
                  onChange={() => setNoLoanGlobal(false)}
                  style={{ marginRight: '4px' }}
                />
                <span>Debt</span>
              </label>
            </div>
            {noLoanGlobal && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                marginTop: '10px'
              }}>
                <div style={{ 
                  padding: '15px', 
                  backgroundColor: '#f5f5f5', 
                  borderRadius: '8px', 
                  textAlign: 'center'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                    <span style={{ fontSize: '16px', color: '#28a745' }}>✓</span>
                    <span style={{ fontSize: '14px', color: '#999999', textTransform: 'uppercase' }}>
                      YOU DON'T OWE ZAKAT ON THIS
                    </span>
                  </div>
                </div>
              </div>
            )}
            {!noLoanGlobal && (
              <>
                {loanEntries.map((entry, index) => (
                  <div key={entry.id} style={{ marginBottom: index < loanEntries.length - 1 ? '8px' : '0' }}>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                      <div style={{ position: 'relative', flex: 1 }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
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
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <DatePicker
                          value={entry.date}
                          onChange={(date) => updateLoanEntry(entry.id, 'date', date)}
                          placeholder="Select date"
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
                          color: '#7a7a7a',
                          border: 'none',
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
                  <div style={{ position: 'relative' }}>
                    <button
                      onClick={addLoanEntry}
                      style={{
                        padding: '4px 8px',
                        fontSize: '16px',
                        background: 'transparent',
                        color: '#1e90ff',
                        border: 'none',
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
                    {loanError && (
                      <div style={{
                        position: 'absolute',
                        top: '0',
                        right: '30px',
                        fontSize: '11px',
                        color: '#d32f2f',
                        whiteSpace: 'nowrap'
                      }}>
                        {loanError}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {!(noCashGlobal && noLoanGlobal) && (
            <>
              <div style={{ margin: '8px 0', padding: '8px 0' }}>
                <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '5px', cursor: 'pointer', textAlign: 'left' }}>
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
                <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer', textAlign: 'left' }}>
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
                <div style={{ margin: '10px 0' }}>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                    <input
                      type="number"
                      value={fees || ''}
                      onChange={(e) => setFees(parseFloat(e.target.value) || 0)}
                      placeholder="Total fees"
                      step="any"
                      min="0"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="result">
          {allFieldsComplete ? (
            <>
              <span style={{ fontSize: '16.8px', fontWeight: 'normal', color: '#525252' }}>Total: </span>
              <span style={{ color: total < 0 ? '#ff0000' : '#006400' }}>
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
