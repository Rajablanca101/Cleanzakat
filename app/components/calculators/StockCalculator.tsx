'use client';

import { useState, useEffect } from 'react';
import DatePicker from '../DatePicker';

interface StockCalculatorProps {
  onTotalChange: (total: number) => void;
  onValidationChange?: (isValid: boolean) => void;
}

type StockOption = 'daily' | 'longterm' | null;

export default function StockCalculator({ onTotalChange, onValidationChange }: StockCalculatorProps) {
  const [stockValue, setStockValue] = useState<number>(0);
  const [fees, setFees] = useState<number>(0);
  const [option, setOption] = useState<StockOption>(null);
  const [noStockGlobal, setNoStockGlobal] = useState(true);

  useEffect(() => {
    // If "do not own stock" is selected, return 0
    if (noStockGlobal) {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(true);
      }
      return;
    }

    // Check if all required fields are filled
    const showInputs = option !== 'longterm';
    let allFieldsComplete = true;

    // First check if an option has been selected
    if (!option) {
      allFieldsComplete = false;
    } else if (showInputs) {
      // Stock Value must be filled (not 0, null, undefined, or empty)
      if (!stockValue || stockValue === 0) {
        allFieldsComplete = false;
      }

      // Fees, Tax, and Penalties must be filled (not 0, null, undefined, or empty)
      if (!fees || fees === 0) {
        allFieldsComplete = false;
      }
    }

    if (option === 'longterm') {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(true);
      }
    } else {
      const total = stockValue - fees;
      onTotalChange(total);
      if (onValidationChange) {
        onValidationChange(allFieldsComplete);
      }
    }
  }, [stockValue, fees, option, noStockGlobal, onTotalChange, onValidationChange]);

  const showInputs = option !== 'longterm';
  const total = stockValue - fees;

  // Check if all required fields are filled
  let allFieldsComplete = true;

  if (!noStockGlobal) {
    // First check if an option has been selected
    if (!option) {
      allFieldsComplete = false;
    } else if (showInputs) {
      // Stock Value must be filled (not 0, null, undefined, or empty)
      if (!stockValue || stockValue === 0) {
        allFieldsComplete = false;
      }

      // Fees, Tax, and Penalties must be filled (not 0, null, undefined, or empty)
      if (!fees || fees === 0) {
        allFieldsComplete = false;
      }
    }
  }

  return (
    <div className="labeled-box">
      <div className="calculator-box" style={{ borderRadius: '12px' }}>
        <div style={{ position: 'absolute', top: '10px', left: '5%', fontSize: '15.6px', fontWeight: 'bold', color: '#1773cc', textTransform: 'uppercase', marginBottom: '10%' }}>
          Stock Exchange
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', paddingTop: '5%' }}>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
            <input
              type="radio"
              name="stockGlobalOption"
              checked={noStockGlobal}
              onChange={() => {
                setNoStockGlobal(true);
                // Reset all fields when "no stock" is selected
                setStockValue(0);
                setFees(0);
                setOption(null);
              }}
              style={{ marginRight: '4px' }}
            />
            <span>I do not own stock</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
            <input
              type="radio"
              name="stockGlobalOption"
              checked={!noStockGlobal}
              onChange={() => setNoStockGlobal(false)}
              style={{ marginRight: '4px' }}
            />
            <span>I own stock</span>
          </label>
        </div>

        {!noStockGlobal && (
          <div style={{ margin: '10px 0 15px 0' }}>
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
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
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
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
        )}

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {showInputs && !noStockGlobal && (
            <>
              <div style={{ margin: '10px 0' }}>
                <div className="label" style={{ fontSize: '13.2px', marginBottom: '8px', textAlign: 'left', color: '#525252' }}>
                  Stock Value as of today
                </div>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                  <input
                    type="number"
                    value={stockValue || ''}
                    onChange={(e) => setStockValue(parseFloat(e.target.value) || 0)}
                    placeholder="Stock value as of today"
                    step="any"
                    min="0"
                  />
                </div>
              </div>

              <div style={{ margin: '10px 0' }}>
                <div className="label" style={{ fontSize: '13.2px', marginBottom: '8px', textAlign: 'left', color: '#525252' }}>
                  Fees, Tax, and Penalties as if you would sell it today
                </div>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                  <input
                    type="number"
                    value={fees || ''}
                    onChange={(e) => setFees(parseFloat(e.target.value) || 0)}
                    placeholder="Fees and taxes if sold today"
                    step="any"
                    min="0"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="result">
          {!allFieldsComplete && !noStockGlobal ? (
            <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
              Please fill out all the fields
            </span>
          ) : (
            <>
              <span style={{ fontSize: '16.8px', fontWeight: 'normal', color: '#525252' }}>Total: </span>
              <span style={{ color: total < 0 ? '#ff0000' : '#006400' }}>
                ${(allFieldsComplete && !noStockGlobal) ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
