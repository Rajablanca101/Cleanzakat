'use client';

import { useState, useEffect } from 'react';
import DatePicker from '../DatePicker';

interface RealEstateCalculatorProps {
  onTotalChange: (total: number) => void;
  onValidationChange?: (isValid: boolean) => void;
}

type RealEstateOption = 'family' | 'dependant' | 'hardship' | null;

interface PropertyEntry {
  id: number;
  value: number;
  date: string;
  fees: number;
  annualRent: number;
  annualRentDate: string;
  rentFees: number;
  generatesRent: boolean;
  option: RealEstateOption;
}

export default function RealEstateCalculator({ onTotalChange, onValidationChange }: RealEstateCalculatorProps) {
  const [propertyEntries, setPropertyEntries] = useState<PropertyEntry[]>([
    { id: 1, value: 0, date: '', fees: 0, annualRent: 0, annualRentDate: '', rentFees: 0, generatesRent: false, option: null }
  ]);
  const [nextPropertyId, setNextPropertyId] = useState(2);
  const [noRealEstateGlobal, setNoRealEstateGlobal] = useState(true);
  const [propertyError, setPropertyError] = useState('');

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

    // Check if all properties have options selected
    const hasUnselectedOptions = propertyEntries.some(entry => !entry.option);
    if (hasUnselectedOptions) {
      allFieldsComplete = false;
    } else {
      // Check each hardship property entry for completeness
      const hardshipEntries = propertyEntries.filter(entry => entry.option === 'hardship');
      allFieldsComplete = hardshipEntries.every(entry => {
        // Property Value must be populated with a value > 0
        if (!entry.value || entry.value === 0) return false;

        // Date must be populated
        if (!entry.date || entry.date.trim() === '') return false;

        // Penalties, Fees and Taxes must be filled with value > 0
        if (!entry.fees || entry.fees === 0) return false;

        // If generates rent is selected, Annual Rent and Rent Fees must be filled
        if (entry.generatesRent) {
          if (!entry.annualRent || entry.annualRent === 0) return false;
          if (!entry.annualRentDate || entry.annualRentDate.trim() === '') return false;
          if (!entry.rentFees || entry.rentFees === 0) return false;
        }

        return true;
      });
    }

    // Calculate total only from hardship properties
    const hardshipEntries = propertyEntries.filter(entry => entry.option === 'hardship');
    const total = hardshipEntries.reduce((sum, entry) => {
      const netPropertyValue = entry.value - entry.fees;
      const netRentValue = entry.generatesRent ? (entry.annualRent - entry.rentFees) : 0;
      return sum + netPropertyValue + netRentValue;
    }, 0);
    
    onTotalChange(total);
    if (onValidationChange) {
      onValidationChange(allFieldsComplete);
    }
  }, [propertyEntries, noRealEstateGlobal, onTotalChange, onValidationChange]);

  const addPropertyEntry = () => {
    // Check if all existing hardship property entries have dates filled
    const hardshipEntries = propertyEntries.filter(entry => entry.option === 'hardship');
    const hasEmptyDates = hardshipEntries.some(entry => !entry.date || entry.date.trim() === '');
    if (hasEmptyDates) {
      setPropertyError('Use the first input first');
      setTimeout(() => setPropertyError(''), 3000);
      return;
    }
    setPropertyEntries([...propertyEntries, { 
      id: nextPropertyId, 
      value: 0, 
      date: '', 
      fees: 0, 
      annualRent: 0, 
      annualRentDate: '', 
      rentFees: 0, 
      generatesRent: false,
      option: null
    }]);
    setNextPropertyId(nextPropertyId + 1);
  };

  const removePropertyEntry = (id: number) => {
    if (propertyEntries.length > 1) {
      setPropertyEntries(propertyEntries.filter(entry => entry.id !== id));
    }
  };

  const updatePropertyEntry = (id: number, field: keyof PropertyEntry, value: any) => {
    setPropertyEntries(propertyEntries.map(entry =>
      entry.id === id ? { ...entry, [field]: value } : entry
    ));
  };

  const updatePropertyOption = (id: number, newOption: RealEstateOption) => {
    setPropertyEntries(propertyEntries.map(entry =>
      entry.id === id ? { ...entry, option: newOption, value: 0, date: '', fees: 0, annualRent: 0, annualRentDate: '', rentFees: 0, generatesRent: false } : entry
    ));
  };


  // Check if all required fields are filled for display
  let allFieldsComplete = true;

  if (!noRealEstateGlobal) {
    // Check if all properties have options selected
    const hasUnselectedOptions = propertyEntries.some(entry => !entry.option);
    if (hasUnselectedOptions) {
      allFieldsComplete = false;
    } else {
      // Check each hardship property entry for completeness
      const hardshipEntries = propertyEntries.filter(entry => entry.option === 'hardship');
      allFieldsComplete = hardshipEntries.every(entry => {
        // Property Value must be populated with a value > 0
        if (!entry.value || entry.value === 0) return false;

        // Date must be populated
        if (!entry.date || entry.date.trim() === '') return false;

        // Penalties, Fees and Taxes must be filled with value > 0
        if (!entry.fees || entry.fees === 0) return false;

        // If generates rent is selected, Annual Rent and Rent Fees must be filled
        if (entry.generatesRent) {
          if (!entry.annualRent || entry.annualRent === 0) return false;
          if (!entry.annualRentDate || entry.annualRentDate.trim() === '') return false;
          if (!entry.rentFees || entry.rentFees === 0) return false;
        }

        return true;
      });
    }
  }

  let total = 0;
  if (allFieldsComplete && !noRealEstateGlobal) {
    // Calculate total only from hardship properties
    const hardshipEntries = propertyEntries.filter(entry => entry.option === 'hardship');
    total = hardshipEntries.reduce((sum, entry) => {
      const netPropertyValue = entry.value - entry.fees;
      const netRentValue = entry.generatesRent ? (entry.annualRent - entry.rentFees) : 0;
      return sum + netPropertyValue + netRentValue;
    }, 0);
  }

  return (
    <div className="labeled-box">
      <div className="calculator-box" style={{ borderRadius: '12px' }}>
        <div style={{ position: 'absolute', top: '10px', left: '5%', fontSize: '15.6px', fontWeight: 'bold', color: '#1773cc', textTransform: 'uppercase', marginBottom: '10%' }}>
          Real Estate
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', paddingTop: '5%' }}>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
            <input
              type="radio"
              name="realEstateGlobalOption"
              checked={noRealEstateGlobal}
              onChange={() => {
                setNoRealEstateGlobal(true);
                // Reset all fields when "no property" is selected
                setPropertyEntries([{ id: 1, value: 0, date: '', fees: 0, annualRent: 0, annualRentDate: '', rentFees: 0, generatesRent: false, option: null }]);
                setNextPropertyId(2);
              }}
              style={{ marginRight: '4px' }}
            />
            <span>I don't own a property</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
            <input
              type="radio"
              name="realEstateGlobalOption"
              checked={!noRealEstateGlobal}
              onChange={() => setNoRealEstateGlobal(false)}
              style={{ marginRight: '4px' }}
            />
            <span>I own a property</span>
          </label>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
          {noRealEstateGlobal && (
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '16px', color: '#28a745' }}>✓</span>
                  <span style={{ fontSize: '14px', color: '#999999', textTransform: 'uppercase' }}>
                    YOU DON'T OWE ZAKAT ON THIS
                  </span>
                </div>
              </div>
            </div>
          )}

          {!noRealEstateGlobal && (
            <>
              {propertyEntries.map((entry, index) => (
                <div key={entry.id}>
                  <div style={{ border: '1px solid #666', borderRadius: '8px', padding: '15px', margin: '10px 0', position: 'relative' }}>
                    <div style={{
                      position: 'absolute',
                      top: '-10px',
                      left: '15px',
                      backgroundColor: '#f5f4f9',
                      padding: '0 8px',
                      fontSize: '12px',
                      color: '#666',
                      fontWeight: 'bold'
                    }}>
                      Property {index + 1}
                    </div>
                    {propertyEntries.length > 1 && (
                      <button
                        onClick={() => removePropertyEntry(entry.id)}
                        style={{
                          position: 'absolute',
                          top: '-12px',
                          left: '-12px',
                          padding: '0',
                          fontSize: '16px',
                          background: 'white',
                          color: '#ff0000',
                          border: '1px solid #666',
                          borderRadius: '50%',
                          cursor: 'pointer',
                          fontWeight: 'normal',
                          lineHeight: '1',
                          flexShrink: 0,
                          width: '24px',
                          height: '24px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          zIndex: 1
                        }}
                        title="Remove property entry"
                      >
                        ×
                      </button>
                    )}
                    <div>
                      <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                          <input
                            type="radio"
                            name={`investmentOption-${entry.id}`}
                            value="family"
                            checked={entry.option === 'family'}
                            onChange={() => updatePropertyOption(entry.id, 'family')}
                            style={{ marginRight: '8px', flexShrink: 0 }}
                          />
                          <span>I live in it</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                          <input
                            type="radio"
                            name={`investmentOption-${entry.id}`}
                            value="dependant"
                            checked={entry.option === 'dependant'}
                            onChange={() => updatePropertyOption(entry.id, 'dependant')}
                            style={{ marginRight: '8px', flexShrink: 0 }}
                          />
                          <span>My dependents (father, mother, or kids) live in it for free</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
                          <input
                            type="radio"
                            name={`investmentOption-${entry.id}`}
                            value="hardship"
                            checked={entry.option === 'hardship'}
                            onChange={() => updatePropertyOption(entry.id, 'hardship')}
                            style={{ marginRight: '8px', flexShrink: 0 }}
                          />
                          <span>I own it as an investment for future hardship or savings</span>
                        </label>
                      </div>

                      {(entry.option === 'family' || entry.option === 'dependant') && (
                        <div style={{ 
                          padding: '10px', 
                          backgroundColor: '#f5f5f5', 
                          borderRadius: '5px', 
                          textAlign: 'center', 
                          marginBottom: '5px' 
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                            <span style={{ fontSize: '16px', color: '#28a745' }}>✓</span>
                            <span style={{ fontSize: '14px', color: '#999999', textTransform: 'uppercase' }}>
                              YOU DON'T OWE ZAKAT ON THIS
                            </span>
                          </div>
                        </div>
                      )}

                      {entry.option === 'hardship' && (
                        <>
                          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                                <input
                                  type="number"
                                  value={entry.value || ''}
                                  onChange={(e) => updatePropertyEntry(entry.id, 'value', parseFloat(e.target.value) || 0)}
                                  placeholder="Property value"
                                  step="any"
                                  min="0"
                                />
                              </div>
                            </div>
                            <div style={{ flex: 1 }}>
                              <DatePicker
                                value={entry.date}
                                onChange={(date) => updatePropertyEntry(entry.id, 'date', date)}
                                placeholder="Select date"
                              />
                            </div>
                          </div>

                          <div style={{ marginBottom: '15px' }}>
                            <div style={{ position: 'relative' }}>
                              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                              <input
                                type="number"
                                value={entry.fees || ''}
                                onChange={(e) => updatePropertyEntry(entry.id, 'fees', parseFloat(e.target.value) || 0)}
                                placeholder="Penalties, Fees and Taxes"
                                step="any"
                                min="0"
                              />
                            </div>
                          </div>

                          <div style={{ paddingTop: '15px', paddingBottom: '2px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px' }}>
                              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                                <input
                                  type="radio"
                                  name={`rentOption-${entry.id}`}
                                  checked={!entry.generatesRent}
                                  onChange={() => {
                                    const updatedEntries = propertyEntries.map(prop =>
                                      prop.id === entry.id 
                                        ? { ...prop, generatesRent: false, annualRent: 0, annualRentDate: '', rentFees: 0 }
                                        : prop
                                    );
                                    setPropertyEntries(updatedEntries);
                                  }}
                                  style={{ marginRight: '4px' }}
                                />
                                <span>It doesn't generate rent</span>
                              </label>
                              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                                <input
                                  type="radio"
                                  name={`rentOption-${entry.id}`}
                                  checked={entry.generatesRent}
                                  onChange={() => {
                                    const updatedEntries = propertyEntries.map(prop =>
                                      prop.id === entry.id 
                                        ? { ...prop, generatesRent: true }
                                        : prop
                                    );
                                    setPropertyEntries(updatedEntries);
                                  }}
                                  style={{ marginRight: '4px' }}
                                />
                                <span>It generates rent</span>
                              </label>
                            </div>
                          </div>

                          {entry.generatesRent && (
                            <>
                              <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                                <div style={{ flex: 1 }}>
                                  <div style={{ position: 'relative' }}>
                                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                                    <input
                                      type="number"
                                      value={entry.annualRent || ''}
                                      onChange={(e) => updatePropertyEntry(entry.id, 'annualRent', parseFloat(e.target.value) || 0)}
                                      placeholder="Annual rent"
                                      step="any"
                                      min="0"
                                    />
                                  </div>
                                </div>
                                <div style={{ flex: 1 }}>
                                  <DatePicker
                                    value={entry.annualRentDate}
                                    onChange={(date) => updatePropertyEntry(entry.id, 'annualRentDate', date)}
                                    placeholder="Select date"
                                  />
                                </div>
                              </div>

                              <div>
                                <div style={{ position: 'relative' }}>
                                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                                  <input
                                    type="number"
                                    value={entry.rentFees || ''}
                                    onChange={(e) => updatePropertyEntry(entry.id, 'rentFees', parseFloat(e.target.value) || 0)}
                                    placeholder="Penalties, Fees and Taxes"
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
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '8px', marginBottom: '8px' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {index === propertyEntries.length - 1 && (entry.option === 'family' || entry.option === 'dependant' || entry.option === 'hardship') && (
                        <>
                          <span 
                            onClick={addPropertyEntry}
                            style={{ 
                              fontSize: '13.2px', 
                              color: '#1e90ff',
                              cursor: 'pointer',
                              userSelect: 'none'
                            }}
                          >
                            Add property
                          </span>
                          <button
                            onClick={addPropertyEntry}
                            style={{
                              padding: '4px 8px',
                              fontSize: '16px',
                              background: 'transparent',
                              color: '#1e90ff',
                              border: 'none',
                              borderRadius: '50%',
                              cursor: 'pointer',
                              fontWeight: 'normal',
                              lineHeight: '1',
                              width: '24px',
                              height: '24px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              marginTop: '4px'
                            }}
                            title="Add another property entry"
                          >
                            +
                          </button>
                          {propertyError && (
                            <div style={{
                              position: 'absolute',
                              top: '0',
                              right: '30px',
                              fontSize: '11px',
                              color: '#d32f2f',
                              whiteSpace: 'nowrap'
                            }}>
                              {propertyError}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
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
              <span style={{ fontSize: '16.8px', fontWeight: 'normal', color: '#525252' }}>Total: </span>
              <span style={{ color: total < 0 ? '#ff0000' : '#006400' }}>
                ${(allFieldsComplete && !noRealEstateGlobal) ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
