'use client';

import { useState, useEffect } from 'react';
import DatePicker from '../DatePicker';

interface InvestmentFundCalculatorProps {
  onTotalChange: (total: number) => void;
  onValidationChange?: (isValid: boolean) => void;
}

type FundOption = 'voluntary' | 'paperwork' | 'thirdparty' | null;

export default function InvestmentFundCalculator({ onTotalChange, onValidationChange }: InvestmentFundCalculatorProps) {
  const [fundValue, setFundValue] = useState<number>(0);
  const [fees, setFees] = useState<number>(0);
  const [option, setOption] = useState<FundOption>(null);
  const [noFundGlobal, setNoFundGlobal] = useState(true);

  useEffect(() => {
    // If "do not have investment fund" is selected, return 0
    if (noFundGlobal) {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(true);
      }
      return;
    }

    // Check if all required fields are filled
    const showInputs = option !== 'thirdparty';
    let allFieldsComplete = true;

    // First check if an option has been selected
    if (!option) {
      allFieldsComplete = false;
    } else if (showInputs) {
      // Investment Fund Value must be filled (not 0, null, undefined, or empty)
      if (!fundValue || fundValue === 0) {
        allFieldsComplete = false;
      }

      // Fees, Tax, and Penalties must be filled (not 0, null, undefined, or empty)
      if (!fees || fees === 0) {
        allFieldsComplete = false;
      }
    }

    if (option === 'thirdparty') {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(true);
      }
    } else {
      const total = fundValue - fees;
      onTotalChange(total);
      if (onValidationChange) {
        onValidationChange(allFieldsComplete);
      }
    }
  }, [fundValue, fees, option, noFundGlobal, onTotalChange, onValidationChange]);

  const showInputs = option !== 'thirdparty';
  const total = fundValue - fees;

  // Check if all required fields are filled
  let allFieldsComplete = true;

  if (!noFundGlobal) {
    // First check if an option has been selected
    if (!option) {
      allFieldsComplete = false;
    } else if (showInputs) {
      // Investment Fund Value must be filled (not 0, null, undefined, or empty)
      if (!fundValue || fundValue === 0) {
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
          Investment Funds
        </div>
        <div style={{ position: 'absolute', top: '32px', left: '5%', fontSize: '9px', color: '#333', fontWeight: 'bold' }}>
          Traditional IRA - Roth IRA - 401(k) - 403(b) - 457
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingTop: '5%' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="fundGlobalOption"
                  checked={noFundGlobal}
                  onChange={() => {
                    setNoFundGlobal(true);
                    // Reset all fields when "no fund" is selected
                    setFundValue(0);
                    setFees(0);
                    setOption(null);
                  }}
                  style={{ marginRight: '4px' }}
                />
                <span>I do not have</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="fundGlobalOption"
                  checked={!noFundGlobal}
                  onChange={() => setNoFundGlobal(false)}
                  style={{ marginRight: '4px' }}
                />
                <span>I have investment fund</span>
              </label>
            </div>

            {!noFundGlobal && (
              <>
                <div style={{ margin: '10px 0 15px 0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="fundOption"
                      value="voluntary"
                      checked={option === 'voluntary'}
                      onChange={() => setOption('voluntary')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>You voluntarily signed up for the fund</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="fundOption"
                      value="paperwork"
                      checked={option === 'paperwork'}
                      onChange={() => setOption('paperwork')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>You can access it by completing some paperwork, such as showing hardship, but you can still withdraw it if you choose</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="fundOption"
                      value="thirdparty"
                      checked={option === 'thirdparty'}
                      onChange={() => setOption('thirdparty')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>A third party reviews your request and can approve or deny it</span>
                  </label>
                </div>

                {showInputs && (
                  <>
                    <div style={{ margin: '10px 0' }}>
                      <div className="label" style={{ fontSize: '13.2px', marginBottom: '8px', textAlign: 'left', color: '#525252' }}>
                        Investment Funds value as if you would cash it out today
                      </div>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                        <input
                          type="number"
                          value={fundValue || ''}
                          onChange={(e) => setFundValue(parseFloat(e.target.value) || 0)}
                          placeholder="Value if cashed out today"
                          step="any"
                          min="0"
                        />
                      </div>
                    </div>

                    <div style={{ margin: '10px 0' }}>
                      <div className="label" style={{ fontSize: '13.2px', marginBottom: '8px', textAlign: 'left', color: '#525252' }}>
                        Fees, Tax, and Penalties as if you would cash it today
                      </div>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                        <input
                          type="number"
                          value={fees || ''}
                          onChange={(e) => setFees(parseFloat(e.target.value) || 0)}
                          placeholder="Fees and taxes if cashed today"
                          step="any"
                          min="0"
                        />
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          <div className="result">
            {!allFieldsComplete && !noFundGlobal ? (
              <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
                Please fill out all the fields
              </span>
            ) : (
              <>
                <span style={{ fontSize: '16.8px', fontWeight: 'normal', color: '#525252' }}>Total: </span>
                <span style={{ color: total < 0 ? '#ff0000' : '#006400' }}>
                  ${(allFieldsComplete && !noFundGlobal) ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
