'use client';

import { GOLD_PRICE_85_GRAMS, ZAKAT_RATE } from '@/types';

interface ZakatStatusBoxProps {
  grandTotal: number;
  allAssetsTotal: number;
}

export default function ZakatStatusBox({ grandTotal, allAssetsTotal }: ZakatStatusBoxProps) {
  const isZakatable = grandTotal >= GOLD_PRICE_85_GRAMS;
  const zakatAmount = isZakatable ? grandTotal * ZAKAT_RATE : 0;
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="zakat-status-container" style={{ width: '40%' }}>
      <div className={`zakat-box ${isZakatable ? 'zakat-yes' : 'zakat-no'}`} style={{ border: 'none' }}>
        <div style={{
          fontSize: '14px',
          color: '#666',
          marginTop: '-6px',
          marginBottom: '20px',
          paddingBottom: '30px',
          textAlign: 'center'
        }}>
          Your grand total for the last 365 consecutive days:<br />
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '18px', color: '#0066cc' }}>
              ${allAssetsTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            </strong>
          </div>
        </div>
        {isZakatable ? (
          <div style={{
            border: '2px solid red',
            padding: '10px',
            borderRadius: '5px',
            marginTop: '5px',
            width: '70%',
            margin: '5px auto 0 auto'
          }}>
            <div style={{
              fontSize: '20px',
              textTransform: 'uppercase',
              fontWeight: 'bold',
              color: 'crimson'
            }}>
              <span style={{ animation: 'flash 2s infinite' }}>Your assets are zakatable</span><br />
              <span style={{ fontSize: '12px', color: '#666', fontWeight: 'normal' }}>
                you must give out
              </span>
            </div>
            <div style={{
              fontSize: '18px',
              marginTop: '8px',
              color: 'crimson',
              fontWeight: 'bold'
            }}>
              ${zakatAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            </div>
          </div>
        ) : (
          <>
            <div style={{
              fontSize: '20px',
              textTransform: 'uppercase',
              fontWeight: 'bold',
              color: '#1976d2',
              marginTop: '5px'
            }}>
              <span style={{ animation: 'flash 2s infinite' }}>Your Assets are not zakatable</span>
            </div>
            <div style={{
              fontSize: '12px',
              marginTop: '8px',
              color: '#666',
              fontWeight: 'bold'
            }}>
              You didn&apos;t reach the Nesab Threshold yet!
            </div>
          </>
        )}
      </div>
    </div>
  );
}
