'use client';

import { GOLD_PRICE_85_GRAMS, ZAKAT_RATE } from '@/types';

interface ZakatStatusBoxProps {
  grandTotal: number;
}

export default function ZakatStatusBox({ grandTotal }: ZakatStatusBoxProps) {
  const isZakatable = grandTotal >= GOLD_PRICE_85_GRAMS;
  const zakatAmount = isZakatable ? grandTotal * ZAKAT_RATE : 0;
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="labeled-box" style={{ maxWidth: '400px', width: '100%' }}>
      <div className={`zakat-box ${isZakatable ? 'zakat-yes' : 'zakat-no'}`}>
        <div className="label">Zakat Status</div>
        <div style={{
          fontSize: '20px',
          textTransform: 'uppercase',
          fontWeight: 'bold',
          color: isZakatable ? '#c92a2a' : '#2f9e44',
          marginTop: '5px'
        }}>
          {isZakatable ? 'Your assets are zakatable' : 'Your Assets are not zakatable'}
        </div>
        <div style={{
          fontSize: isZakatable ? '14px' : '12px',
          marginTop: '8px',
          color: isZakatable ? '#ff0000' : '#666',
          fontWeight: isZakatable ? 'normal' : 'normal'
        }}>
          {isZakatable ? (
            <>
              You must pay <strong style={{ fontSize: '18px' }}>
                ${zakatAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              </strong> as of {currentDate}
            </>
          ) : (
            <>You didn&apos;t reach the Nesab Threshold yet as of {currentDate}!</>
          )}
        </div>
      </div>
    </div>
  );
}
