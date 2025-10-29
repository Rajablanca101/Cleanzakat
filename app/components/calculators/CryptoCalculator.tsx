'use client';

import { useState, useEffect } from 'react';
import { CRYPTO_OPTIONS, CryptoOption } from '@/types';

interface CryptoCalculatorProps {
  onTotalChange: (total: number) => void;
  onEntriesChange?: (entries: { name: string; amount: number; currentPrice: number }[]) => void;
}

interface CryptoEntry {
  id: number;
  selectedCrypto: CryptoOption;
  amount: number;
}

export default function CryptoCalculator({ onTotalChange, onEntriesChange }: CryptoCalculatorProps) {
  const [entries, setEntries] = useState<CryptoEntry[]>([
    { id: 1, selectedCrypto: CRYPTO_OPTIONS[0], amount: 0 }
  ]);
  const [fees, setFees] = useState<number>(0);
  const [nextId, setNextId] = useState(2);

  useEffect(() => {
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
          currentPrice: entry.selectedCrypto.price
        }));
      onEntriesChange(simplifiedEntries);
    }
  }, [entries, fees, onTotalChange, onEntriesChange]);

  const addEntry = () => {
    setEntries([...entries, { id: nextId, selectedCrypto: CRYPTO_OPTIONS[0], amount: 0 }]);
    setNextId(nextId + 1);
  };

  const updateEntry = (id: number, field: 'crypto' | 'amount', value: CryptoOption | number) => {
    setEntries(entries.map(entry => {
      if (entry.id === id) {
        if (field === 'crypto') {
          return { ...entry, selectedCrypto: value as CryptoOption };
        } else {
          return { ...entry, amount: value as number };
        }
      }
      return entry;
    }));
  };

  const total = entries.reduce((sum, entry) => sum + (entry.selectedCrypto.price * entry.amount), 0) - fees;

  return (
    <div className="labeled-box" style={{ margin: 0 }}>
      <div className="calculator-box" style={{ height: '100%', minHeight: '280px' }}>
        <span style={{ position: 'absolute', top: '10px', left: '15px', fontSize: '20px', fontWeight: 'bold', color: '#764ba2', background: 'white', padding: '0 5px' }}>
          B
        </span>
        <div className="label" style={{ fontSize: '12px', marginBottom: '6px' }}>Crypto Calculator</div>
        <button
          onClick={addEntry}
          style={{
            position: 'absolute',
            top: '35px',
            right: '25px',
            padding: '2px 8px',
            fontSize: '18px',
            background: '#764ba2',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            fontWeight: 'bold',
            width: '28px',
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Add another crypto"
        >
          +
        </button>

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
                  background: 'white',
                  marginBottom: '5px'
                }}
              >
                {CRYPTO_OPTIONS.map(option => (
                  <option key={option.name} value={option.name}>
                    {option.name}
                  </option>
                ))}
              </select>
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
          ))}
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
              style={{ padding: '4px 8px 4px 25px', fontSize: '13px' }}
            />
          </div>
        </div>

        <div className="result" style={{ marginTop: '8px', padding: '6px' }}>
          <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Total Assets: </span>
          <span>${total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
        </div>
      </div>
    </div>
  );
}
