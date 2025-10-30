'use client';

import { useState, useEffect } from 'react';
import { CRYPTO_OPTIONS, CryptoOption } from '@/types';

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
  date: string;
}

export default function CryptoCalculator({ onTotalChange, onEntriesChange, onFeesChange, onValidationChange }: CryptoCalculatorProps) {
  const [entries, setEntries] = useState<CryptoEntry[]>([
    { id: 1, selectedCrypto: CRYPTO_OPTIONS[0], amount: 0, date: '' }
  ]);
  const [fees, setFees] = useState<number>(0);
  const [nextId, setNextId] = useState(2);
  const [noCryptoGlobal, setNoCryptoGlobal] = useState(true);

  useEffect(() => {
    // If "do not have crypto" is selected, skip validation and return 0
    if (noCryptoGlobal) {
      onTotalChange(0);
      if (onEntriesChange) {
        onEntriesChange([]);
      }
      if (onValidationChange) {
        onValidationChange(true); // No crypto is valid state
      }
      return;
    }

    // Check if all required fields are filled
    const hasEmptyFields = entries.some(entry =>
      !entry.date || entry.date.trim() === '' ||
      entry.amount === '' || entry.amount === null || entry.amount === undefined ||
      (!entry.amount && entry.amount !== 0)
    );

    const hasEmptyFees = !fees || fees === 0;

    if (hasEmptyFields || hasEmptyFees) {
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
      return sum + (entry.selectedCrypto.price * entry.amount);
    }, 0);

    total -= fees;
    onTotalChange(total);

    // Also pass the entries if callback is provided
    if (onEntriesChange) {
      const simplifiedEntries = entries
        .filter(entry => entry.amount > 0)
        .map(entry => ({
          name: entry.selectedCrypto.name,
          amount: entry.amount,
          currentPrice: entry.selectedCrypto.price,
          date: entry.date
        }));
      onEntriesChange(simplifiedEntries);
    }

    // Pass fees to parent if callback is provided
    if (onFeesChange) {
      onFeesChange(fees);
    }
  }, [entries, fees, onTotalChange, onEntriesChange, onFeesChange, onValidationChange, noCryptoGlobal]);

  const addEntry = () => {
    setEntries([...entries, { id: nextId, selectedCrypto: CRYPTO_OPTIONS[0], amount: 0, date: '' }]);
    setNextId(nextId + 1);
  };

  const removeEntry = (id: number) => {
    if (entries.length > 1) {
      setEntries(entries.filter(entry => entry.id !== id));
    }
  };

  const updateEntry = (id: number, field: 'crypto' | 'amount' | 'date', value: CryptoOption | number | string) => {
    setEntries(entries.map(entry => {
      if (entry.id === id) {
        if (field === 'crypto') {
          return { ...entry, selectedCrypto: value as CryptoOption };
        } else if (field === 'amount') {
          return { ...entry, amount: value as number };
        } else {
          return { ...entry, date: value as string };
        }
      }
      return entry;
    }));
  };

  // Check if all required fields are filled for display
  let hasEmptyFields = false;
  let hasEmptyFees = false;

  if (!noCryptoGlobal) {
    hasEmptyFields = entries.some(entry =>
      !entry.date || entry.date.trim() === '' ||
      entry.amount === '' || entry.amount === null || entry.amount === undefined ||
      (!entry.amount && entry.amount !== 0)
    );
    hasEmptyFees = !fees || fees === 0;
  }

  const allFieldsComplete = !hasEmptyFields && !hasEmptyFees;

  let total = 0;
  if (allFieldsComplete && !noCryptoGlobal) {
    total = entries.reduce((sum, entry) => sum + (entry.selectedCrypto.price * entry.amount), 0) - fees;
  }

  return (
    <div className="labeled-box">
      <div className="calculator-box">
        <div style={{ position: 'absolute', top: '10px', left: '5%', fontSize: '15.6px', fontWeight: 'bold', color: '#1e90ff', textTransform: 'uppercase', marginBottom: '10%' }}>
          Crypto
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingTop: '5%' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="cryptoGlobalOption"
                  checked={noCryptoGlobal}
                  onChange={() => {
                    setNoCryptoGlobal(true);
                    // Keep only one entry and clear it when "do not have crypto" is selected
                    setEntries([{ id: 1, selectedCrypto: CRYPTO_OPTIONS[0], amount: '', date: '' }]);
                    setNextId(2);
                    setFees(0);
                  }}
                  style={{ marginRight: '4px' }}
                />
                <span>Do not have crypto</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="cryptoGlobalOption"
                  checked={!noCryptoGlobal}
                  onChange={() => setNoCryptoGlobal(false)}
                  style={{ marginRight: '4px' }}
                />
                <span>Has own Crypto</span>
              </label>
            </div>

            {!noCryptoGlobal && (
              <>
                <div style={{ maxHeight: '200px', overflowY: 'auto', flex: 1 }}>
                  {entries.map((entry, index) => (
                    <div
                      key={entry.id}
                      style={{
                        margin: '6px 0',
                        paddingTop: index > 0 ? '10px' : '0',
                        borderTop: index > 0 ? '1px solid #e0e0e0' : 'none'
                      }}
                    >
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ flex: 1.5 }}>
                          <select
                            value={entry.selectedCrypto.name}
                            onChange={(e) => {
                              const crypto = CRYPTO_OPTIONS.find(c => c.name === e.target.value);
                              if (crypto) updateEntry(entry.id, 'crypto', crypto);
                            }}
                            style={{
                              width: '100%',
                              padding: '4px 8px',
                              fontSize: '13px',
                              border: '1px solid #e0e0e0',
                              borderRadius: '5px',
                              textAlign: 'center',
                              background: 'white'
                            }}
                          >
                            {CRYPTO_OPTIONS.map(option => (
                              <option key={option.name} value={option.name}>
                                {option.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div style={{ flex: 0.8 }}>
                          <input
                            type="number"
                            value={entry.amount || ''}
                            onChange={(e) => updateEntry(entry.id, 'amount', parseFloat(e.target.value) || 0)}
                            placeholder="Enter amount"
                            step="any"
                            min="0"
                            style={{
                              padding: '4px 8px',
                              fontSize: '13px',
                              width: '100%',
                              border: '1px solid #e0e0e0',
                              borderRadius: '5px'
                            }}
                          />
                        </div>
                        <div style={{ flex: 1 }}>
                          <input
                            type="date"
                            value={entry.date}
                            onChange={(e) => updateEntry(entry.id, 'date', e.target.value)}
                            onClick={(e) => e.currentTarget.showPicker?.()}
                            style={{
                              width: '100%',
                              cursor: 'pointer',
                              padding: '4px 8px',
                              fontSize: '13px',
                              border: '1px solid #e0e0e0',
                              borderRadius: '5px'
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                    <div>
                      {entries.length > 1 && (
                        <button
                          onClick={() => removeEntry(entries[entries.length - 1].id)}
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
                          title="Remove last crypto entry"
                        >
                          −
                        </button>
                      )}
                    </div>
                    <button
                      onClick={addEntry}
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
                      title="Add another crypto"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div style={{ margin: '10px 0', paddingTop: '10px', borderTop: '1px solid #e0e0e0' }}>
                  <div className="label" style={{ fontSize: '11px', marginBottom: '4px', textAlign: 'left', color: '#666' }}>
                    Fees, Tax, and Penalties
                  </div>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '13px' }}>$</span>
                    <input
                      type="number"
                      value={fees || ''}
                      onChange={(e) => setFees(parseFloat(e.target.value) || 0)}
                      placeholder="Enter total fees"
                      step="any"
                      min="0"
                      style={{
                        padding: '4px 8px 4px 25px',
                        fontSize: '13px'
                      }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="result" style={{ marginTop: '8px', padding: '6px' }}>
            {allFieldsComplete || noCryptoGlobal ? (
              <>
                <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Total Assets: </span>
                <span style={{ color: '#1e90ff' }}>${total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
              </>
            ) : (
              <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
                Please fill out all the fields
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
