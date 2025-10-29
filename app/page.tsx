'use client';

import { useState } from 'react';
import GoldPriceBox from './components/GoldPriceBox';
import CashCalculator from './components/calculators/CashCalculator';
import CryptoCalculator from './components/calculators/CryptoCalculator';
import JewelryCalculator from './components/calculators/JewelryCalculator';
import RealEstateCalculator from './components/calculators/RealEstateCalculator';
import InvestmentFundCalculator from './components/calculators/InvestmentFundCalculator';
import StockCalculator from './components/calculators/StockCalculator';
import ZakatStatusBox from './components/ZakatStatusBox';
import HistoryControls from './components/HistoryControls';
import HistoryTracker from './components/HistoryTracker';

export default function Home() {
  const [cashTotal, setCashTotal] = useState<number>(0);
  const [cryptoTotal, setCryptoTotal] = useState<number>(0);
  const [jewelryTotal, setJewelryTotal] = useState<number>(0);
  const [realEstateTotal, setRealEstateTotal] = useState<number>(0);
  const [fundTotal, setFundTotal] = useState<number>(0);
  const [stockTotal, setStockTotal] = useState<number>(0);
  const [cryptoEntries, setCryptoEntries] = useState<{ name: string; amount: number; currentPrice: number }[]>([]);

  const grandTotal = cashTotal + cryptoTotal + jewelryTotal + realEstateTotal + fundTotal + stockTotal;

  return (
    <div className="main-container">
      {/* Gold Price Section */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <GoldPriceBox />

        {/* First Row of Calculators */}
        <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-start', gap: '20px', alignItems: 'stretch' }}>
          <CashCalculator onTotalChange={setCashTotal} />
          <CryptoCalculator onTotalChange={setCryptoTotal} onEntriesChange={setCryptoEntries} />
          <JewelryCalculator onTotalChange={setJewelryTotal} />
        </div>
      </div>

      {/* Second Row of Calculators */}
      <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-start', gap: '20px', alignItems: 'stretch', marginTop: '20px' }}>
        <RealEstateCalculator onTotalChange={setRealEstateTotal} />
        <InvestmentFundCalculator onTotalChange={setFundTotal} />
        <StockCalculator onTotalChange={setStockTotal} />
      </div>

      {/* Grand Total */}
      <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
          <span style={{ color: 'white', fontSize: '18px' }}>GRAND TOTAL OF ALL ASSETS:</span>
          <span style={{ color: 'white', fontSize: '32px', fontWeight: 'bold' }}>
            ${grandTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          </span>
        </div>
      </div>

      {/* Zakat Status */}
      <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: '20px', marginBottom: '40px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          <ZakatStatusBox grandTotal={grandTotal} />
          <HistoryControls
            cashTotal={cashTotal}
            cryptoEntries={cryptoEntries}
            jewelryTotal={jewelryTotal}
            realEstateTotal={realEstateTotal}
            fundTotal={fundTotal}
            stockTotal={stockTotal}
          />
        </div>
      </div>

      {/* History Tracker */}
      <HistoryTracker
        cashTotal={cashTotal}
        cryptoEntries={cryptoEntries}
        jewelryTotal={jewelryTotal}
        realEstateTotal={realEstateTotal}
        fundTotal={fundTotal}
        stockTotal={stockTotal}
      />
    </div>
  );
}
