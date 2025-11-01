'use client';

import { GOLD_PRICE_PER_GRAM, GOLD_PRICE_85_GRAMS } from '@/types';
import GoldPriceChart from './GoldPriceChart';

export default function GoldPriceBox() {
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'America/New_York'
  });

  return (
    <div className="gold-price-container" style={{ display: 'flex', gap: '10px', width: '100%', justifyContent: 'center' }}>
      {/* Text Box */}
      <div className="labeled-box gold-price-text-box" style={{ width: '30%', maxWidth: '30%', flex: 'none' }}>
        <div
          style={{
            background: 'transparent',
            border: '1px solid gray',
            borderRadius: '5px',
            padding: '35px 20px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            height: '100%',
          }}
        >
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
            <div style={{ flex: '1', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontSize: '20.16px', marginBottom: '5px', color: '#87ff76', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                ZAKAT NESAB - نصاب الزكاة
              </div>
              <div style={{ fontSize: '14.4px', marginBottom: '10px', color: 'white', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                is The value of 85 Grams of Gold
              </div>
              <div style={{ fontSize: '12px', marginBottom: '10px', color: 'white', fontWeight: '400', lineHeight: '1.4' }}>
                Zakat is 2.25% if you use the Hijri calendar, and 2.57% if you use the Gregorian calendar. We are using the Gregorian calendar.
              </div>
              <div style={{ fontSize: '32px', color: '#87ff76', fontWeight: 'bold' }}>
                ${GOLD_PRICE_85_GRAMS.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              </div>
            </div>
            <div style={{ marginTop: 'auto' }}>
              <div style={{ fontSize: '11px', color: 'white', fontStyle: 'italic' }}>1 gram of gold is ${GOLD_PRICE_PER_GRAM.toFixed(2)} as of today</div>
              <div style={{ marginTop: '3px', fontSize: '11px', color: 'white', fontStyle: 'italic' }}>{today} New York time</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Chart Box */}
      <div className="labeled-box gold-price-chart-box" style={{ width: '30%', maxWidth: '30%', flex: 'none' }}>
        <div
          style={{
            background: 'transparent',
            border: '1px solid gray',
            borderRadius: '5px',
            padding: '35px 20px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            height: '100%',
          }}
        >
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'stretch' }}>
            <GoldPriceChart />
          </div>
        </div>
      </div>
    </div>
  );
}
