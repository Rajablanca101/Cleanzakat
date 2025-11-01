'use client';

import { useState, useEffect } from 'react';
import DatePicker from '../DatePicker';

interface StockCalculatorProps {
  onTotalChange: (total: number) => void;
  onValidationChange?: (isValid: boolean) => void;
  onStockDataChange?: (value: number, date: string, option: string) => void;
  onFeesChange?: (fees: number) => void;
}

type StockOption = 'daily' | 'longterm' | null;

export default function StockCalculator({ onTotalChange, onValidationChange, onStockDataChange, onFeesChange }: StockCalculatorProps) {
  const [stockValue, setStockValue] = useState<number>(0);
  const [fees, setFees] = useState<number>(0);
  const [stockDate, setStockDate] = useState<string>('');
  const [option, setOption] = useState<StockOption>(null);
  const [noStockGlobal, setNoStockGlobal] = useState<boolean | null>(true);

  useEffect(() => {
    // If no option is selected or "do not own stock" is selected, return 0
    if (noStockGlobal === null || noStockGlobal === true) {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(true);
      }
      return;
    }

    // Check if all required fields are filled
    const showInputs = option === 'daily';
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

      // Date must be filled
      if (!stockDate || stockDate.trim() === '') {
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
    
    // Pass stock data to parent for 365-day eligibility check (using actual entered date)
    if (onStockDataChange) {
      onStockDataChange(stockValue, stockDate, option || '');
    }
    
    // Pass stock fees to parent
    if (onFeesChange) {
      onFeesChange(noStockGlobal ? 0 : fees);
    }
  }, [stockValue, fees, stockDate, option, noStockGlobal, onTotalChange, onValidationChange, onStockDataChange, onFeesChange]);

  const showInputs = option === 'daily';
  const total = stockValue - fees;

  // Check if all required fields are filled
  let allFieldsComplete = true;

  if (noStockGlobal === false) {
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

      // Date must be filled
      if (!stockDate || stockDate.trim() === '') {
        allFieldsComplete = false;
      }
    }
  }

  return (
    <div className="labeled-box">
      <div className="calculator-box" style={{ borderRadius: '9.6px' }}>
        <div style={{ position: 'absolute', top: '0', left: '0', right: '0', fontSize: '15.6px', fontWeight: 'bold', color: '#003366', backgroundColor: '#97c1ff', padding: '15px 12px 15px 12px', borderRadius: '9.6px 9.6px 0 0', textTransform: 'uppercase', textAlign: 'center' }}>
          Stock Exchange
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', paddingTop: '45px' }}>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
            <input
              type="radio"
              name="stockGlobalOption"
              checked={noStockGlobal === true}
              onChange={() => {
                setNoStockGlobal(true);
                // Reset all fields when "no stock" is selected
                setStockValue(0);
                setFees(0);
                setStockDate('');
                setOption(null);
              }}
              style={{ marginRight: '4px' }}
            />
            <span>I don't own stocks</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
            <input
              type="radio"
              name="stockGlobalOption"
              checked={noStockGlobal === false}
              onChange={() => setNoStockGlobal(false)}
              style={{ marginRight: '4px' }}
            />
            <span>I own stocks</span>
          </label>
        </div>

        {noStockGlobal === true && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            flex: 1,
            marginTop: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
              <span style={{ fontSize: '16px', color: '#28a745' }}>✓</span>
              <span style={{ fontSize: '14px', color: '#28a745', textTransform: 'uppercase' }}>
                NO ZAKAT to calculate
              </span>
            </div>
          </div>
        )}

        {noStockGlobal === false && (
          <div style={{ margin: '10px 0 15px 0', border: '1px solid #666', borderRadius: '8px', padding: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
              <input
                type="radio"
                name="stockOption"
                value="daily"
                checked={option === 'daily'}
                onChange={() => setOption('daily')}
                style={{ marginRight: '8px', flexShrink: 0 }}
              />
              <span>Daily trade: Buy and sell as prices fluctuate</span>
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
              <span>Long-term investment: Hold without plans to sell soon</span>
            </label>

            {option === 'longterm' && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                marginTop: '20px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                  <span style={{ fontSize: '16px', color: '#28a745' }}>✓</span>
                  <span style={{ fontSize: '14px', color: '#28a745', textTransform: 'uppercase' }}>
                    NO ZAKAT to calculate
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {showInputs && noStockGlobal === false && (
            <>
              <div style={{ margin: '10px 0', display: 'flex', gap: '10px' }}>
                <div style={{ flex: 0.5 }}>
                  <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px', textAlign: 'left' }}>
                    As if you were to cash it out today
                  </div>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={stockValue || ''}
                      onChange={(e) => setStockValue(parseFloat(e.target.value) || 0)}
                      placeholder="Stocks value"
                      step="any"
                      min="0"
                      style={{
                        padding: '8px 12px 8px 25px',
                        fontSize: '14px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        width: '100%',
                        height: '35px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>
                <div style={{ flex: 0.5 }}>
                  <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px', textAlign: 'left' }}>
                    Date purchased/acquired
                  </div>
                  <div style={{ height: '35px' }}>
                    <DatePicker
                      value={stockDate}
                      onChange={(date) => setStockDate(date)}
                      placeholder="Select date"
                    />
                  </div>
                </div>
              </div>
              <div style={{ margin: '6px 0 10px 0' }}>
                <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px', textAlign: 'left' }}>
                  &nbsp;
                </div>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={fees || ''}
                    onChange={(e) => setFees(parseFloat(e.target.value) || 0)}
                    placeholder="Penalties, fees, & taxes"
                    step="any"
                    min="0"
                    style={{
                      padding: '8px 12px 8px 25px',
                      fontSize: '14px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      width: '100%',
                      height: '35px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="result">
          {noStockGlobal === null ? (
            <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
              Please fill out the missing field(s)
            </span>
          ) : !allFieldsComplete && noStockGlobal === false ? (
            <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
              Please fill out the missing field(s)
            </span>
          ) : (
            <>
              <span style={{ fontSize: '16.8px', fontWeight: 'normal', color: '#525252' }}>Total: </span>
              <span style={{ color: '#0066cc' }}>
                ${(allFieldsComplete && noStockGlobal === false) ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
