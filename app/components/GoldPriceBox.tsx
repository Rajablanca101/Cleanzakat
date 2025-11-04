'use client';

import { GOLD_PRICE_PER_GRAM, GOLD_PRICE_85_GRAMS } from '@/types';
import GoldPriceChart from './GoldPriceChart';
import { useState, useEffect } from 'react';

export default function GoldPriceBox() {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const nyTime = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
        timeZone: 'America/New_York'
      });
      setCurrentTime(nyTime);
    };

    updateTime(); // Initial call
    const interval = setInterval(updateTime, 1000); // Update every second

    return () => clearInterval(interval);
  }, []);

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
    <>
      <style jsx>{`
        @media (max-width: 768px) {
          .gold-price-container {
            flex-direction: column !important;
            align-items: center !important;
          }
          .scholars-opinions-box,
          .gold-price-text-box,
          .gold-price-chart-box {
            width: 90% !important;
            max-width: 90% !important;
            margin-bottom: 10px;
          }
          .gold-price-chart-box > div {
            height: calc(100% + 40px) !important;
          }
          .gold-price-info {
            padding-top: 5px !important;
          }
        }
      `}</style>
      <div className="gold-price-container" style={{ display: 'flex', gap: '10px', width: '100%', justifyContent: 'center' }}>
        {/* Scholars' Opinions Box */}
        <div className="labeled-box scholars-opinions-box" style={{ width: '30%', maxWidth: '30%', flex: 'none' }}>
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
          <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
            <div style={{ fontSize: '16px', marginBottom: '15px', color: '#98c1ff', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
              ZAKAT FATWA On <span style={{ color: 'white' }}>401K</span>
            </div>
            <div style={{ fontSize: '12px', color: 'white', lineHeight: '1.5', textAlign: 'left' }}>
              <div style={{ marginBottom: '8px' }}>
                <strong style={{ color: '#98c1ff' }}>Fatwa 1.</strong> Zakat is due annually on the amount after taxes and penalties, at 2.25% (most scholars agree on this. Will be used here) Approved by FCNA (Fiqh Council of North America).
              </div>
              <div style={{ marginBottom: '8px' }}>
                <strong style={{ color: '#98c1ff' }}>Fatwa 2.</strong> For long-term investments: Zakat is due annually on the zakat-liable assets after taxes and penalties, at 25% or 33.33% of the amount (the second most common opinion).
              </div>
              <div style={{ marginBottom: '8px' }}>
                <strong style={{ color: '#98c1ff' }}>Fatwa 3.</strong> Zakat is due annually on the entire amount (a less common opinion).
              </div>
              <div style={{ marginBottom: '8px' }}>
                <strong style={{ color: '#98c1ff' }}>Fatwa 4.</strong> Zakat is not due until retirement age, after which zakat is due on the total amount (a less common opinion).
              </div>
              <div>
                <strong style={{ color: '#98c1ff' }}>Fatwa 5.</strong> Zakat is not due until withdrawal, after which zakat should be paid immediately upon withdrawal (least common opinion).
              </div>
            </div>
          </div>
        </div>
      </div>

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
                Zakat is <span style={{ color: '#87ff76', fontWeight: 'bold' }}>2.25%</span> if you use the Hijri calendar, and <span style={{ color: '#87ff76', fontWeight: 'bold' }}>2.57%</span> if you use the Gregorian calendar. We are using the Gregorian calendar.
              </div>
              <div style={{ fontSize: '16px', marginTop: '30px', marginBottom: '8px', color: 'white', fontWeight: 'bold', textTransform: 'uppercase', textAlign: 'center' }}>
                Nesab AS OF NOW
              </div>
              <div style={{ fontSize: '13px', marginBottom: '8px', color: '#98c1ff', fontStyle: 'italic', textAlign: 'center' }}>
                {currentTime} (NY)
              </div>
              <div style={{ fontSize: '32px', color: '#87ff76', fontWeight: 'bold' }}>
                ${GOLD_PRICE_85_GRAMS.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              </div>
            </div>
            <div style={{ marginTop: 'auto' }}>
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
          <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div className="gold-price-info" style={{ textAlign: 'center', marginBottom: '15px' }}>
              <div style={{ fontSize: '11px', color: 'white', fontStyle: 'italic' }}>1 gram of gold is ${GOLD_PRICE_PER_GRAM.toFixed(2)} as of today</div>
              <div style={{ marginTop: '3px', fontSize: '11px', color: 'white', fontStyle: 'italic' }}>{today} New York time</div>
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'stretch' }}>
              <GoldPriceChart />
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
