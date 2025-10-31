'use client';

import { GOLD_PRICE_PER_GRAM, GOLD_PRICE_85_GRAMS } from '@/types';

export default function GoldPriceBox() {
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  return (
    <div className="labeled-box" style={{ width: '33.1%', maxWidth: '33.1%', flex: 'none' }}>
      <div
        style={{
          background: 'transparent',
          border: '2px solid white',
          borderRadius: '5px',
          padding: '15px 20px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '16.8px', marginBottom: '5px', color: '#87ff76', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          ZAKAT NESAB - نصاب الزكاة
        </div>
        <div style={{ fontSize: '12px', marginBottom: '10px', color: 'white', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          is The value of 85 Grams of Gold
        </div>
        <div style={{ fontSize: '32px', color: '#87ff76', fontWeight: 'bold' }}>
          ${GOLD_PRICE_85_GRAMS.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
        </div>
        <div style={{ marginTop: '5px', fontSize: '11px', color: 'white', fontStyle: 'italic' }}>1 gram of gold is $129.06 as of today</div>
        <div style={{ marginTop: '3px', fontSize: '11px', color: 'white', fontStyle: 'italic' }}>October 30, 2025 at 6:58 PM New York time</div>
      </div>
    </div>
  );
}
