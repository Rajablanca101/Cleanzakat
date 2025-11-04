'use client';

import { useState, useEffect } from 'react';
import { CRYPTO_OPTIONS, CryptoOption } from '@/types';
import DatePicker from '../DatePicker';

interface CryptoCalculatorProps {
  onTotalChange: (total: number) => void;
  onEntriesChange?: (entries: { name: string; amount: number; currentPrice: number; date: string }[]) => void;
  onFeesChange?: (fees: number) => void;
  onValidationChange?: (isValid: boolean) => void;
}

interface CryptoEntry {
  id: number;
  selectedCrypto: CryptoOption;
  amount: number;
  fees: number;
  date: string;
  duration: 'less' | 'more';
}

export default function CryptoCalculator({ onTotalChange, onEntriesChange, onFeesChange, onValidationChange }: CryptoCalculatorProps) {
  // Helper function to get default date (367 days before today)
  const getDefaultDate = () => {
    const today = new Date();
    const dateBeforeYear = new Date(today);
    dateBeforeYear.setDate(today.getDate() - 367);
    return dateBeforeYear.toISOString().split('T')[0];
  };

  const [entries, setEntries] = useState<CryptoEntry[]>([
    { id: 1, selectedCrypto: CRYPTO_OPTIONS[1], amount: 0, fees: 0, date: getDefaultDate(), duration: 'more' }
  ]);
  const [nextId, setNextId] = useState(2);
  const [noCryptoGlobal, setNoCryptoGlobal] = useState<boolean | null>(true);
  const [cryptoError, setCryptoError] = useState('');

  useEffect(() => {
    // If no option is selected or "do not have crypto" is selected, skip validation and return 0
    if (noCryptoGlobal === null || noCryptoGlobal === true) {
      onTotalChange(0);
      if (onEntriesChange) {
        onEntriesChange([]);
      }
      if (onFeesChange) {
        onFeesChange(0);
      }
      if (onValidationChange) {
        onValidationChange(true); // No crypto is valid state
      }
      return;
    }

    // Check if all required fields are filled
    const hasEmptyFields = entries.some(entry =>
      typeof entry.amount === 'string' && entry.amount === '' || entry.amount === null || entry.amount === undefined ||
      (!entry.amount && entry.amount !== 0) ||
      !entry.fees || entry.fees === 0 ||
      !entry.date || entry.date.trim() === ''
    );

    if (hasEmptyFields) {
      // Don't perform any calculations if any required fields are missing
      onTotalChange(0);
      if (onEntriesChange) {
        onEntriesChange([]);
      }
      if (onValidationChange) {
        onValidationChange(false); // Invalid state
      }
      return;
    }

    // All fields are complete
    if (onValidationChange) {
      onValidationChange(true); // Valid state
    }

    // All required fields are filled - calculate normally
    let total = entries.reduce((sum, entry) => {
      const entryTotal = (entry.selectedCrypto.price * entry.amount) - entry.fees;
      return sum + entryTotal;
    }, 0);

    onTotalChange(total);

    // Calculate and pass total fees
    const totalFees = entries.reduce((sum, entry) => sum + entry.fees, 0);
    if (onFeesChange) {
      onFeesChange(totalFees);
    }

    // Also pass the entries if callback is provided (using actual entered date)
    if (onEntriesChange) {
      const simplifiedEntries = entries
        .filter(entry => entry.amount > 0 && entry.date && entry.date.trim() !== '')
        .map(entry => ({
          name: entry.selectedCrypto.name,
          amount: entry.amount,
          currentPrice: entry.selectedCrypto.price,
          date: entry.date
        }));
      onEntriesChange(simplifiedEntries);
    }

  }, [entries, onTotalChange, onEntriesChange, onValidationChange, noCryptoGlobal]);

  const addEntry = () => {
    // Check if all existing entries have required fields filled
    const hasIncompleteEntries = entries.some(entry =>
      !entry.amount || entry.amount === 0 ||
      !entry.fees || entry.fees === 0 ||
      !entry.date || entry.date.trim() === ''
    );
    
    if (hasIncompleteEntries) {
      setCryptoError('Fill out the fields!');
      setTimeout(() => setCryptoError(''), 3000);
      return;
    }
    
    setEntries([...entries, { id: nextId, selectedCrypto: CRYPTO_OPTIONS[1], amount: 0, fees: 0, date: getDefaultDate(), duration: 'more' }]);
    setNextId(nextId + 1);
  };

  const removeEntry = (id: number) => {
    if (entries.length > 1) {
      setEntries(entries.filter(entry => entry.id !== id));
    }
  };

  const updateEntry = (id: number, field: 'crypto' | 'amount' | 'fees' | 'date' | 'duration', value: CryptoOption | number | string) => {
    setEntries(entries.map(entry => {
      if (entry.id === id) {
        if (field === 'crypto') {
          return { ...entry, selectedCrypto: value as CryptoOption };
        } else if (field === 'amount') {
          return { ...entry, amount: value as number };
        } else if (field === 'fees') {
          return { ...entry, fees: value as number };
        } else if (field === 'date') {
          return { ...entry, date: value as string };
        } else if (field === 'duration') {
          const newEntry = { ...entry, duration: value as 'less' | 'more' };
          // Auto-populate date with 367 days before today when 'more' is selected
          if (value === 'more') {
            const today = new Date();
            const dateBeforeYear = new Date(today);
            dateBeforeYear.setDate(today.getDate() - 367);
            const formattedDate = dateBeforeYear.toISOString().split('T')[0];
            newEntry.date = formattedDate;
          } else {
            // Clear date when 'less' is selected
            newEntry.date = '';
          }
          return newEntry;
        }
      }
      return entry;
    }));
  };

  // Individual field validation for crypto entries
  const getIsAmountMissing = (entry: CryptoEntry) => noCryptoGlobal === false && (
    typeof entry.amount === 'string' && entry.amount === '' || entry.amount === null || entry.amount === undefined ||
    !entry.amount || entry.amount === 0
  );
  const getIsFeesMissing = (entry: CryptoEntry) => noCryptoGlobal === false && (!entry.fees || entry.fees === 0);
  const getIsDateMissing = (entry: CryptoEntry) => noCryptoGlobal === false && (!entry.date || entry.date.trim() === '');

  // Check if all required fields are filled for display
  let hasEmptyFields = false;

  if (noCryptoGlobal === false) {
    hasEmptyFields = entries.some(entry =>
      typeof entry.amount === 'string' && entry.amount === '' || entry.amount === null || entry.amount === undefined ||
      (!entry.amount && entry.amount !== 0) ||
      !entry.fees || entry.fees === 0 ||
      !entry.date || entry.date.trim() === ''
    );
  }

  const allFieldsComplete = !hasEmptyFields;

  let total = 0;
  if (allFieldsComplete && noCryptoGlobal === false) {
    total = entries.reduce((sum, entry) => {
      const entryTotal = (entry.selectedCrypto.price * entry.amount) - entry.fees;
      return sum + entryTotal;
    }, 0);
  }

  return (
    <div className="labeled-box">
      <div className="calculator-box" style={{ borderRadius: '9.6px' }}>
        <div style={{ position: 'absolute', top: '0', left: '0', right: '0', fontSize: '15.6px', fontWeight: 'bold', color: '#003366', backgroundColor: '#97c1ff', padding: '15px 12px 15px 12px', borderRadius: '9.6px 9.6px 0 0', textTransform: 'uppercase', textAlign: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <svg width="27" height="27" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 4H7V7H4V4ZM10 4H13V7H10V4ZM16 4H19V7H16V4ZM4 10H7V13H4V10ZM10 10H13V13H10V13ZM16 10H19V13H16V10ZM4 16H7V19H4V16ZM10 16H13V19H10V16ZM16 16H19V19H16V16ZM8 8H9V9H8V8ZM14 8H15V9H14V8ZM8 14H9V15H8V14ZM14 14H15V15H14V14Z" fill="#003366"/>
            </svg>
            Crypto Currency
          </span>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingTop: '42px' }}>
          {/* Radio buttons always at the top */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px', marginTop: '4px' }}>
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
              <input
                type="radio"
                name="cryptoGlobalOption"
                checked={noCryptoGlobal === true}
                onChange={() => {
                  setNoCryptoGlobal(true);
                  // Keep only one entry and clear it when "do not have crypto" is selected
                  setEntries([{ id: 1, selectedCrypto: CRYPTO_OPTIONS[1], amount: 0, fees: 0, date: getDefaultDate(), duration: 'more' }]);
                  setNextId(2);
                }}
                style={{ marginRight: '4px' }}
              />
              <span>I don't own crypto currency</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
              <input
                type="radio"
                name="cryptoGlobalOption"
                checked={noCryptoGlobal === false}
                onChange={() => setNoCryptoGlobal(false)}
                style={{ marginRight: '4px' }}
              />
              <span>I own crypto currency</span>
            </label>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: noCryptoGlobal === true ? 'center' : 'flex-start' }}>

            {noCryptoGlobal === false && (
              <>
                {entries.map((entry, index) => (
                  <div
                    key={entry.id}
                    style={{ 
                      margin: '20px 0',
                      padding: '12px',
                      border: '1px solid #666',
                      borderRadius: '8px',
                      position: 'relative'
                    }}
                  >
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
                      Crypto Currency {index + 1}
                    </div>
                    <div style={{ margin: '10px 0' }}>
                      <div style={{ marginBottom: '10px' }}>
                        <select
                          value={entry.selectedCrypto.name}
                          onChange={(e) => {
                            const crypto = CRYPTO_OPTIONS.find(c => c.name === e.target.value);
                            if (crypto) updateEntry(entry.id, 'crypto', crypto);
                          }}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '14px',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            textAlign: 'center',
                            background: 'white',
                            height: '35px',
                            boxSizing: 'border-box'
                          }}
                        >
                          {CRYPTO_OPTIONS.map(option => (
                            <option key={option.name} value={option.name}>
                              {option.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div style={{ marginBottom: '10px' }}>
                        <input
                          type="number"
                          inputMode="decimal"
                          value={entry.amount || ''}
                          onChange={(e) => updateEntry(entry.id, 'amount', parseFloat(e.target.value) || 0)}
                          placeholder="Today's owned amount"
                          step="any"
                          min="0"
                          style={{
                            padding: '8px 12px',
                            fontSize: '14px',
                            width: '100%',
                            border: (noCryptoGlobal === false && (!entry.amount || entry.amount === 0)) && !allFieldsComplete ? '1px solid crimson' : (entry.amount > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                            borderRadius: '4px',
                            height: '35px',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                      <div style={{ marginBottom: '10px' }}>
                        <div style={{ fontSize: '13.2px', color: '#525252', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold', paddingTop: '7px' }}>
                          I started my crypto investment:
                        </div>
                        <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                          <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name={`cryptoDuration${entry.id}`}
                              checked={entry.duration === 'more'}
                              onChange={() => updateEntry(entry.id, 'duration', 'more')}
                              style={{ marginRight: '4px' }}
                            />
                            <span>A year before</span>
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name={`cryptoDuration${entry.id}`}
                              checked={entry.duration === 'less'}
                              onChange={() => updateEntry(entry.id, 'duration', 'less')}
                              style={{ marginRight: '4px' }}
                            />
                            <span>Different date</span>
                          </label>
                        </div>
                        <div style={{ height: '35px' }}>
                          <DatePicker
                            value={entry.date}
                            onChange={(date) => updateEntry(entry.id, 'date', date)}
                            placeholder="Select date"
                            style={{
                              border: (noCryptoGlobal === false && (!entry.date || entry.date.trim() === '')) && !allFieldsComplete ? '1px solid crimson' : (entry.date && entry.date.trim() !== '' ? '1px solid #0066cc' : '1px solid #ddd')
                            }}
                          />
                        </div>
                      </div>
                      <div style={{ marginBottom: '10px' }}>
                        <div style={{ fontSize: '13.2px', color: '#525252', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold', paddingTop: '7px' }}>
                          Based on today's total value:
                        </div>
                        <div style={{ position: 'relative' }}>
                          <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                          <input
                            type="number"
                            inputMode="decimal"
                            value={entry.fees || ''}
                            onChange={(e) => updateEntry(entry.id, 'fees', parseFloat(e.target.value) || 0)}
                            placeholder="Penalties, fees, & taxes"
                            step="any"
                            min="0"
                            style={{
                              padding: '8px 12px 8px 25px',
                              fontSize: '14px',
                              border: (noCryptoGlobal === false && (!entry.fees || entry.fees === 0)) && !allFieldsComplete ? '1px solid crimson' : (entry.fees > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                              borderRadius: '4px',
                              width: '100%',
                              height: '35px',
                              boxSizing: 'border-box'
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {entries.length > 1 && (
                      <button
                        onClick={() => removeEntry(entry.id)}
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
                        title="Remove this crypto entry"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}

                {cryptoError && (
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
                      {cryptoError}
                    </div>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span 
                      onClick={addEntry}
                      style={{
                        fontSize: '13px',
                        color: '#1e90ff',
                        cursor: 'pointer',
                        fontWeight: 'normal'
                      }}
                    >
                      Add Crypto Currency
                    </span>
                    <button
                      onClick={addEntry}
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
                      title="Add another crypto"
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
                  If purchased the same crypto twice, add it twice
                </div>
              </>
            )}
          </div>

          <div className="result" style={{ marginTop: '8px', padding: '6px' }}>
            {noCryptoGlobal === null ? (
              <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
                Please fill out the missing field(s)
              </span>
            ) : allFieldsComplete || noCryptoGlobal === true ? (
              <>
                <span style={{ fontSize: '16.8px', fontWeight: 'normal', color: '#525252' }}>Total: </span>
                <span style={{ color: '#0066cc' }}>${total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
              </>
            ) : (
              <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
                Please fill out the missing field(s)
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
