'use client';

import { useState, useEffect } from 'react';

interface CashCalculatorProps {
  onTotalChange: (total: number) => void;
}

export default function CashCalculator({ onTotalChange }: CashCalculatorProps) {
  const [cash, setCash] = useState<number>(0);
  const [loan, setLoan] = useState<number>(0);
  const [fees, setFees] = useState<number>(0);
  const [feeOption, setFeeOption] = useState<'subtract' | 'no-subtract'>('subtract');

  useEffect(() => {
    const netTotal = cash - loan;
    onTotalChange(netTotal);
  }, [cash, loan, fees, feeOption, onTotalChange]);

  const total = cash - loan;

  return (
    <div className="labeled-box" style={{ margin: 0 }}>
      <div className="calculator-box" style={{ height: '100%', minHeight: '280px' }}>
        <span style={{ position: 'absolute', top: '10px', left: '15px', fontSize: '20px', fontWeight: 'bold', color: '#764ba2', background: 'white', padding: '0 5px' }}>
          A
        </span>
        <div className="label" style={{ fontSize: '12px', marginBottom: '6px' }}>Cash & Loans</div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around' }}>
          <div style={{ margin: '10px 0' }}>
            <div className="label" style={{ fontSize: '11px', marginBottom: '4px', textAlign: 'left', color: '#666' }}>
              Cash in Bank
            </div>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
              <input
                type="number"
                value={cash || ''}
                onChange={(e) => setCash(parseFloat(e.target.value) || 0)}
                placeholder="Enter cash amount"
                step="any"
                min="0"
              />
            </div>
          </div>

          <div style={{ margin: '10px 0' }}>
            <div className="label" style={{ fontSize: '11px', marginBottom: '4px', textAlign: 'left', color: '#666' }}>
              Credit Card Loans
            </div>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
              <input
                type="number"
                value={loan || ''}
                onChange={(e) => setLoan(parseFloat(e.target.value) || 0)}
                placeholder="Enter loan amount"
                step="any"
                min="0"
              />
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
          <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Total: </span>
          <span style={{ color: total < 0 ? '#ff0000' : '#333' }}>
            ${total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          </span>
        </div>
      </div>
    </div>
  );
}
