'use client';

import { useState, useEffect } from 'react';
import DatePicker from '../DatePicker';

interface InvestmentFundCalculatorProps {
  onTotalChange: (total: number) => void;
  onValidationChange?: (isValid: boolean) => void;
  onFundDataChange?: (value: number, date: string, option: string) => void;
  onFeesChange?: (fees: number) => void;
}

type FundOption = 'voluntary' | 'paperwork' | 'thirdparty' | 'nowithdraw' | null;

export default function InvestmentFundCalculator({ onTotalChange, onValidationChange, onFundDataChange, onFeesChange }: InvestmentFundCalculatorProps) {
  const [fundValue, setFundValue] = useState<number>(0);
  const [fees, setFees] = useState<number>(0);
  // Initialize with 367 days before today since 'more' is selected by default
  const getDefaultDate = () => {
    const today = new Date();
    const dateBeforeYear = new Date(today);
    dateBeforeYear.setDate(today.getDate() - 367);
    return dateBeforeYear.toISOString().split('T')[0];
  };
  const [fundDate, setFundDate] = useState<string>(getDefaultDate());
  const [option, setOption] = useState<FundOption>(null);
  const [noFundGlobal, setNoFundGlobal] = useState<boolean | null>(true);
  const [fundDuration, setFundDuration] = useState<'less' | 'more' | null>('more');

  useEffect(() => {
    // If no option is selected or "do not have investment fund" is selected, return 0
    if (noFundGlobal === null || noFundGlobal === true) {
      onTotalChange(0);
      if (onValidationChange) {
        onValidationChange(true);
      }
      return;
    }

    // Check if all required fields are filled
    const showInputs = option === 'voluntary' || option === 'paperwork';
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

      // Date must be filled
      if (!fundDate || fundDate.trim() === '') {
        allFieldsComplete = false;
      }
    }

    if (option === 'thirdparty' || option === 'nowithdraw') {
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
    
    // Pass fund data to parent for 365-day eligibility check (using actual entered date)
    if (onFundDataChange) {
      onFundDataChange(fundValue, fundDate, option || '');
    }
    
    // Pass fund fees to parent
    if (onFeesChange) {
      onFeesChange(noFundGlobal ? 0 : fees);
    }
  }, [fundValue, fees, fundDate, option, noFundGlobal, onTotalChange, onValidationChange, onFundDataChange, onFeesChange]);

  const showInputs = option === 'voluntary' || option === 'paperwork';
  const total = fundValue - fees;

  // Individual field validation
  const isFundValueMissing = noFundGlobal === false && showInputs && (!fundValue || fundValue === 0);
  const isFundFeesMissing = noFundGlobal === false && showInputs && (!fees || fees === 0);
  const isFundDateMissing = noFundGlobal === false && showInputs && (!fundDate || fundDate.trim() === '');
  const isFundOptionMissing = noFundGlobal === false && !option;

  // Check if all required fields are filled
  let allFieldsComplete = true;

  if (noFundGlobal === false) {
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

      // Date must be filled
      if (!fundDate || fundDate.trim() === '') {
        allFieldsComplete = false;
      }
    }
  }

  return (
    <div className="labeled-box">
      <div className="calculator-box" style={{ borderRadius: '9.6px' }}>
        <div style={{ position: 'absolute', top: '0', left: '0', right: '0', fontSize: '15.6px', fontWeight: 'bold', color: '#003366', backgroundColor: '#97c1ff', padding: '15px 12px 15px 12px', borderRadius: '9.6px 9.6px 0 0', textTransform: 'uppercase', textAlign: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <svg width="27" height="27" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 6L18.29 8.29L13.41 13.17L9.41 9.17L2 16.59L3.41 18L9.41 12L13.41 16L19.71 9.71L22 12V6H16Z" fill="#003366"/>
            </svg>
            Investment Funds
          </span>
        </div>
        <div style={{ position: 'absolute', top: '65px', left: '50%', transform: 'translateX(-50%)', fontSize: '10.8px', color: '#0d47a1', fontWeight: 'bold', textAlign: 'center', whiteSpace: 'nowrap' }}>
          Traditional IRA - Roth IRA - 401(k) - 403(b) - 457
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingTop: '55px' }}>
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '8px', marginTop: '-5px' }}>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="fundGlobalOption"
                  checked={noFundGlobal === true}
                  onChange={() => {
                    setNoFundGlobal(true);
                    // Reset all fields when "no fund" is selected
                    setFundValue(0);
                    setFees(0);
                    setFundDate('');
                    setOption(null);
                  }}
                  style={{ marginRight: '4px' }}
                />
                <span>I don't have a fund</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="fundGlobalOption"
                  checked={noFundGlobal === false}
                  onChange={() => setNoFundGlobal(false)}
                  style={{ marginRight: '4px' }}
                />
                <span>I have a fund</span>
              </label>
            </div>

          </div>

          {noFundGlobal === true && (
            <div></div>
          )}

          <div>

            {noFundGlobal === false && (
              <>
                <div style={{ margin: '10px 0 15px 0', border: '1px solid #666', borderRadius: '8px', padding: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="fundOption"
                      value="voluntary"
                      checked={option === 'voluntary'}
                      onChange={() => setOption('voluntary')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>I can withdraw anytime</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="fundOption"
                      value="paperwork"
                      checked={option === 'paperwork'}
                      onChange={() => setOption('paperwork')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>Withdrawal requires forms and a wait</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="fundOption"
                      value="thirdparty"
                      checked={option === 'thirdparty'}
                      onChange={() => setOption('thirdparty')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>Withdrawal requires approval and may be denied</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', fontSize: '13.2px', color: '#525252', marginBottom: '16px', cursor: 'pointer', textAlign: 'left' }}>
                    <input
                      type="radio"
                      name="fundOption"
                      value="nowithdraw"
                      checked={option === 'nowithdraw'}
                      onChange={() => setOption('nowithdraw')}
                      style={{ marginRight: '8px', flexShrink: 0 }}
                    />
                    <span>I cannot withdraw</span>
                  </label>

                  {(option === 'thirdparty' || option === 'nowithdraw') && (
                    <div></div>
                  )}
                </div>

                {showInputs && (
                  <>
                    <div style={{ margin: '10px 0' }}>
                      <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px', textAlign: 'left' }}>
                        As if you were to cash it out today
                      </div>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#525252', fontSize: '14px' }}>$</span>
                        <input
                          type="number"
                          inputMode="decimal"
                          value={fundValue || ''}
                          onChange={(e) => setFundValue(parseFloat(e.target.value) || 0)}
                          placeholder="Accessible fund value"
                          step="any"
                          min="0"
                          style={{
                            padding: '8px 12px 8px 25px',
                            fontSize: '14px',
                            border: (noFundGlobal === false && showInputs && (!fundValue || fundValue === 0)) && !allFieldsComplete ? '1px solid crimson' : (fundValue > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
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
                        I started my investment fund:
                      </div>
                      <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="fundDuration"
                            checked={fundDuration === 'more'}
                            onChange={() => {
                              setFundDuration('more');
                              // Auto-populate date with 367 days before today
                              const today = new Date();
                              const dateBeforeYear = new Date(today);
                              dateBeforeYear.setDate(today.getDate() - 367);
                              const formattedDate = dateBeforeYear.toISOString().split('T')[0];
                              setFundDate(formattedDate);
                            }}
                            style={{ marginRight: '4px' }}
                          />
                          <span>A year from today</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: '#525252', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="fundDuration"
                            checked={fundDuration === 'less'}
                            onChange={() => {
                              setFundDuration('less');
                              // Clear the date field to show placeholder
                              setFundDate('');
                            }}
                            style={{ marginRight: '4px' }}
                          />
                          <span>Different date</span>
                        </label>
                      </div>
                      <div style={{ height: '35px' }}>
                        <DatePicker
                          value={fundDate}
                          onChange={(date) => setFundDate(date)}
                          placeholder="Select date"
                          style={{
                            border: (noFundGlobal === false && showInputs && (!fundDate || fundDate.trim() === '')) && !allFieldsComplete ? '1px solid crimson' : (fundDate && fundDate.trim() !== '' ? '1px solid #0066cc' : '1px solid #ddd')
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ margin: '0px 0 10px 0' }}>
                      <div style={{ fontSize: '13.2px', color: '#525252', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold', paddingTop: '7px' }}>
                        Based on today's total value:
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
                            border: (noFundGlobal === false && showInputs && (!fees || fees === 0)) && !allFieldsComplete ? '1px solid crimson' : (fees > 0 ? '1px solid #0066cc' : '1px solid #ddd'),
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

          <div className="result">
            {noFundGlobal === null ? (
              <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
                Please fill out the missing field(s)
              </span>
            ) : !allFieldsComplete && noFundGlobal === false ? (
              <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'maroon' }}>
                Please fill out the missing field(s)
              </span>
            ) : (
              <>
                <span style={{ fontSize: '16.8px', fontWeight: 'normal', color: '#525252' }}>Total: </span>
                <span style={{ color: '#0066cc' }}>
                  ${(allFieldsComplete && noFundGlobal === false) ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
