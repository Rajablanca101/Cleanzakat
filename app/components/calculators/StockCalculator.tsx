'use client';

import { useState, useEffect } from 'react';

interface StockCalculatorProps {
  onTotalChange: (total: number) => void;
}

type StockOption = 'daily' | 'longterm' | null;

export default function StockCalculator({ onTotalChange }: StockCalculatorProps) {
  const [stockValue, setStockValue] = useState<number>(0);
  const [fees, setFees] = useState<number>(0);
  const [option, setOption] = useState<StockOption>(null);

  useEffect(() => {
    if (option === 'longterm') {
      onTotalChange(0);
    } else {
      const total = stockValue - fees;
      onTotalChange(total);
    }
  }, [stockValue, fees, option, onTotalChange]);

  const showInputs = option !== 'longterm';
  const total = stockValue - fees;

  return (
    <div className="labeled-box" style={{ margin: 0 }}>
      <div className="calculator-box" style={{ height: '100%', minHeight: '280px' }}>
        <span style={{ position: 'absolute', top: '10px', left: '15px', fontSize: '20px', fontWeight: 'bold', color: '#764ba2', background: 'white', padding: '0 5px' }}>
          F
        </span>
        <div className="label" style={{ fontSize: '12px', marginBottom: '6px' }}>Stock Exchange</div>

        <div style={{ margin: '10px 0 15px 0' }}>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
            <input
              type="radio"
              name="stockOption"
              value="daily"
              checked={option === 'daily'}
              onChange={() => setOption('daily')}
              style={{ marginRight: '8px', flexShrink: 0 }}
            />
            <span>Daily trade: You buy and sell whenever you feel the price is right</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
            <input
              type="radio"
              name="stockOption"
              value="longterm"
              checked={option === 'longterm'}
              onChange={() => setOption('longterm')}
              style={{ marginRight: '8px', flexShrink: 0 }}
            />
            <span>Long-term investment: You intend to hold it and do not plan to sell anytime soon</span>
          </label>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {showInputs && (
            <>
              <div style={{ margin: '10px 0' }}>
                <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                  Stock Value
                </div>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                  <input
                    type="number"
                    value={stockValue || ''}
                    onChange={(e) => setStockValue(parseFloat(e.target.value) || 0)}
                    placeholder="Enter stock value"
                    step="any"
                    min="0"
                  />
                </div>
              </div>

              <div style={{ margin: '10px 0' }}>
                <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                  Fees, Tax, and Penalties
                </div>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                  <input
                    type="number"
                    value={fees || ''}
                    onChange={(e) => setFees(parseFloat(e.target.value) || 0)}
                    placeholder="Enter fees and taxes"
                    step="any"
                    min="0"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="result">
          <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Total: </span>
          <span style={{ color: total < 0 ? '#ff0000' : '#333' }}>
            ${showInputs ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
          </span>
        </div>
      </div>
    </div>
  );
}
