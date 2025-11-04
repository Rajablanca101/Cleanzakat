'use client';

import { useState, useEffect } from 'react';
import DatePicker from '../DatePicker';

interface CashCalculatorProps {
  onTotalChange: (total: number) => void;
  onCashEntriesChange?: (entries: CashEntry[]) => void;
  onLoanEntriesChange?: (entries: LoanEntry[]) => void;
  onFeesChange?: (fees: number, feeOption: 'subtract' | 'no-subtract') => void;
  onValidationChange?: (isValid: boolean) => void;
  onPeopleChange?: (peopleOweMeTotal: number, iOweThemTotal: number) => void;
}

export interface CashEntry {
  id: number;
  amount: number;
  date: string;
  duration: 'less' | 'more';
  noCash?: boolean;
}

export interface LoanEntry {
  id: number;
  amount: number;
  date: string;
  duration: 'less' | 'more';
  noLoan?: boolean;
}

export default function CashCalculator({ onTotalChange, onCashEntriesChange, onLoanEntriesChange, onFeesChange, onValidationChange, onPeopleChange }: CashCalculatorProps) {
  // Helper function to get default date (367 days before today)
  const getDefaultDate = () => {
    const today = new Date();
    const dateBeforeYear = new Date(today);
    dateBeforeYear.setDate(today.getDate() - 367);
    return dateBeforeYear.toISOString().split('T')[0];
  };

  const [cashEntries, setCashEntries] = useState<CashEntry[]>([
    { id: 1, amount: 0, date: getDefaultDate(), duration: 'more', noCash: false }
  ]);
  const [nextCashId, setNextCashId] = useState(2);
  const [loanEntries, setLoanEntries] = useState<LoanEntry[]>([
    { id: 1, amount: 0, date: getDefaultDate(), duration: 'more', noLoan: false }
  ]);
  const [nextLoanId, setNextLoanId] = useState(2);
  const [fees, setFees] = useState<number>(0);
  const [feeOption, setFeeOption] = useState<'subtract' | 'no-subtract'>('subtract');
  const [noCashGlobal, setNoCashGlobal] = useState<boolean | null>(true);
  const [noLoanGlobal, setNoLoanGlobal] = useState<boolean | null>(true);
  const [cashError, setCashError] = useState('');
  const [loanError, setLoanError] = useState('');
  
  // People section state
  const [peopleOption, setPeopleOption] = useState<'not-applicable' | 'applicable' | null>('not-applicable');
  const [iOweThemChecked, setIOweThemChecked] = useState(false);
  const [iOweThemAmount, setIOweThemAmount] = useState<number>(0);
  const [theyOweMeFirstChecked, setTheyOweMeFirstChecked] = useState(false);
  const [theyOweMeFirstAmount, setTheyOweMeFirstAmount] = useState<number>(0);
  const [theyOweMeSecondChecked, setTheyOweMeSecondChecked] = useState(false);
  const [theyOweMeSecondAmount, setTheyOweMeSecondAmount] = useState<number>(0);

  useEffect(() => {
    // Check if user has actually entered cash amounts
    const hasActualCashEntries = cashEntries.some(entry => 
      (typeof entry.amount === 'number' && entry.amount > 0) || 
      (typeof entry.amount === 'string' && entry.amount !== '' && parseFloat(entry.amount) > 0)
    );
    
    const hasActualLoanEntries = loanEntries.some(entry => 
      (typeof entry.amount === 'number' && entry.amount > 0) || 
      (typeof entry.amount === 'string' && entry.amount !== '' && parseFloat(entry.amount) > 0)
    );
    
    // If user has entered actual amounts, validate based on that regardless of radio buttons
    const effectiveNoCash = (noCashGlobal === true) && !hasActualCashEntries;
    const effectiveNoLoan = (noLoanGlobal === true) && !hasActualLoanEntries;
    
    // Calculate People amounts to check if People section has values (before early return)
    const iOweThemTotal = (peopleOption === 'applicable' && iOweThemChecked) ? iOweThemAmount : 0;
    const theyOweMeTotal = (peopleOption === 'applicable' && theyOweMeFirstChecked) ? theyOweMeFirstAmount : 0;
    const hasPeopleValues = iOweThemTotal > 0 || theyOweMeTotal > 0;
    
    // Pass People amounts to parent regardless of cash/loan validation
    if (onPeopleChange) {
      onPeopleChange(theyOweMeTotal, iOweThemTotal);
    }
    
    // If no option is selected or both effectively no cash and no loan, return 0
    if (noCashGlobal === null || noLoanGlobal === null || (effectiveNoCash && effectiveNoLoan)) {
      onTotalChange(0);
      if (onCashEntriesChange) {
        onCashEntriesChange([]);
      }
      if (onLoanEntriesChange) {
        onLoanEntriesChange([]);
      }
      if (onFeesChange) {
        onFeesChange(0, 'subtract');
      }
      // Calculator is valid if either cash/loan sections are chosen OR People section has values
      if (onValidationChange) {
        onValidationChange((noCashGlobal !== null && noLoanGlobal !== null) || hasPeopleValues);
      }
      return;
    }
    
    // Cash fields are required - check if any cash entry has empty date or no valid number amount
    // Only validate if user actually has cash (either radio button says yes OR they entered amounts)
    let hasEmptyCashDate = false;
    let hasEmptyCashAmount = false;
    
    if (!effectiveNoCash) {
      hasEmptyCashDate = cashEntries.some(entry => !entry.date || entry.date.trim() === '');
      hasEmptyCashAmount = cashEntries.some(entry => 
        typeof entry.amount === 'string' && entry.amount === '' || entry.amount === null || entry.amount === undefined || 
        (!entry.amount && entry.amount !== 0)
      );
    }
    
    // Loan fields are optional - only validate if they have values
    // Only validate if user actually has loans (either radio button says yes OR they entered amounts)
    let hasIncompleteLoanEntries = false;
    
    if (!effectiveNoLoan) {
      hasIncompleteLoanEntries = loanEntries.some(entry => {
        const hasAmount = (entry.amount || entry.amount === 0) && (typeof entry.amount !== 'string' || entry.amount !== '');
        const hasDate = entry.date && entry.date.trim() !== '';
        // If either amount or date is filled, both must be filled
        return (hasAmount && !hasDate) || (!hasAmount && hasDate);
      });
    }
    
    // Check if fees field is required but empty
    const isFeesRequired = feeOption === 'no-subtract' && (!effectiveNoCash || !effectiveNoLoan);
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

    // Calculator is valid - cash/loan fields are complete 
    if (onValidationChange) {
      onValidationChange(true);
    }
    
    // All required fields are filled - calculate normally
    // Use effective cash status (either radio button says no cash OR user entered amounts)
    const totalCash = effectiveNoCash ? 0 : cashEntries
      .reduce((sum, entry) => sum + (typeof entry.amount === 'number' ? entry.amount : 0), 0);
    
    // Use effective loan status (either radio button says no loan OR user entered amounts)
    const validLoanEntries = effectiveNoLoan ? [] : loanEntries.filter(entry => {
      const hasAmount = (entry.amount || entry.amount === 0) && (typeof entry.amount !== 'string' || entry.amount !== '');
      const hasDate = entry.date && entry.date.trim() !== '';
      return hasAmount && hasDate;
    });
    const totalLoan = validLoanEntries.reduce((sum, entry) => sum + (typeof entry.amount === 'number' ? entry.amount : 0), 0);
    
    // Add fees to liabilities if "no-subtract" option is selected
    const feesAsLiability = feeOption === 'no-subtract' ? fees : 0;
    
    // Calculate net total for cash, loans, and fees only (People section handled separately)
    const netTotal = totalCash - totalLoan - feesAsLiability;
    
    // People amounts already calculated above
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
  }, [cashEntries, loanEntries, fees, feeOption, noCashGlobal, noLoanGlobal, iOweThemChecked, iOweThemAmount, theyOweMeFirstChecked, theyOweMeFirstAmount, theyOweMeSecondChecked, theyOweMeSecondAmount]);

  const addCashEntry = () => {
    // Check if all existing cash entries have amounts and dates filled
    const hasEmptyFields = cashEntries.some(entry => 
      !entry.date || entry.date.trim() === '' || !entry.amount || entry.amount === 0
    );
    if (hasEmptyFields) {
      setCashError('Fill out the fields!');
      setTimeout(() => setCashError(''), 3000);
      return;
    }
    setCashEntries([...cashEntries, { id: nextCashId, amount: 0, date: getDefaultDate(), duration: 'more', noCash: false }]);
    setNextCashId(nextCashId + 1);
  };

  const removeCashEntry = (id: number) => {
    if (cashEntries.length > 1) {
      setCashEntries(cashEntries.filter(entry => entry.id !== id));
    }
  };

  const updateCashEntry = (id: number, field: 'amount' | 'date' | 'duration' | 'noCash', value: number | string | boolean) => {
    setCashEntries(cashEntries.map(entry => {
      if (entry.id === id) {
        if (field === 'duration') {
          const updatedEntry = { ...entry, duration: value as 'less' | 'more' };
          // Auto-populate date with 367 days before today when 'more' is selected
          if (value === 'more') {
            updatedEntry.date = getDefaultDate();
          } else {
            // Clear date when 'less' is selected
            updatedEntry.date = '';
          }
          return updatedEntry;
        } else {
          return { ...entry, [field]: value };
        }
      }
      return entry;
    }));
  };

  const addLoanEntry = () => {
    // Check if all existing loan entries have amounts and dates filled
    const hasEmptyFields = loanEntries.some(entry => 
      !entry.date || entry.date.trim() === '' || !entry.amount || entry.amount === 0
    );
    if (hasEmptyFields) {
      setLoanError('Fill out the fields!');
      setTimeout(() => setLoanError(''), 3000);
      return;
    }
    setLoanEntries([...loanEntries, { id: nextLoanId, amount: 0, date: getDefaultDate(), duration: 'more', noLoan: false }]);
    setNextLoanId(nextLoanId + 1);
  };

  const removeLoanEntry = (id: number) => {
    if (loanEntries.length > 1) {
      setLoanEntries(loanEntries.filter(entry => entry.id !== id));
    }
  };

  const updateLoanEntry = (id: number, field: 'amount' | 'date' | 'duration' | 'noLoan', value: number | string | boolean) => {
    setLoanEntries(loanEntries.map(entry => {
      if (entry.id === id) {
        if (field === 'duration') {
          const updatedEntry = { ...entry, duration: value as 'less' | 'more' };
          // Auto-populate date with 367 days before today when 'more' is selected
          if (value === 'more') {
            updatedEntry.date = getDefaultDate();
          } else {
            // Clear date when 'less' is selected
            updatedEntry.date = '';
          }
          return updatedEntry;
        } else {
          return { ...entry, [field]: value };
        }
      }
      return entry;
    }));
  };

  // Calculate display totals and check if all required fields are complete
  // Use effective state (considering both radio buttons and actual entries)
  const hasActualCashEntriesDisplay = cashEntries.some(entry => 
    (typeof entry.amount === 'number' && entry.amount > 0) || 
    (typeof entry.amount === 'string' && entry.amount !== '' && parseFloat(entry.amount) > 0)
  );
  
  const hasActualLoanEntriesDisplay = loanEntries.some(entry => 
    (typeof entry.amount === 'number' && entry.amount > 0) || 
    (typeof entry.amount === 'string' && entry.amount !== '' && parseFloat(entry.amount) > 0)
  );
  
  const effectiveNoCashDisplay = (noCashGlobal === true) && !hasActualCashEntriesDisplay;
  const effectiveNoLoanDisplay = (noLoanGlobal === true) && !hasActualLoanEntriesDisplay;
  
  let hasEmptyCashDateDisplay = false;
  let hasEmptyCashAmountDisplay = false;
  
  if (!effectiveNoCashDisplay) {
    hasEmptyCashDateDisplay = cashEntries.some(entry => !entry.date || entry.date.trim() === '');
    hasEmptyCashAmountDisplay = cashEntries.some(entry => 
      typeof entry.amount === 'string' && entry.amount === '' || entry.amount === null || entry.amount === undefined || 
      !entry.amount || entry.amount === 0
    );
  }
  
  // Loan fields are optional - only validate if they have values
  let hasIncompleteLoanEntriesDisplay = false;
  
  if (!effectiveNoLoanDisplay) {
    hasIncompleteLoanEntriesDisplay = loanEntries.some(entry => {
      const hasAmount = (entry.amount || entry.amount === 0) && (typeof entry.amount !== 'string' || entry.amount !== '');
      const hasDate = entry.date && entry.date.trim() !== '';
      // If either amount or date is filled, both must be filled
      return (hasAmount && !hasDate) || (!hasAmount && hasDate);
    });
  }
  
  const isFeesRequired = feeOption === 'no-subtract' && (!effectiveNoCashDisplay || !effectiveNoLoanDisplay);
  const hasEmptyFees = isFeesRequired && (!fees || fees === 0);
  
  // People section validation
  const isIOweThemAmountMissing = peopleOption === 'applicable' && iOweThemChecked && (!iOweThemAmount || iOweThemAmount === 0);
  const isTheyOweMeAmountMissing = peopleOption === 'applicable' && theyOweMeFirstChecked && (!theyOweMeFirstAmount || theyOweMeFirstAmount === 0);
  
  const allFieldsComplete = (effectiveNoCashDisplay && effectiveNoLoanDisplay) || (!hasEmptyCashDateDisplay && !hasEmptyCashAmountDisplay && !hasIncompleteLoanEntriesDisplay && !hasEmptyFees && !isIOweThemAmountMissing && !isTheyOweMeAmountMissing);
  
  let total = 0;
  if (allFieldsComplete) {
    const totalCash = effectiveNoCashDisplay ? 0 : cashEntries
      .reduce((sum, entry) => sum + (typeof entry.amount === 'number' ? entry.amount : 0), 0);
    
    // Only include loan entries if not effectively disabled
    const validLoanEntries = effectiveNoLoanDisplay ? [] : loanEntries.filter(entry => {
      const hasAmount = (entry.amount || entry.amount === 0) && (typeof entry.amount !== 'string' || entry.amount !== '');
      const hasDate = entry.date && entry.date.trim() !== '';
      return hasAmount && hasDate;
    });
    const totalLoan = validLoanEntries.reduce((sum, entry) => sum + (typeof entry.amount === 'number' ? entry.amount : 0), 0);
    
    // Add fees to liabilities if "no-subtract" option is selected
    const feesAsLiability = feeOption === 'no-subtract' ? fees : 0;
    
    // Add People amounts for display: subtract "I owe them", add "They owe me" (certain only)
    const iOweThemTotalDisplay = (peopleOption === 'applicable' && iOweThemChecked) ? iOweThemAmount : 0;
    const theyOweMeTotalDisplay = (peopleOption === 'applicable' && theyOweMeFirstChecked) ? theyOweMeFirstAmount : 0;
    
    total = totalCash - totalLoan - feesAsLiability - iOweThemTotalDisplay + theyOweMeTotalDisplay;
  }

  return (
    <div className="labeled-box">
      <div className="calculator-box" style={{ borderRadius: '9.6px' }}>
        <div style={{ position: 'absolute', top: '0', left: '0', right: '0', fontSize: '15.6px', fontWeight: 'bold', color: '#003366', backgroundColor: '#97c1ff', padding: '15px 12px 15px 12px', borderRadius: '9.6px 9.6px 0 0', textTransform: 'uppercase', textAlign: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <svg width="27" height="27" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 15H9C9 16.08 10.37 17 12 17C13.63 17 15 16.08 15 15C15 13.9 13.96 13.5 11.76 12.97C9.64 12.44 7 11.78 7 9C7 7.21 8.47 5.69 10.5 5.18V3H13.5V5.18C15.53 5.69 17 7.21 17 9H15C15 7.92 13.63 7 12 7C10.37 7 9 7.92 9 9C9 10.1 10.04 10.5 12.24 11.03C14.36 11.56 17 12.22 17 15C17 16.79 15.53 18.31 13.5 18.82V21H10.5V18.82C8.47 18.31 7 16.79 7 15Z" fill="#003366"/>
            </svg>
            Money
          </span>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', paddingTop: '45px', gap: '20px' }}>
          {/* Cash in Bank Rows */}
          <div style={{ border: '1px solid #666', borderRadius: '8px', padding: '15px', position: 'relative' }}>
            <div style={{
              position: 'absolute',
              top: '-10px',
              left: '15px',
              backgroundColor: '#f5f4f9',
              padding: '0 8px',
              fontSize: '12px',
              color: '#666',
              fontWeight: 'bold'
            }}>
              Cash in Bank
            </div>
            <div className="radio-group-responsive">
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="cashGlobalOption"
                  checked={noCashGlobal === true}
                  onChange={() => {
                    setNoCashGlobal(true);
                    // Keep only one entry and clear it when "No cash" is selected
                    setCashEntries([{ id: 1, amount: 0, date: getDefaultDate(), duration: 'more', noCash: false }]);
                    setNextCashId(2);
                  }}
                  style={{ marginRight: '4px' }}
                />
                <span>I don't have any cash</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="cashGlobalOption"
                  checked={noCashGlobal === false}
                  onChange={() => setNoCashGlobal(false)}
                  style={{ marginRight: '4px' }}
                />
                <span>I have cash</span>
              </label>
            </div>
            {noCashGlobal === false && (
              <>
                {cashEntries.map((entry, index) => (
                  <div key={entry.id} style={{ 
                    marginBottom: '20px',
                    paddingBottom: index < cashEntries.length - 1 ? '15px' : '0',
                    borderBottom: index < cashEntries.length - 1 ? '1px solid #ddd' : 'none',
                    position: 'relative'
                  }}>
                    {index > 0 && (
                      <button
                        onClick={() => removeCashEntry(entry.id)}
                        style={{
                          position: 'absolute',
                          top: '-12px',
                          left: '-12px',
                          padding: '0',
                          fontSize: '16px',
                          background: 'white',
                          color: '#ff0000',
                          border: '1px solid #666',
                          borderRadius: '50%',
                          cursor: 'pointer',
                          fontWeight: 'normal',
                          lineHeight: '1',
                          flexShrink: 0,
                          width: '24px',
                          height: '24px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          zIndex: 1
                        }}
                        title="Remove this cash entry"
                      >
                        ×
                      </button>
                    )}
                    <div style={{ margin: '10px 0' }}>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                        <input
                          type="number"
                          inputMode="decimal"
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
                          style={{
                            border: (!entry.amount || entry.amount === 0) && !allFieldsComplete ? '1px solid crimson' : (entry.amount && entry.amount > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                            borderRadius: '4px',
                            padding: '8px 12px 8px 25px',
                            fontSize: '14px',
                            width: '100%',
                            height: '35px',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ margin: '10px 0' }}>
                      <div style={{ fontSize: '13.2px', color: '#525252', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold', paddingTop: '7px' }}>
                        Deposited on:
                      </div>
                      <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name={`cashDuration${entry.id}`}
                            checked={entry.duration === 'more'}
                            onChange={() => updateCashEntry(entry.id, 'duration', 'more')}
                            style={{ marginRight: '4px' }}
                          />
                          <span>A year before</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name={`cashDuration${entry.id}`}
                            checked={entry.duration === 'less'}
                            onChange={() => updateCashEntry(entry.id, 'duration', 'less')}
                            style={{ marginRight: '4px' }}
                          />
                          <span>Different date</span>
                        </label>
                      </div>
                      <div style={{ height: '35px' }}>
                        <DatePicker
                          value={entry.date}
                          onChange={(date) => updateCashEntry(entry.id, 'date', date)}
                          placeholder="Date Since deposited"
                          style={{
                            border: (!entry.date || entry.date.trim() === '') && !allFieldsComplete ? '1px solid crimson' : (entry.date && entry.date.trim() !== '' ? '1px solid #0066cc' : '1px solid #ddd')
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
                {cashError && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    marginTop: '10px',
                    marginBottom: '10px'
                  }}>
                    <div style={{
                      fontSize: '11px',
                      color: '#d32f2f',
                      whiteSpace: 'nowrap'
                    }}>
                      {cashError}
                    </div>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span 
                      onClick={addCashEntry}
                      style={{
                        fontSize: '13px',
                        color: '#1e90ff',
                        cursor: 'pointer',
                        fontWeight: 'normal'
                      }}
                    >
                      Add cash
                    </span>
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
                  </div>
                </div>
                <div style={{ 
                  fontSize: '11px', 
                  color: '#666', 
                  fontStyle: 'italic',
                  textAlign: 'right',
                  marginTop: '8px'
                }}>
                  If deposited twice, add it twice
                </div>
              </>
            )}
          </div>

          {/* Credit Card debt Rows */}
          <div style={{ border: '1px solid #666', borderRadius: '8px', padding: '15px', position: 'relative' }}>
            <div style={{
              position: 'absolute',
              top: '-10px',
              left: '15px',
              backgroundColor: '#f5f4f9',
              padding: '0 8px',
              fontSize: '12px',
              color: '#666',
              fontWeight: 'bold'
            }}>
              Credit Card debt
            </div>
            <div className="radio-group-responsive">
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="loanGlobalOption"
                  checked={noLoanGlobal === true}
                  onChange={() => {
                    setNoLoanGlobal(true);
                    // Keep only one entry and clear it when "No loan" is selected
                    setLoanEntries([{ id: 1, amount: 0, date: getDefaultDate(), duration: 'more', noLoan: false }]);
                    setNextLoanId(2);
                  }}
                  style={{ marginRight: '4px' }}
                />
                <span>I don't have any debt</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="loanGlobalOption"
                  checked={noLoanGlobal === false}
                  onChange={() => setNoLoanGlobal(false)}
                  style={{ marginRight: '4px' }}
                />
                <span>I have some debt</span>
              </label>
            </div>
            {noLoanGlobal === false && (
              <>
                {loanEntries.map((entry, index) => (
                  <div key={entry.id} style={{ 
                    marginBottom: '20px',
                    paddingBottom: index < loanEntries.length - 1 ? '15px' : '0',
                    borderBottom: index < loanEntries.length - 1 ? '1px solid #ddd' : 'none',
                    position: 'relative'
                  }}>
                    {index > 0 && (
                      <button
                        onClick={() => removeLoanEntry(entry.id)}
                        style={{
                          position: 'absolute',
                          top: '-12px',
                          left: '-12px',
                          padding: '0',
                          fontSize: '16px',
                          background: 'white',
                          color: '#ff0000',
                          border: '1px solid #666',
                          borderRadius: '50%',
                          cursor: 'pointer',
                          fontWeight: 'normal',
                          lineHeight: '1',
                          flexShrink: 0,
                          width: '24px',
                          height: '24px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          zIndex: 1
                        }}
                        title="Remove this debt entry"
                      >
                        ×
                      </button>
                    )}
                    <div style={{ margin: '10px 0' }}>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                        <input
                          type="number"
                          inputMode="decimal"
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
                          style={{
                            border: (!entry.amount || entry.amount === 0) && !allFieldsComplete ? '1px solid crimson' : (entry.amount && entry.amount > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                            borderRadius: '4px',
                            padding: '8px 12px 8px 25px',
                            fontSize: '14px',
                            width: '100%',
                            height: '35px',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ margin: '10px 0' }}>
                      <div style={{ fontSize: '13.2px', color: '#525252', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold', paddingTop: '7px' }}>
                        I borrowed this debt:
                      </div>
                      <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name={`loanDuration${entry.id}`}
                            checked={entry.duration === 'more'}
                            onChange={() => updateLoanEntry(entry.id, 'duration', 'more')}
                            style={{ marginRight: '4px' }}
                          />
                          <span>A year before</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name={`loanDuration${entry.id}`}
                            checked={entry.duration === 'less'}
                            onChange={() => updateLoanEntry(entry.id, 'duration', 'less')}
                            style={{ marginRight: '4px' }}
                          />
                          <span>Different date</span>
                        </label>
                      </div>
                      <div style={{ height: '35px' }}>
                        <DatePicker
                          value={entry.date}
                          onChange={(date) => updateLoanEntry(entry.id, 'date', date)}
                          placeholder="Date Since borrowed"
                          style={{
                            border: (!entry.date || entry.date.trim() === '') && !allFieldsComplete ? '1px solid crimson' : (entry.date && entry.date.trim() !== '' ? '1px solid #0066cc' : '1px solid #ddd')
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
                {loanError && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    marginTop: '10px',
                    marginBottom: '10px'
                  }}>
                    <div style={{
                      fontSize: '11px',
                      color: '#d32f2f',
                      whiteSpace: 'nowrap'
                    }}>
                      {loanError}
                    </div>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span 
                      onClick={addLoanEntry}
                      style={{
                        fontSize: '13px',
                        color: '#1e90ff',
                        cursor: 'pointer',
                        fontWeight: 'normal'
                      }}
                    >
                      Add debt
                    </span>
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
                      title="Add another debt entry"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div style={{ 
                  fontSize: '11px', 
                  color: '#666', 
                  fontStyle: 'italic',
                  textAlign: 'right',
                  marginTop: '8px'
                }}>
                  If borrowed twice, add it twice
                </div>
              </>
            )}
          </div>

          {/* People Section */}
          <div style={{ border: '1px solid #666', borderRadius: '8px', padding: '15px', position: 'relative' }}>
            <div style={{
              position: 'absolute',
              top: '-10px',
              left: '15px',
              backgroundColor: '#f5f4f9',
              padding: '0 8px',
              fontSize: '12px',
              color: '#666',
              fontWeight: 'bold'
            }}>
              People
            </div>
            
            {/* People Radio Buttons */}
            <div className="radio-group-responsive" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="peopleOption"
                  checked={peopleOption === 'not-applicable'}
                  onChange={() => {
                    setPeopleOption('not-applicable');
                    // Reset all people-related states when "Not applicable" is selected
                    setIOweThemChecked(false);
                    setIOweThemAmount(0);
                    setTheyOweMeFirstChecked(false);
                    setTheyOweMeFirstAmount(0);
                    setTheyOweMeSecondChecked(false);
                    setTheyOweMeSecondAmount(0);
                  }}
                  style={{ marginRight: '4px' }}
                />
                <span>Not applicable</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="peopleOption"
                  checked={peopleOption === 'applicable'}
                  onChange={() => setPeopleOption('applicable')}
                  style={{ marginRight: '4px' }}
                />
                <span>I owe them/they owe me</span>
              </label>
            </div>


            {peopleOption === 'applicable' && (
              <div style={{ marginBottom: '8px' }}>
                {/* I owe them section */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer', marginBottom: '8px' }}>
                    <input
                      type="checkbox"
                      checked={iOweThemChecked}
                      onChange={(e) => {
                        setIOweThemChecked(e.target.checked);
                        if (!e.target.checked) {
                          setIOweThemAmount(0);
                        }
                      }}
                      style={{ marginRight: '4px' }}
                    />
                    <span>I owe them</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={iOweThemChecked ? (iOweThemAmount || '') : ''}
                      onChange={(e) => setIOweThemAmount(parseFloat(e.target.value) || 0)}
                      placeholder="Amount"
                      step="any"
                      min="0"
                      disabled={!iOweThemChecked}
                      style={{
                        padding: '8px 12px 8px 25px',
                        fontSize: '14px',
                        border: (iOweThemChecked && (!iOweThemAmount || iOweThemAmount === 0)) && !allFieldsComplete ? '1px solid crimson' : (iOweThemChecked && iOweThemAmount > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                        borderRadius: '4px',
                        width: '100%',
                        backgroundColor: !iOweThemChecked ? '#f5f5f5' : 'white'
                      }}
                    />
                  </div>
                </div>

                {/* They owe me (sure) section */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer', marginBottom: '8px' }}>
                    <input
                      type="checkbox"
                      checked={theyOweMeFirstChecked}
                      onChange={(e) => {
                        setTheyOweMeFirstChecked(e.target.checked);
                        if (!e.target.checked) {
                          setTheyOweMeFirstAmount(0);
                        }
                      }}
                      style={{ marginRight: '4px' }}
                    />
                    <span>They owe me (I'm sure I will get it back)</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={theyOweMeFirstChecked ? (theyOweMeFirstAmount || '') : ''}
                      onChange={(e) => setTheyOweMeFirstAmount(parseFloat(e.target.value) || 0)}
                      placeholder="Amount"
                      step="any"
                      min="0"
                      disabled={!theyOweMeFirstChecked}
                      style={{
                        padding: '8px 12px 8px 25px',
                        fontSize: '14px',
                        border: (theyOweMeFirstChecked && (!theyOweMeFirstAmount || theyOweMeFirstAmount === 0)) && !allFieldsComplete ? '1px solid crimson' : (theyOweMeFirstChecked && theyOweMeFirstAmount > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                        borderRadius: '4px',
                        width: '100%',
                        backgroundColor: !theyOweMeFirstChecked ? '#f5f5f5' : 'white'
                      }}
                    />
                  </div>
                </div>

                {/* They owe me (not sure) section */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer', marginBottom: '8px' }}>
                    <input
                      type="checkbox"
                      checked={theyOweMeSecondChecked}
                      onChange={(e) => {
                        setTheyOweMeSecondChecked(e.target.checked);
                        if (!e.target.checked) {
                          setTheyOweMeSecondAmount(0);
                        }
                      }}
                      style={{ marginRight: '4px' }}
                    />
                    <span>They owe me (Not sure if I'll get it back)</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={theyOweMeSecondChecked ? (theyOweMeSecondAmount || '') : ''}
                      onChange={(e) => setTheyOweMeSecondAmount(parseFloat(e.target.value) || 0)}
                      placeholder="Amount"
                      step="any"
                      min="0"
                      disabled={!theyOweMeSecondChecked}
                      style={{
                        padding: '8px 12px 8px 25px',
                        fontSize: '14px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        width: '100%',
                        backgroundColor: !theyOweMeSecondChecked ? '#f5f5f5' : 'white'
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {!((noCashGlobal === true) && (noLoanGlobal === true)) && (noCashGlobal !== null || noLoanGlobal !== null) && (
            <>
              <div style={{ margin: '8px 0', padding: '8px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer', textAlign: 'left' }}>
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
                      inputMode="decimal"
                      value={fees || ''}
                      onChange={(e) => setFees(parseFloat(e.target.value) || 0)}
                      placeholder="As of today"
                      step="any"
                      min="0"
                      style={{
                        padding: '8px 12px 8px 25px',
                        fontSize: '14px',
                        border: (feeOption === 'no-subtract' && (!fees || fees === 0)) && !allFieldsComplete ? '1px solid crimson' : (feeOption === 'no-subtract' && fees > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                        borderRadius: '4px',
                        width: '100%',
                        height: '35px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="result">
          {noCashGlobal === null || noLoanGlobal === null ? (
            <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
              Please fill out the missing field(s)
            </span>
          ) : allFieldsComplete || ((noCashGlobal === true) && (noLoanGlobal === true)) ? (
            <>
              <span style={{ fontSize: '16.8px', fontWeight: 'normal', color: '#525252' }}>Total: </span>
              <span style={{ color: '#0066cc' }}>
                ${total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
              Please fill out the missing field(s)
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
