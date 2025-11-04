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
  // Helper function to get default date (367 days before today)
  const getDefaultDate = () => {
    const today = new Date();
    const dateBeforeYear = new Date(today);
    dateBeforeYear.setDate(today.getDate() - 367);
    return dateBeforeYear.toISOString().split('T')[0];
  };

  const [jewelryValue, setJewelryValue] = useState<number>(0);
  const [jewelryDate, setJewelryDate] = useState<string>(getDefaultDate());
  const [jewelryDuration, setJewelryDuration] = useState<'less' | 'more'>('more');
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

  // Individual field validation
  const isJewelryValueMissing = noJewelryGlobal === false && showInputs && (!jewelryValue || jewelryValue === 0);
  const isJewelryDateMissing = noJewelryGlobal === false && showInputs && (!jewelryDate || jewelryDate.trim() === '');
  const isJewelryTaxesMissing = noJewelryGlobal === false && showInputs && feeOption === 'no-subtract' && (!taxes || taxes === 0);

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
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <svg width="27" height="27" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 4H16L20 9L12 20L4 9L8 4ZM9 6L6 9L12 17L18 9L15 6H9Z" fill="#003366"/>
            </svg>
            Jewelry
          </span>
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
                    setJewelryDate(getDefaultDate());
                    setJewelryDuration('more');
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
            <div></div>
          )}

          {noJewelryGlobal === false && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
                <div style={{ margin: '10px 0 15px 0', border: '1px solid #666', borderRadius: '8px', padding: '12px' }}>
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
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="jewelryOption"
                      value="spouse"
                      checked={option === 'spouse'}
                      onChange={() => setOption('spouse')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>My spouse's jewelry (her/his responsability)</span>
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

                  {(option === 'spouse' || option === 'special') && (
                    <div></div>
                  )}
                </div>

                {showInputs && (
                  <>
                    <div style={{ margin: '10px 0' }}>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                        <input
                          type="number"
                          inputMode="decimal"
                          value={jewelryValue || ''}
                          onChange={(e) => setJewelryValue(parseFloat(e.target.value) || 0)}
                          placeholder="Value as of today"
                          step="any"
                          min="0"
                          style={{
                            padding: '8px 12px 8px 25px',
                            fontSize: '14px',
                            border: (noJewelryGlobal === false && showInputs && (!jewelryValue || jewelryValue === 0)) && !allFieldsComplete ? '1px solid crimson' : (jewelryValue > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                            borderRadius: '4px',
                            width: '100%',
                            height: '35px',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ margin: '10px 0' }}>
                      <div style={{ fontSize: '13.2px', color: '#525252', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold', paddingTop: '7px' }}>
                        I started my jewelry investment:
                      </div>
                      <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="jewelryDuration"
                            checked={jewelryDuration === 'more'}
                            onChange={() => {
                              setJewelryDuration('more');
                              // Auto-populate date with 367 days before today
                              const today = new Date();
                              const dateBeforeYear = new Date(today);
                              dateBeforeYear.setDate(today.getDate() - 367);
                              const formattedDate = dateBeforeYear.toISOString().split('T')[0];
                              setJewelryDate(formattedDate);
                            }}
                            style={{ marginRight: '4px' }}
                          />
                          <span>A year from today</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="jewelryDuration"
                            checked={jewelryDuration === 'less'}
                            onChange={() => {
                              setJewelryDuration('less');
                              // Clear the date field to show placeholder
                              setJewelryDate('');
                            }}
                            style={{ marginRight: '4px' }}
                          />
                          <span>Different date</span>
                        </label>
                      </div>
                      <div style={{ height: '35px' }}>
                        <DatePicker
                          value={jewelryDate}
                          onChange={(date) => setJewelryDate(date)}
                          placeholder="Select date"
                          style={{
                            border: (noJewelryGlobal === false && showInputs && (!jewelryDate || jewelryDate.trim() === '')) && !allFieldsComplete ? '1px solid crimson' : (jewelryDate && jewelryDate.trim() !== '' ? '1px solid #0066cc' : '1px solid #ddd')
                          }}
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
                        <div style={{ fontSize: '13.2px', color: '#525252', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold', paddingTop: '7px' }}>
                          Based on today's total value:
                        </div>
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
                            style={{
                              padding: '8px 12px 8px 25px',
                              fontSize: '14px',
                              border: (noJewelryGlobal === false && showInputs && feeOption === 'no-subtract' && (!taxes || taxes === 0)) && !allFieldsComplete ? '1px solid crimson' : (taxes > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                              borderRadius: '4px',
                              width: '100%',
                              height: '35px',
                              boxSizing: 'border-box'
                            }}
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
