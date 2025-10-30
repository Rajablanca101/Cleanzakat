'use client';

import { useState, useEffect } from 'react';

interface RealEstateCalculatorProps {
  onTotalChange: (total: number) => void;
  onValidationChange?: (isValid: boolean) => void;
}

type RealEstateOption = 'family' | 'dependant' | 'hardship' | null;

export default function RealEstateCalculator({ onTotalChange, onValidationChange }: RealEstateCalculatorProps) {
  const [realEstateValue, setRealEstateValue] = useState<number>(0);
  const [realEstateDate, setRealEstateDate] = useState<string>('');
  const [fees, setFees] = useState<number>(0);
  const [annualRent, setAnnualRent] = useState<number>(0);
  const [annualRentDate, setAnnualRentDate] = useState<string>('');
  const [rentFees, setRentFees] = useState<number>(0);
  const [option, setOption] = useState<RealEstateOption>(null);
  const [noRealEstateGlobal, setNoRealEstateGlobal] = useState(true);
  const [generatesRent, setGeneratesRent] = useState(false);

  useEffect(() => {
    // If "do not own real estate" is selected, return 0
    if (noRealEstateGlobal) {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(true);
      }
      return;
    }

    // Check if all required fields are filled
    let allFieldsComplete = true;

    // First check if an option has been selected
    if (!option) {
      allFieldsComplete = false;
    } else if (option === 'hardship') {
      // Real Estate Value must be populated with a value > 0
      if (!realEstateValue || realEstateValue === 0) {
        allFieldsComplete = false;
      }

      // Date must be populated
      if (!realEstateDate || realEstateDate.trim() === '') {
        allFieldsComplete = false;
      }

      // Penalties, Fees and Taxes must be filled with value > 0
      if (!fees || fees === 0) {
        allFieldsComplete = false;
      }

      // If generates rent is selected, Annual Rent and Rent Fees must be filled
      if (generatesRent) {
        if (!annualRent || annualRent === 0) {
          allFieldsComplete = false;
        }
        if (!annualRentDate || annualRentDate.trim() === '') {
          allFieldsComplete = false;
        }
        if (!rentFees || rentFees === 0) {
          allFieldsComplete = false;
        }
      }
    }

    if (option === 'family' || option === 'dependant') {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(true);
      }
    } else if (option === 'hardship') {
      const netPropertyValue = realEstateValue - fees;
      // Only include rent values if "generates rent" is selected
      const netRentValue = generatesRent ? (annualRent - rentFees) : 0;
      const total = netPropertyValue + netRentValue;
      onTotalChange(total);
      if (onValidationChange) {
        onValidationChange(allFieldsComplete);
      }
    } else {
      // No option selected yet
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(false);
      }
    }
  }, [realEstateValue, realEstateDate, fees, annualRent, annualRentDate, rentFees, option, noRealEstateGlobal, generatesRent, onTotalChange, onValidationChange]);

  const showInputs = option === 'hardship';
  const netPropertyValue = realEstateValue - fees;
  const netRentValue = generatesRent ? (annualRent - rentFees) : 0;
  const total = netPropertyValue + netRentValue;

  // Check if all required fields are filled
  let allFieldsComplete = true;

  if (!noRealEstateGlobal) {
    // First check if an option has been selected
    if (!option) {
      allFieldsComplete = false;
    } else if (option === 'hardship') {
      // Real Estate Value must be populated with a value > 0
      if (!realEstateValue || realEstateValue === 0) {
        allFieldsComplete = false;
      }

      // Date must be populated
      if (!realEstateDate || realEstateDate.trim() === '') {
        allFieldsComplete = false;
      }

      // Penalties, Fees and Taxes must be filled with value > 0
      if (!fees || fees === 0) {
        allFieldsComplete = false;
      }

      // If generates rent is selected, Annual Rent and Rent Fees must be filled
      if (generatesRent) {
        if (!annualRent || annualRent === 0) {
          allFieldsComplete = false;
        }
        if (!annualRentDate || annualRentDate.trim() === '') {
          allFieldsComplete = false;
        }
        if (!rentFees || rentFees === 0) {
          allFieldsComplete = false;
        }
      }
    }
  }

  return (
    <div className="labeled-box">
      <div className="calculator-box">
        <div style={{ position: 'absolute', top: '10px', left: '5%', fontSize: '15.6px', fontWeight: 'bold', color: '#1e90ff', textTransform: 'uppercase', marginBottom: '10%' }}>
          Real Estate
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', paddingTop: '5%' }}>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
            <input
              type="radio"
              name="realEstateGlobalOption"
              checked={noRealEstateGlobal}
              onChange={() => {
                setNoRealEstateGlobal(true);
                // Reset all fields when "no real estate" is selected
                setRealEstateValue(0);
                setRealEstateDate('');
                setFees(0);
                setAnnualRent(0);
                setAnnualRentDate('');
                setRentFees(0);
                setOption(null);
              }}
              style={{ marginRight: '4px' }}
            />
            <span>I do not own real estate</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
            <input
              type="radio"
              name="realEstateGlobalOption"
              checked={!noRealEstateGlobal}
              onChange={() => setNoRealEstateGlobal(false)}
              style={{ marginRight: '4px' }}
            />
            <span>I own real estate</span>
          </label>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
          {!noRealEstateGlobal && (
            <div style={{ margin: '10px 0 15px 0' }}>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                <input
                  type="radio"
                  name="investmentOption"
                  value="family"
                  checked={option === 'family'}
                  onChange={() => setOption('family')}
                  style={{ marginRight: '8px', flexShrink: 0 }}
                />
                <span>To live with family</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                <input
                  type="radio"
                  name="investmentOption"
                  value="dependant"
                  checked={option === 'dependant'}
                  onChange={() => setOption('dependant')}
                  style={{ marginRight: '8px', flexShrink: 0 }}
                />
                <span>Dependant (father, mother, kids)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                <input
                  type="radio"
                  name="investmentOption"
                  value="hardship"
                  checked={option === 'hardship'}
                  onChange={() => setOption('hardship')}
                  style={{ marginRight: '8px', flexShrink: 0 }}
                />
                <span>For hardship saving</span>
              </label>
            </div>
          )}

          {showInputs && !noRealEstateGlobal && (
            <>
              <div style={{ margin: '10px 0', display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                    Real Estate Value
                  </div>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                    <input
                      type="number"
                      value={realEstateValue || ''}
                      onChange={(e) => setRealEstateValue(parseFloat(e.target.value) || 0)}
                      placeholder="Enter real estate value"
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
                    value={realEstateDate}
                    onChange={(e) => setRealEstateDate(e.target.value)}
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

              <div style={{ margin: '10px 0' }}>
                <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                  Penalties, Fees and Taxes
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

              <div style={{ margin: '10px 0', paddingTop: '10px', borderTop: '1px solid #e0e0e0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="rentOption"
                      checked={generatesRent}
                      onChange={() => {
                        setGeneratesRent(true);
                      }}
                      style={{ marginRight: '4px' }}
                    />
                    <span>This generates rent</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="rentOption"
                      checked={!generatesRent}
                      onChange={() => {
                        setGeneratesRent(false);
                        // Clear rent fields when "does not generate rent" is selected
                        setAnnualRent(0);
                        setAnnualRentDate('');
                        setRentFees(0);
                      }}
                      style={{ marginRight: '4px' }}
                    />
                    <span>Does not generate rent</span>
                  </label>
                </div>
              </div>

              {generatesRent && (
                <>
                  <div style={{ margin: '10px 0', display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}>
                      <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                        Annual Rent Value
                      </div>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                        <input
                          type="number"
                          value={annualRent || ''}
                          onChange={(e) => setAnnualRent(parseFloat(e.target.value) || 0)}
                          placeholder="Enter annual rent"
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
                        value={annualRentDate}
                        onChange={(e) => setAnnualRentDate(e.target.value)}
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

                  <div style={{ margin: '10px 0' }}>
                    <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                      Penalties, Fees and Taxes
                    </div>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                      <input
                        type="number"
                        value={rentFees || ''}
                        onChange={(e) => setRentFees(parseFloat(e.target.value) || 0)}
                        placeholder="Enter fees and taxes"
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
          {!allFieldsComplete && !noRealEstateGlobal ? (
            <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
              Please fill out all the fields
            </span>
          ) : (
            <>
              <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Total: </span>
              <span style={{ color: total < 0 ? '#ff0000' : '#1e90ff' }}>
                ${(allFieldsComplete && !noRealEstateGlobal) ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
