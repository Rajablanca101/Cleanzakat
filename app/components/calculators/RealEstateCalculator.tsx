'use client';

import { useState, useEffect } from 'react';

interface RealEstateCalculatorProps {
  onTotalChange: (total: number) => void;
}

type RealEstateOption = 'family' | 'dependant' | 'hardship' | null;

export default function RealEstateCalculator({ onTotalChange }: RealEstateCalculatorProps) {
  const [realEstateValue, setRealEstateValue] = useState<number>(0);
  const [fees, setFees] = useState<number>(0);
  const [annualRent, setAnnualRent] = useState<number>(0);
  const [rentFees, setRentFees] = useState<number>(0);
  const [option, setOption] = useState<RealEstateOption>(null);

  useEffect(() => {
    if (option === 'family' || option === 'dependant') {
      onTotalChange(0);
    } else {
      const netPropertyValue = realEstateValue - fees;
      const netRentValue = annualRent - rentFees;
      const total = netPropertyValue + netRentValue;
      onTotalChange(total);
    }
  }, [realEstateValue, fees, annualRent, rentFees, option, onTotalChange]);

  const showInputs = option !== 'family' && option !== 'dependant';
  const netPropertyValue = realEstateValue - fees;
  const netRentValue = annualRent - rentFees;
  const total = netPropertyValue + netRentValue;

  return (
    <div className="labeled-box" style={{ margin: 0 }}>
      <div className="calculator-box" style={{ height: '100%', minHeight: '280px' }}>
        <span style={{ position: 'absolute', top: '10px', left: '15px', fontSize: '20px', fontWeight: 'bold', color: '#764ba2', background: 'white', padding: '0 5px' }}>
          D
        </span>
        <div className="label" style={{ fontSize: '12px', marginBottom: '6px' }}>Real Estate</div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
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

          {showInputs && (
            <>
              <div style={{ margin: '10px 0' }}>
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
        </div>

        <div className="result">
          <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Total: </span>
          <span style={{ color: total < 0 ? '#ff0000' : '#333' }}>
            ${showInputs ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
          </span>
        </div>
      </div>
    </div>
  );
}
