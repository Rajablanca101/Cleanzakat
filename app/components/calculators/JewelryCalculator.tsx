'use client';

import { useState, useEffect } from 'react';
import DatePicker from '../DatePicker';

interface JewelryCalculatorProps {
  onTotalChange: (total: number) => void;
  onValidationChange?: (isValid: boolean) => void;
  onJewelryDataChange?: (value: number, date: string, option: string) => void;
  onFeesChange?: (fees: number) => void;
}

type JewelryOption = 'spouse' | 'special' | 'savings' | null;

export default function JewelryCalculator({ onTotalChange, onValidationChange, onJewelryDataChange, onFeesChange }: JewelryCalculatorProps) {
  const [jewelryValue, setJewelryValue] = useState<number>(0);
  const [jewelryDate, setJewelryDate] = useState<string>('');
  const [taxes, setTaxes] = useState<number>(0);
  const [option, setOption] = useState<JewelryOption>(null);
  const [feeOption, setFeeOption] = useState<'subtract' | 'no-subtract'>('subtract');
  const [noJewelryGlobal, setNoJewelryGlobal] = useState<boolean | null>(true);

  useEffect(() => {
    // If no option is selected or "do not have jewelry" is selected, return 0
    if (noJewelryGlobal === null || noJewelryGlobal === true) {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(noJewelryGlobal !== null);
      }
      return;
    }

    // Determine if showing inputs
    const showInputs = option === 'savings';

    // Check if all required fields are filled
    let hasEmptyFields = false;

    if (showInputs) {
      // Jewelry value must be populated
      hasEmptyFields = !jewelryValue || jewelryValue === 0;

      // Date must be populated
      hasEmptyFields = hasEmptyFields || !jewelryDate || jewelryDate.trim() === '';

      // If "no-subtract" is selected, fees field must be populated
      const isFeesRequired = feeOption === 'no-subtract';
      if (isFeesRequired) {
        hasEmptyFields = hasEmptyFields || !taxes || taxes === 0;
      }
    }

    const allFieldsComplete = !hasEmptyFields;

    if (option === 'spouse' || option === 'special') {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(true);
      }
    } else {
      // If "subtract" is selected, taxes are already accounted for in the value
      // If "no-subtract" is selected, subtract the taxes from the jewelry value
      const total = feeOption === 'subtract' ? jewelryValue : jewelryValue - taxes;
      onTotalChange(total);
      if (onValidationChange) {
        onValidationChange(allFieldsComplete);
      }
    }
    
    // Pass jewelry data to parent for 365-day eligibility check
    if (onJewelryDataChange) {
      onJewelryDataChange(jewelryValue, jewelryDate, option || '');
    }
    
    // Pass jewelry fees to parent (only when "no-subtract" option is selected and there are taxes)
    if (onFeesChange) {
      const jewelryFees = (feeOption === 'no-subtract' && showInputs && noJewelryGlobal === false) ? taxes : 0;
      onFeesChange(jewelryFees);
    }
  }, [jewelryValue, jewelryDate, taxes, option, feeOption, noJewelryGlobal, onTotalChange, onValidationChange, onJewelryDataChange, onFeesChange]);

  const showInputs = option === 'savings';

  // Check if all required fields are filled
  let hasEmptyFields = false;

  if (showInputs && noJewelryGlobal === false) {
    // Jewelry value must be populated
    hasEmptyFields = !jewelryValue || jewelryValue === 0;

    // Date must be populated
    hasEmptyFields = hasEmptyFields || !jewelryDate || jewelryDate.trim() === '';

    // If "no-subtract" is selected, fees field must be populated
    const isFeesRequired = feeOption === 'no-subtract';
    if (isFeesRequired) {
      hasEmptyFields = hasEmptyFields || !taxes || taxes === 0;
    }
  }

  const allFieldsComplete = !hasEmptyFields;

  const total = feeOption === 'subtract' ? jewelryValue : jewelryValue - taxes;

  return (
    <div className="labeled-box">
      <div className="calculator-box" style={{ borderRadius: '9.6px' }}>
        <div style={{ position: 'absolute', top: '0', left: '0', right: '0', fontSize: '15.6px', fontWeight: 'bold', color: '#003366', backgroundColor: '#97c1ff', padding: '15px 12px 15px 12px', borderRadius: '9.6px 9.6px 0 0', textTransform: 'uppercase', textAlign: 'center' }}>
          Jewelry
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingTop: '38px' }}>
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="jewelryGlobalOption"
                  checked={noJewelryGlobal === true}
                  onChange={() => {
                    setNoJewelryGlobal(true);
                    // Reset all fields when "no jewelry" is selected
                    setJewelryValue(0);
                    setJewelryDate('');
                    setTaxes(0);
                    setOption(null);
                    setFeeOption('subtract');
                  }}
                  style={{ marginRight: '4px' }}
                />
                <span>I don't own jewelry</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="jewelryGlobalOption"
                  checked={noJewelryGlobal === false}
                  onChange={() => setNoJewelryGlobal(false)}
                  style={{ marginRight: '4px' }}
                />
                <span>I own jewelry</span>
              </label>
            </div>
          </div>

          {noJewelryGlobal === true && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              flex: 1,
              marginTop: '20px'
            }}>
              <div style={{ 
                padding: '20px', 
                backgroundColor: '#f5f5f5', 
                borderRadius: '8px', 
                textAlign: 'center'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                  <span style={{ fontSize: '16px', color: '#28a745' }}>✓</span>
                  <span style={{ fontSize: '14px', color: '#28a745', textTransform: 'uppercase' }}>
                    NO ZAKAT to calculate
                  </span>
                </div>
              </div>
            </div>
          )}

          {noJewelryGlobal === false && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ margin: '10px 0 15px 0', border: '1px solid #666', borderRadius: '8px', padding: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="jewelryOption"
                      value="spouse"
                      checked={option === 'spouse'}
                      onChange={() => setOption('spouse')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>My spouse's jewelry</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="jewelryOption"
                      value="special"
                      checked={option === 'special'}
                      onChange={() => setOption('special')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>For personal use, with no investment intention</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="jewelryOption"
                      value="savings"
                      checked={option === 'savings'}
                      onChange={() => setOption('savings')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>Kept as an investment to sell when needed</span>
                  </label>

                  {(option === 'spouse' || option === 'special') && (
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'center', 
                      alignItems: 'center', 
                      marginTop: '15px'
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

                {showInputs && (
                  <>
                    <div style={{ margin: '10px 0', display: 'flex', gap: '10px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ position: 'relative', marginTop: '17px' }}>
                          <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                          <input
                            type="number"
                            inputMode="decimal"
                            value={jewelryValue || ''}
                            onChange={(e) => setJewelryValue(parseFloat(e.target.value) || 0)}
                            placeholder="Value as of today"
                            step="any"
                            min="0"
                          />
                        </div>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '11px', color: '#525252', marginBottom: '4px', textAlign: 'right' }}>
                          Since owned
                        </div>
                        <DatePicker
                          value={jewelryDate}
                          onChange={(date) => setJewelryDate(date)}
                          placeholder="Select date"
                        />
                      </div>
                    </div>

                    <div style={{ margin: '8px 0', padding: '8px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer', textAlign: 'left' }}>
                        <input
                          type="radio"
                          name="jewelryFeeOption"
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
                          name="jewelryFeeOption"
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
                            value={taxes || ''}
                            onChange={(e) => setTaxes(parseFloat(e.target.value) || 0)}
                            placeholder="Fees, Tax, and Penalties"
                            step="any"
                            min="0"
                          />
                        </div>
                      </div>
                    )}
                  </>
                )}
            </div>
          )}

          <div className="result">
            {noJewelryGlobal === null ? (
            <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
              Please fill out the missing field(s)
            </span>
          ) : showInputs && !allFieldsComplete && noJewelryGlobal === false ? (
              <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
                Please fill out the missing field(s)
              </span>
            ) : (
              <>
                <span style={{ fontSize: '16.8px', fontWeight: 'normal', color: '#525252' }}>Total: </span>
                <span style={{ color: '#0066cc' }}>
                  ${(showInputs && noJewelryGlobal === false) ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
