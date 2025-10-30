'use client';

import { useState, useEffect } from 'react';

interface JewelryCalculatorProps {
  onTotalChange: (total: number) => void;
  onValidationChange?: (isValid: boolean) => void;
}

type JewelryOption = 'spouse' | 'special' | 'savings' | null;

export default function JewelryCalculator({ onTotalChange, onValidationChange }: JewelryCalculatorProps) {
  const [jewelryValue, setJewelryValue] = useState<number>(0);
  const [jewelryDate, setJewelryDate] = useState<string>('');
  const [taxes, setTaxes] = useState<number>(0);
  const [option, setOption] = useState<JewelryOption>(null);
  const [feeOption, setFeeOption] = useState<'subtract' | 'no-subtract'>('subtract');
  const [noJewelryGlobal, setNoJewelryGlobal] = useState(true);

  useEffect(() => {
    // If "do not have jewelry" is selected, return 0
    if (noJewelryGlobal) {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(true);
      }
      return;
    }

    // Determine if showing inputs
    const showInputs = option !== 'spouse' && option !== 'special';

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
  }, [jewelryValue, jewelryDate, taxes, option, feeOption, noJewelryGlobal, onTotalChange, onValidationChange]);

  const showInputs = option !== 'spouse' && option !== 'special';

  // Check if all required fields are filled
  let hasEmptyFields = false;

  if (showInputs && !noJewelryGlobal) {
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
      <div className="calculator-box">
        <div style={{ position: 'absolute', top: '10px', left: '5%', fontSize: '15.6px', fontWeight: 'bold', color: '#1e90ff', textTransform: 'uppercase', marginBottom: '10%' }}>
          Jewelry
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingTop: '5%' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="jewelryGlobalOption"
                  checked={noJewelryGlobal}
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
                <span>I do not have jewelry</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="jewelryGlobalOption"
                  checked={!noJewelryGlobal}
                  onChange={() => setNoJewelryGlobal(false)}
                  style={{ marginRight: '4px' }}
                />
                <span>Has jewelry</span>
              </label>
            </div>

            {!noJewelryGlobal && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ margin: '10px 0 15px 0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="jewelryOption"
                      value="spouse"
                      checked={option === 'spouse'}
                      onChange={() => setOption('spouse')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>Belongs to your spouse</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="jewelryOption"
                      value="special"
                      checked={option === 'special'}
                      onChange={() => setOption('special')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>Intended to be worn only on special occasions</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="jewelryOption"
                      value="savings"
                      checked={option === 'savings'}
                      onChange={() => setOption('savings')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>Kept as savings for times of hardship</span>
                  </label>
                </div>

                {showInputs && (
                  <>
                    <div style={{ margin: '10px 0', display: 'flex', gap: '10px' }}>
                      <div style={{ flex: 1 }}>
                        <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                          Value of Jewelry
                        </div>
                        <div style={{ position: 'relative' }}>
                          <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                          <input
                            type="number"
                            value={jewelryValue || ''}
                            onChange={(e) => setJewelryValue(parseFloat(e.target.value) || 0)}
                            placeholder="Enter jewelry value"
                            step="any"
                            min="0"
                          />
                        </div>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                          Date Acquired
                        </div>
                        <input
                          type="date"
                          value={jewelryDate}
                          onChange={(e) => setJewelryDate(e.target.value)}
                          onClick={(e) => e.currentTarget.showPicker?.()}
                          required
                          style={{
                            width: '100%',
                            cursor: 'pointer',
                            padding: '8px 12px'
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ margin: '8px 0', padding: '8px 0' }}>
                      <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '5px', cursor: 'pointer', textAlign: 'left' }}>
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
                      <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer', textAlign: 'left' }}>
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
                      <div style={{ margin: '10px 0', paddingTop: '10px', borderTop: '1px solid #e0e0e0' }}>
                        <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                          Fees, Tax, and Penalties
                        </div>
                        <div style={{ position: 'relative' }}>
                          <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                          <input
                            type="number"
                            value={taxes || ''}
                            onChange={(e) => setTaxes(parseFloat(e.target.value) || 0)}
                            placeholder="Enter total fees"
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
          </div>

          <div className="result">
            {showInputs && !allFieldsComplete && !noJewelryGlobal ? (
              <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
                Please fill out all the fields
              </span>
            ) : (
              <>
                <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Total Value: </span>
                <span style={{ color: total < 0 ? '#ff0000' : '#1e90ff' }}>
                  ${(showInputs && !noJewelryGlobal) ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
