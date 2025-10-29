'use client';

import { useState, useEffect } from 'react';

interface JewelryCalculatorProps {
  onTotalChange: (total: number) => void;
}

type JewelryOption = 'spouse' | 'special' | 'savings' | null;

export default function JewelryCalculator({ onTotalChange }: JewelryCalculatorProps) {
  const [jewelryValue, setJewelryValue] = useState<number>(0);
  const [taxes, setTaxes] = useState<number>(0);
  const [option, setOption] = useState<JewelryOption>(null);

  useEffect(() => {
    if (option === 'spouse' || option === 'special') {
      onTotalChange(0);
    } else {
      const total = jewelryValue - taxes;
      onTotalChange(total);
    }
  }, [jewelryValue, taxes, option, onTotalChange]);

  const showInputs = option !== 'spouse' && option !== 'special';
  const total = jewelryValue - taxes;

  return (
    <div className="labeled-box" style={{ margin: 0 }}>
      <div className="calculator-box" style={{ height: '100%', minHeight: '280px' }}>
        <span style={{ position: 'absolute', top: '10px', left: '15px', fontSize: '20px', fontWeight: 'bold', color: '#764ba2', background: 'white', padding: '0 5px' }}>
          C
        </span>
        <div className="label" style={{ fontSize: '12px', marginBottom: '6px' }}>Jewelry Assets</div>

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
              <div style={{ margin: '10px 0' }}>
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

              <div style={{ margin: '10px 0' }}>
                <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                  Taxes
                </div>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                  <input
                    type="number"
                    value={taxes || ''}
                    onChange={(e) => setTaxes(parseFloat(e.target.value) || 0)}
                    placeholder="Enter taxes"
                    step="any"
                    min="0"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="result">
          <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Total Value: </span>
          <span style={{ color: total < 0 ? '#ff0000' : '#333' }}>
            ${showInputs ? total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
          </span>
        </div>
      </div>
    </div>
  );
}
