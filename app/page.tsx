'use client';

import { useState } from 'react';
import GoldPriceBox from './components/GoldPriceBox';
import CashCalculator, { CashEntry, LoanEntry } from './components/calculators/CashCalculator';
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
  const [cashEntries, setCashEntries] = useState<CashEntry[]>([]);
  const [loanEntries, setLoanEntries] = useState<LoanEntry[]>([]);
  const [fees, setFees] = useState<number>(0);
  const [feeOption, setFeeOption] = useState<'subtract' | 'no-subtract'>('subtract');
  const [cryptoTotal, setCryptoTotal] = useState<number>(0);
  const [jewelryTotal, setJewelryTotal] = useState<number>(0);
  const [realEstateTotal, setRealEstateTotal] = useState<number>(0);
  const [fundTotal, setFundTotal] = useState<number>(0);
  const [stockTotal, setStockTotal] = useState<number>(0);
  const [cryptoEntries, setCryptoEntries] = useState<{ name: string; amount: number; currentPrice: number }[]>([]);

  const handleFeesChange = (newFees: number, newFeeOption: 'subtract' | 'no-subtract') => {
    setFees(newFees);
    setFeeOption(newFeeOption);
  };

  const grandTotal = cashTotal + cryptoTotal + jewelryTotal + realEstateTotal + fundTotal + stockTotal;

  return (
    <div className="main-container">
      {/* App Title */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: 'white', fontSize: '48px', fontWeight: 'bold', textAlign: 'center', margin: '0' }}>
          ZAKATABLE
        </h1>
      </div>

      {/* Gold Price Section */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <GoldPriceBox />

        {/* First Row of Calculators */}
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'stretch' }}>
          <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
            <CashCalculator
              onTotalChange={setCashTotal}
              onCashEntriesChange={setCashEntries}
              onLoanEntriesChange={setLoanEntries}
              onFeesChange={handleFeesChange}
            />
          </div>
          <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
            <CryptoCalculator onTotalChange={setCryptoTotal} onEntriesChange={setCryptoEntries} />
          </div>
          <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
            <JewelryCalculator onTotalChange={setJewelryTotal} />
          </div>
        </div>
      </div>

      {/* Second Row of Calculators */}
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'stretch', marginTop: '20px' }}>
        <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
          <RealEstateCalculator onTotalChange={setRealEstateTotal} />
        </div>
        <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
          <InvestmentFundCalculator onTotalChange={setFundTotal} />
        </div>
        <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
          <StockCalculator onTotalChange={setStockTotal} />
        </div>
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
            cashEntries={cashEntries}
            loanEntries={loanEntries}
            fees={fees}
            feeOption={feeOption}
            cryptoEntries={cryptoEntries}
            jewelryTotal={jewelryTotal}
            realEstateTotal={realEstateTotal}
            fundTotal={fundTotal}
            stockTotal={stockTotal}
            grandTotal={grandTotal}
          />
        </div>
      </div>

      {/* History Tracker */}
      <HistoryTracker
        cashTotal={cashTotal}
        cashEntries={cashEntries}
        loanEntries={loanEntries}
        fees={fees}
        feeOption={feeOption}
        cryptoEntries={cryptoEntries}
        jewelryTotal={jewelryTotal}
        realEstateTotal={realEstateTotal}
        fundTotal={fundTotal}
        stockTotal={stockTotal}
        grandTotal={grandTotal}
      />
    </div>
  );
}
