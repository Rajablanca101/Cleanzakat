'use client';

import { GOLD_PRICE_PER_GRAM, GOLD_PRICE_85_GRAMS } from '@/types';

export default function GoldPriceBox() {
  return (
    <div className="labeled-box" style={{ maxWidth: '100%', width: '100%', marginBottom: '20px' }}>
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '15px',
          padding: '40px 25px 25px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          flexDirection: 'row',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        }}
      >
        <div>
          <div className="label" style={{ fontSize: '14px', marginBottom: '5px' }}>
            1 Gram of Gold
          </div>
          <div className="gold-price" style={{ fontSize: '28px' }}>
            ${GOLD_PRICE_PER_GRAM.toFixed(2)}
          </div>
        </div>
        <div style={{ borderLeft: '2px solid #e0e0e0', paddingLeft: '40px' }}>
          <div className="label" style={{ fontSize: '14px', marginBottom: '5px' }}>
            85 Grams of Gold
          </div>
          <div className="gold-price" style={{ fontSize: '36px' }}>
            ${GOLD_PRICE_85_GRAMS.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          </div>
          <div className="timestamp">Live market price</div>
        </div>
      </div>
    </div>
  );
}
