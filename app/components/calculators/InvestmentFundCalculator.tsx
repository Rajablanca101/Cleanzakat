'use client';

import { useState, useEffect } from 'react';

interface InvestmentFundCalculatorProps {
  onTotalChange: (total: number) => void;
}

type FundOption = 'voluntary' | 'paperwork' | 'thirdparty' | null;

export default function InvestmentFundCalculator({ onTotalChange }: InvestmentFundCalculatorProps) {
  const [fundValue, setFundValue] = useState<number>(0);
  const [fees, setFees] = useState<number>(0);
  const [option, setOption] = useState<FundOption>(null);

  useEffect(() => {
    if (option === 'thirdparty') {
      onTotalChange(0);
    } else {
      const total = fundValue - fees;
      onTotalChange(total);
    }
  }, [fundValue, fees, option, onTotalChange]);

  const showInputs = option !== 'thirdparty';
  const total = fundValue - fees;

  return (
    <div className="labeled-box" style={{ margin: 0 }}>
      <div className="calculator-box" style={{ height: '100%', minHeight: '280px' }}>
        <span style={{ position: 'absolute', top: '10px', left: '15px', fontSize: '20px', fontWeight: 'bold', color: '#764ba2', background: 'white', padding: '0 5px' }}>
          E
        </span>
        <div className="label" style={{ fontSize: '12px', marginBottom: '6px' }}>Investment Funds</div>
        <div style={{ fontSize: '9px', color: '#888', marginBottom: '10px', textAlign: 'center' }}>
          Traditional IRA - Roth IRA - 401(k) - 403(b) - 457
        </div>

        <div style={{ margin: '10px 0 15px 0' }}>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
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
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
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
          <label style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '8px', cursor: 'pointer', textAlign: 'left' }}>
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

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {showInputs && (
            <>
              <div style={{ margin: '10px 0' }}>
                <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                  Investment Fund Value
                </div>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px' }}>$</span>
                  <input
                    type="number"
                    value={fundValue || ''}
                    onChange={(e) => setFundValue(parseFloat(e.target.value) || 0)}
                    placeholder="Enter fund value"
                    step="any"
                    min="0"
                  />
                </div>
              </div>

              <div style={{ margin: '10px 0' }}>
                <div className="label" style={{ fontSize: '11px', marginBottom: '8px', textAlign: 'left', color: '#666' }}>
                  Fees, Tax, and Penalties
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
