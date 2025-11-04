'use client';

import { useState, useEffect } from 'react';
import DatePicker from '../DatePicker';

interface RealEstateCalculatorProps {
  onTotalChange: (total: number) => void;
  onValidationChange?: (isValid: boolean) => void;
  onRealEstateDataChange?: (entries: PropertyEntry[]) => void;
}

type RealEstateOption = 'family' | 'dependant' | 'hardship' | null;

export interface PropertyEntry {
  id: number;
  value: number;
  estimatedTax: number;
  equity: number;
  date: string;
  fees: number;
  monthlyRent: number;
  monthlyRentDate: string;
  rentFees: number;
  generatesRent: boolean;
  option: RealEstateOption;
  duration: 'less' | 'more';
}

export default function RealEstateCalculator({ onTotalChange, onValidationChange, onRealEstateDataChange }: RealEstateCalculatorProps) {
  // Helper function to get default date (367 days before today)
  const getDefaultDate = () => {
    const today = new Date();
    const dateBeforeYear = new Date(today);
    dateBeforeYear.setDate(today.getDate() - 367);
    return dateBeforeYear.toISOString().split('T')[0];
  };

  const [propertyEntries, setPropertyEntries] = useState<PropertyEntry[]>([
    { id: 1, value: 0, estimatedTax: 0, equity: 0, date: getDefaultDate(), fees: 0, monthlyRent: 0, monthlyRentDate: '', rentFees: 0, generatesRent: false, option: null, duration: 'more' }
  ]);
  const [nextPropertyId, setNextPropertyId] = useState(2);
  const [noRealEstateGlobal, setNoRealEstateGlobal] = useState<boolean | null>(true);
  const [propertyError, setPropertyError] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  // Check if screen is mobile size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  useEffect(() => {
    // If no option is selected or "do not own real estate" is selected, return 0
    if (noRealEstateGlobal === null || noRealEstateGlobal === true) {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(noRealEstateGlobal !== null);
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

        // Estimated Tax must be populated with a value > 0
        if (!entry.estimatedTax || entry.estimatedTax === 0) return false;

        // Property Equity must be populated with a value > 0
        if (!entry.equity || entry.equity === 0) return false;

        // Date must be populated
        if (!entry.date || entry.date.trim() === '') return false;

        // Penalties, Fees and Taxes must be filled with value > 0
        if (!entry.fees || entry.fees === 0) return false;

        // If generates rent is selected, Monthly Rent must be filled
        if (entry.generatesRent) {
          if (!entry.monthlyRent || entry.monthlyRent === 0) return false;
        }

        return true;
      });
    }

    // Calculate total only from hardship properties
    const hardshipEntries = propertyEntries.filter(entry => entry.option === 'hardship');
    const total = hardshipEntries.reduce((sum, entry) => {
      // New formula: Equity - Estimated Tax - Annual Insurance + Total Annual Rent (if active)
      const equityValue = entry.equity || 0;
      const estimatedTax = entry.estimatedTax || 0;
      const annualInsurance = entry.fees || 0;
      const annualRent = entry.generatesRent ? (entry.monthlyRent || 0) : 0;
      
      return sum + (equityValue - estimatedTax - annualInsurance + annualRent);
    }, 0);
    
    onTotalChange(total);
    if (onValidationChange) {
      onValidationChange(allFieldsComplete);
    }
    
    // Pass real estate data to parent for 365-day eligibility check
    if (onRealEstateDataChange) {
      onRealEstateDataChange(propertyEntries);
    }
  }, [propertyEntries, noRealEstateGlobal, onTotalChange, onValidationChange, onRealEstateDataChange]);

  const addPropertyEntry = () => {
    // Check if all existing hardship property entries have dates filled
    const hardshipEntries = propertyEntries.filter(entry => entry.option === 'hardship');
    const hasEmptyDates = hardshipEntries.some(entry => !entry.date || entry.date.trim() === '');
    if (hasEmptyDates) {
      setPropertyError('Fill out the fields!');
      setTimeout(() => setPropertyError(''), 3000);
      return;
    }
    setPropertyEntries([...propertyEntries, { 
      id: nextPropertyId, 
      value: 0, 
      estimatedTax: 0,
      equity: 0, 
      date: getDefaultDate(), 
      fees: 0, 
      monthlyRent: 0, 
      monthlyRentDate: '', 
      rentFees: 0, 
      generatesRent: false,
      option: null,
      duration: 'more'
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
      entry.id === id ? { ...entry, option: newOption, value: 0, estimatedTax: 0, date: getDefaultDate(), fees: 0, monthlyRent: 0, monthlyRentDate: '', rentFees: 0, generatesRent: false, duration: 'more' } : entry
    ));
  };

  const updatePropertyDuration = (id: number, duration: 'less' | 'more') => {
    setPropertyEntries(propertyEntries.map(entry => {
      if (entry.id === id) {
        const updatedEntry = { ...entry, duration };
        // Auto-populate date with 367 days before today when 'more' is selected
        if (duration === 'more') {
          updatedEntry.date = getDefaultDate();
          // Also update rental date if property generates rent
          if (updatedEntry.generatesRent) {
            updatedEntry.monthlyRentDate = getDefaultDate();
          }
        } else {
          // Clear date when 'less' is selected
          updatedEntry.date = '';
          // Also clear rental date if property generates rent
          if (updatedEntry.generatesRent) {
            updatedEntry.monthlyRentDate = '';
          }
        }
        return updatedEntry;
      }
      return entry;
    }));
  };


  // Individual field validation for property entries
  const getIsDateMissing = (entry: PropertyEntry) => noRealEstateGlobal === false && entry.option === 'hardship' && (!entry.date || entry.date.trim() === '');
  const getIsValueMissing = (entry: PropertyEntry) => noRealEstateGlobal === false && entry.option === 'hardship' && (!entry.value || entry.value === 0);
  const getIsEstimatedTaxMissing = (entry: PropertyEntry) => noRealEstateGlobal === false && entry.option === 'hardship' && (!entry.estimatedTax || entry.estimatedTax === 0);
  const getIsEquityMissing = (entry: PropertyEntry) => noRealEstateGlobal === false && entry.option === 'hardship' && (!entry.equity || entry.equity === 0);
  const getIsFeesMissing = (entry: PropertyEntry) => noRealEstateGlobal === false && entry.option === 'hardship' && (!entry.fees || entry.fees === 0);
  const getIsRentMissing = (entry: PropertyEntry) => noRealEstateGlobal === false && entry.option === 'hardship' && entry.generatesRent && (!entry.monthlyRent || entry.monthlyRent === 0);

  // Check if all required fields are filled for display
  let allFieldsComplete = true;

  if (noRealEstateGlobal === false) {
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

        // Estimated Tax must be populated with a value > 0
        if (!entry.estimatedTax || entry.estimatedTax === 0) return false;

        // Property Equity must be populated with a value > 0
        if (!entry.equity || entry.equity === 0) return false;

        // Date must be populated
        if (!entry.date || entry.date.trim() === '') return false;

        // Penalties, Fees and Taxes must be filled with value > 0
        if (!entry.fees || entry.fees === 0) return false;

        // If generates rent is selected, Monthly Rent must be filled
        if (entry.generatesRent) {
          if (!entry.monthlyRent || entry.monthlyRent === 0) return false;
        }

        return true;
      });
    }
  }

  let total = 0;
  if (allFieldsComplete && noRealEstateGlobal === false) {
    // Calculate total only from hardship properties
    const hardshipEntries = propertyEntries.filter(entry => entry.option === 'hardship');
    total = hardshipEntries.reduce((sum, entry) => {
      // New formula: Equity - Estimated Tax - Annual Insurance + Total Annual Rent (if active)
      const equityValue = entry.equity || 0;
      const estimatedTax = entry.estimatedTax || 0;
      const annualInsurance = entry.fees || 0;
      const annualRent = entry.generatesRent ? (entry.monthlyRent || 0) : 0;
      
      return sum + (equityValue - estimatedTax - annualInsurance + annualRent);
    }, 0);
  }

  return (
    <div className="labeled-box">
      <div className="calculator-box" style={{ borderRadius: '9.6px' }}>
        <div style={{ position: 'absolute', top: '0', left: '0', right: '0', fontSize: '15.6px', fontWeight: 'bold', color: '#003366', backgroundColor: '#97c1ff', padding: '15px 12px 15px 12px', borderRadius: '9.6px 9.6px 0 0', textTransform: 'uppercase', textAlign: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <svg width="27" height="27" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z" fill="#003366"/>
            </svg>
            Real Estate
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px', paddingTop: '38px' }}>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
            <input
              type="radio"
              name="realEstateGlobalOption"
              checked={noRealEstateGlobal === true}
              onChange={() => {
                setNoRealEstateGlobal(true);
                // Reset all fields when "no property" is selected
                setPropertyEntries([{ id: 1, value: 0, estimatedTax: 0, equity: 0, date: getDefaultDate(), fees: 0, monthlyRent: 0, monthlyRentDate: '', rentFees: 0, generatesRent: false, option: null, duration: 'more' }]);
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
              checked={noRealEstateGlobal === false}
              onChange={() => setNoRealEstateGlobal(false)}
              style={{ marginRight: '4px' }}
            />
            <span>I own a property</span>
          </label>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
          {noRealEstateGlobal === true && (
            <div></div>
          )}

          {noRealEstateGlobal === false && (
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
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
                          <input
                            type="radio"
                            name={`investmentOption-${entry.id}`}
                            value="hardship"
                            checked={entry.option === 'hardship'}
                            onChange={() => updatePropertyOption(entry.id, 'hardship')}
                            style={{ marginRight: '8px', flexShrink: 0 }}
                          />
                          <span>Owned as investment for future needs</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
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
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
                          <input
                            type="radio"
                            name={`investmentOption-${entry.id}`}
                            value="dependant"
                            checked={entry.option === 'dependant'}
                            onChange={() => updatePropertyOption(entry.id, 'dependant')}
                            style={{ marginRight: '8px', flexShrink: 0 }}
                          />
                          <span>My dependents live in it for free</span>
                        </label>
                      </div>


                      {entry.option === 'hardship' && (
                        <>
                          <div style={{ marginBottom: '15px' }}>
                            <div style={{ fontSize: '13.2px', color: '#525252', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold', paddingTop: '7px' }}>
                              I started my real estate investment:
                            </div>
                            <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                              <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                                <input
                                  type="radio"
                                  name={`realEstateDuration${entry.id}`}
                                  checked={entry.duration === 'more'}
                                  onChange={() => updatePropertyDuration(entry.id, 'more')}
                                  style={{ marginRight: '4px' }}
                                />
                                <span>A year from today</span>
                              </label>
                              <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                                <input
                                  type="radio"
                                  name={`realEstateDuration${entry.id}`}
                                  checked={entry.duration === 'less'}
                                  onChange={() => updatePropertyDuration(entry.id, 'less')}
                                  style={{ marginRight: '4px' }}
                                />
                                <span>Different date</span>
                              </label>
                            </div>
                            <DatePicker
                              value={entry.date}
                              onChange={(date) => updatePropertyEntry(entry.id, 'date', date)}
                              placeholder="Date Since owned"
                              style={{
                                border: (noRealEstateGlobal === false && entry.option === 'hardship' && (!entry.date || entry.date.trim() === '')) && !allFieldsComplete ? '1px solid crimson' : (entry.date && entry.date.trim() !== '' ? '1px solid #0066cc' : '1px solid #ddd')
                              }}
                            />
                          </div>

                          <div style={{ marginBottom: '15px' }}>
                            <div style={{ position: 'relative' }}>
                              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                              <input
                                type="number"
                                inputMode="decimal"
                                value={entry.value || ''}
                                onChange={(e) => updatePropertyEntry(entry.id, 'value', parseFloat(e.target.value) || 0)}
                                placeholder={isMobile ? "Today's value" : "Today's property value"}
                                step="any"
                                min="0"
                                style={{
                                  padding: '8px 12px 8px 25px',
                                  fontSize: '14px',
                                  border: (noRealEstateGlobal === false && entry.option === 'hardship' && (!entry.value || entry.value === 0)) && !allFieldsComplete ? '1px solid crimson' : (entry.value > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                                  borderRadius: '4px',
                                  width: '100%',
                                  height: '35px',
                                  boxSizing: 'border-box'
                                }}
                              />
                            </div>
                          </div>

                          <div style={{ marginBottom: '15px' }}>
                            <div style={{ position: 'relative' }}>
                              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                              <input
                                type="number"
                                inputMode="decimal"
                                value={entry.estimatedTax || ''}
                                onChange={(e) => updatePropertyEntry(entry.id, 'estimatedTax', parseFloat(e.target.value) || 0)}
                                placeholder={isMobile ? "Selling Tax as of today" : "Tax of the value above"}
                                step="any"
                                min="0"
                                style={{
                                  padding: '8px 12px 8px 25px',
                                  fontSize: '14px',
                                  border: (noRealEstateGlobal === false && entry.option === 'hardship' && (!entry.estimatedTax || entry.estimatedTax === 0)) && !allFieldsComplete ? '1px solid crimson' : (entry.estimatedTax > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                                  borderRadius: '4px',
                                  width: '100%',
                                  height: '35px',
                                  boxSizing: 'border-box'
                                }}
                              />
                            </div>
                          </div>

                          <div style={{ marginBottom: '15px' }}>
                            <div style={{ position: 'relative' }}>
                              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                              <input
                                type="number"
                                inputMode="decimal"
                                value={entry.equity || ''}
                                onChange={(e) => updatePropertyEntry(entry.id, 'equity', parseFloat(e.target.value) || 0)}
                                placeholder="Equity as of today"
                                step="any"
                                min="0"
                                style={{
                                  padding: '8px 12px 8px 25px',
                                  fontSize: '14px',
                                  border: (noRealEstateGlobal === false && entry.option === 'hardship' && (!entry.equity || entry.equity === 0)) && !allFieldsComplete ? '1px solid crimson' : (entry.equity > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                                  borderRadius: '4px',
                                  width: '100%',
                                  height: '35px',
                                  boxSizing: 'border-box'
                                }}
                              />
                            </div>
                          </div>

                          <div style={{ marginBottom: '15px' }}>
                            <div style={{ fontSize: '13.2px', color: '#525252', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold', paddingTop: '7px' }}>
                              Based on today's total value:
                            </div>
                            <div style={{ position: 'relative' }}>
                              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                              <input
                                type="number"
                                inputMode="decimal"
                                value={entry.fees || ''}
                                onChange={(e) => updatePropertyEntry(entry.id, 'fees', parseFloat(e.target.value) || 0)}
                                placeholder="Annual Insurance and maintenance"
                                step="any"
                                min="0"
                                style={{
                                  padding: '8px 12px 8px 25px',
                                  fontSize: '14px',
                                  border: (noRealEstateGlobal === false && entry.option === 'hardship' && (!entry.fees || entry.fees === 0)) && !allFieldsComplete ? '1px solid crimson' : (entry.fees > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
                                  borderRadius: '4px',
                                  width: '100%',
                                  height: '35px',
                                  boxSizing: 'border-box'
                                }}
                              />
                            </div>
                          </div>

                          <div style={{ paddingTop: '15px', paddingBottom: '2px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '8px' }}>
                              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                                <input
                                  type="radio"
                                  name={`rentOption-${entry.id}`}
                                  checked={!entry.generatesRent}
                                  onChange={() => {
                                    const updatedEntries = propertyEntries.map(prop =>
                                      prop.id === entry.id 
                                        ? { ...prop, generatesRent: false, monthlyRent: 0, monthlyRentDate: '' }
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
                                        ? { 
                                            ...prop, 
                                            generatesRent: true,
                                            // Set default rental date if "More than a year" is selected
                                            monthlyRentDate: prop.duration === 'more' ? getDefaultDate() : ''
                                          }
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
                              <div style={{ marginBottom: '15px' }}>
                                <div style={{ fontSize: '13.2px', color: '#525252', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold', paddingTop: '7px' }}>
                                  I started my rental property:
                                </div>
                                <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                                    <input
                                      type="radio"
                                      name={`rentDuration${entry.id}`}
                                      checked={entry.duration === 'more'}
                                      onChange={() => updatePropertyDuration(entry.id, 'more')}
                                      style={{ marginRight: '4px' }}
                                    />
                                    <span>A year from today</span>
                                  </label>
                                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                                    <input
                                      type="radio"
                                      name={`rentDuration${entry.id}`}
                                      checked={entry.duration === 'less'}
                                      onChange={() => updatePropertyDuration(entry.id, 'less')}
                                      style={{ marginRight: '4px' }}
                                    />
                                    <span>Different date</span>
                                  </label>
                                </div>
                                <div style={{ height: '35px', marginBottom: '8px' }}>
                                  <DatePicker
                                    value={entry.monthlyRentDate}
                                    onChange={(date) => updatePropertyEntry(entry.id, 'monthlyRentDate', date)}
                                    placeholder="Date started rental"
                                    style={{
                                      border: (entry.duration === 'less' && (!entry.monthlyRentDate || entry.monthlyRentDate.trim() === '')) ? '1px solid crimson' : (entry.monthlyRentDate && entry.monthlyRentDate.trim() !== '' ? '1px solid #0066cc' : '1px solid #ddd')
                                    }}
                                  />
                                </div>
                                <div style={{ position: 'relative' }}>
                                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                                  <input
                                    type="number"
                                    inputMode="decimal"
                                    value={entry.monthlyRent || ''}
                                    onChange={(e) => updatePropertyEntry(entry.id, 'monthlyRent', parseFloat(e.target.value) || 0)}
                                    placeholder={entry.duration === 'less' ? "Total generated rent" : "Total annual rent - last 12 months"}
                                    step="any"
                                    min="0"
                                    style={{
                                      padding: '8px 12px 8px 25px',
                                      fontSize: '14px',
                                      border: (noRealEstateGlobal === false && entry.option === 'hardship' && entry.generatesRent && (!entry.monthlyRent || entry.monthlyRent === 0)) && !allFieldsComplete ? '1px solid crimson' : (entry.monthlyRent > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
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
                        </>
                      )}
                    </div>
                  </div>
                  {propertyError && (
                    <div style={{
                      display: 'flex',
                      justifyContent: 'center',
                      marginTop: '10px',
                      marginBottom: '10px'
                    }}>
                      <div style={{
                        fontSize: '11px',
                        color: '#d32f2f',
                        whiteSpace: 'nowrap'
                      }}>
                        {propertyError}
                      </div>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '8px', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
          {noRealEstateGlobal === null ? (
            <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
              Please fill out the missing field(s)
            </span>
          ) : !allFieldsComplete && noRealEstateGlobal === false ? (
            <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
              Please fill out the missing field(s)
            </span>
          ) : (
            <>
              <span style={{ fontSize: '16.8px', fontWeight: 'normal', color: '#525252' }}>Total: </span>
              <span style={{ color: '#0066cc' }}>
                ${(allFieldsComplete && noRealEstateGlobal === false) ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
