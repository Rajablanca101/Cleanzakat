'use client';

import { useState, useEffect, useRef } from 'react';
import GoldPriceBox from './components/GoldPriceBox';
import GoldPriceChart from './components/GoldPriceChart';
import { getEligibleCashTotal, getEligibleCryptoTotal, getEligibleJewelryTotal, getEligibleRealEstateTotal, getEligibleFundTotal, getEligibleStockTotal, getMinimumContinuousOwnership } from '../utils/zakatEligibility';
import CashCalculator, { CashEntry, LoanEntry } from './components/calculators/CashCalculator';
import CryptoCalculator from './components/calculators/CryptoCalculator';
import JewelryCalculator from './components/calculators/JewelryCalculator';
import RealEstateCalculator, { PropertyEntry } from './components/calculators/RealEstateCalculator';
import InvestmentFundCalculator from './components/calculators/InvestmentFundCalculator';
import StockCalculator from './components/calculators/StockCalculator';
import ZakatStatusBox from './components/ZakatStatusBox';
import HistoryControls from './components/HistoryControls';
import HistoryTracker from './components/HistoryTracker';

export default function Home() {
  const [cashTotal, setCashTotal] = useState<number>(0);
  const [showDownloadMenu, setShowDownloadMenu] = useState<boolean>(false);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  const [cashEntries, setCashEntries] = useState<CashEntry[]>([]);
  const [loanEntries, setLoanEntries] = useState<LoanEntry[]>([]);
  const [fees, setFees] = useState<number>(0);
  const [feeOption, setFeeOption] = useState<'subtract' | 'no-subtract'>('subtract');
  const [cryptoTotal, setCryptoTotal] = useState<number>(0);
  const [cryptoFees, setCryptoFees] = useState<number>(0);
  const [jewelryTotal, setJewelryTotal] = useState<number>(0);
  const [jewelryFees, setJewelryFees] = useState<number>(0);
  const [realEstateTotal, setRealEstateTotal] = useState<number>(0);
  const [fundTotal, setFundTotal] = useState<number>(0);
  const [fundFees, setFundFees] = useState<number>(0);
  const [stockTotal, setStockTotal] = useState<number>(0);
  const [stockFees, setStockFees] = useState<number>(0);
  const [cryptoEntries, setCryptoEntries] = useState<{ name: string; amount: number; currentPrice: number; date: string }[]>([]);
  const [isCashValid, setIsCashValid] = useState<boolean>(false);
  const [isCryptoValid, setIsCryptoValid] = useState<boolean>(false);
  const [isJewelryValid, setIsJewelryValid] = useState<boolean>(false);
  const [isRealEstateValid, setIsRealEstateValid] = useState<boolean>(false);
  const [isFundValid, setIsFundValid] = useState<boolean>(false);
  const [isStockValid, setIsStockValid] = useState<boolean>(false);
  const [jewelryData, setJewelryData] = useState<{value: number, date: string, option: string}>({value: 0, date: '', option: ''});
  const [realEstateEntries, setRealEstateEntries] = useState<PropertyEntry[]>([]);
  const [fundData, setFundData] = useState<{value: number, date: string, option: string}>({value: 0, date: '', option: ''});
  const [stockData, setStockData] = useState<{value: number, date: string, option: string}>({value: 0, date: '', option: ''});
  const [peopleOweMeTotal, setPeopleOweMeTotal] = useState<number>(0);
  const [iOweThemTotal, setIOweThemTotal] = useState<number>(0);

  const handleFeesChange = (newFees: number, newFeeOption: 'subtract' | 'no-subtract') => {
    setFees(newFees);
    setFeeOption(newFeeOption);
  };

  const handleJewelryDataChange = (value: number, date: string, option: string) => {
    setJewelryData({value, date, option});
  };

  const handleRealEstateDataChange = (entries: PropertyEntry[]) => {
    setRealEstateEntries(entries);
  };

  const handleFundDataChange = (value: number, date: string, option: string) => {
    setFundData({value, date, option});
  };

  const handleStockDataChange = (value: number, date: string, option: string) => {
    setStockData({value, date, option});
  };

  const downloadAsHTML = () => {
    const table = document.querySelector('#historySection table');
    if (!table) return;
    
    // Clone the table to preserve original structure
    const clonedTable = table.cloneNode(true) as HTMLElement;
    
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Zakat History Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .reached-yes { color: #dc3545; font-weight: bold; }
        .reached-no { color: #28a745; font-weight: bold; }
        .controls { margin: 20px 0; }
        .controls button { 
            padding: 10px 20px; 
            margin: 0 10px; 
            cursor: pointer; 
            background: #007bff; 
            color: white; 
            border: none; 
            border-radius: 4px; 
        }
        .controls button:hover { background: #0056b3; }
        .hidden { display: none !important; }
        .expandable-row { cursor: pointer; }
        .expandable-row:hover { background-color: #f5f5f5; }
        .daily-row { background-color: #f8f9fa; }
        .expanded-month .daily-row { display: table-row; }
        @media print {
            .controls { display: none; }
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            .hidden { display: table-row !important; }
        }
    </style>
    <script>
        let expandedMonths = new Set();
        
        function expandTable() {
            const monthlyRows = document.querySelectorAll('.monthly-row');
            monthlyRows.forEach(row => {
                const monthKey = row.getAttribute('data-month');
                if (monthKey) {
                    expandMonth(monthKey);
                }
            });
            document.getElementById('expandBtn').style.display = 'none';
            document.getElementById('collapseBtn').style.display = 'inline-block';
        }
        
        function collapseTable() {
            const monthlyRows = document.querySelectorAll('.monthly-row');
            monthlyRows.forEach(row => {
                const monthKey = row.getAttribute('data-month');
                if (monthKey) {
                    collapseMonth(monthKey);
                }
            });
            document.getElementById('expandBtn').style.display = 'inline-block';
            document.getElementById('collapseBtn').style.display = 'none';
        }
        
        function toggleMonth(monthKey) {
            if (expandedMonths.has(monthKey)) {
                collapseMonth(monthKey);
            } else {
                expandMonth(monthKey);
            }
        }
        
        function expandMonth(monthKey) {
            expandedMonths.add(monthKey);
            const dailyRows = document.querySelectorAll(\`[data-month="\${monthKey}"].daily-row\`);
            dailyRows.forEach(row => row.style.display = 'table-row');
            
            const monthRow = document.querySelector(\`[data-month="\${monthKey}"].monthly-row\`);
            if (monthRow) {
                const arrow = monthRow.querySelector('.expand-arrow');
                if (arrow) arrow.style.transform = 'rotate(90deg)';
            }
        }
        
        function collapseMonth(monthKey) {
            expandedMonths.delete(monthKey);
            const dailyRows = document.querySelectorAll(\`[data-month="\${monthKey}"].daily-row\`);
            dailyRows.forEach(row => row.style.display = 'none');
            
            const monthRow = document.querySelector(\`[data-month="\${monthKey}"].monthly-row\`);
            if (monthRow) {
                const arrow = monthRow.querySelector('.expand-arrow');
                if (arrow) arrow.style.transform = 'rotate(0deg)';
            }
        }
        
        window.onload = function() {
            // Add click handlers to monthly rows
            const monthlyRows = document.querySelectorAll('.monthly-row');
            monthlyRows.forEach(row => {
                row.addEventListener('click', function() {
                    const monthKey = this.getAttribute('data-month');
                    if (monthKey) {
                        toggleMonth(monthKey);
                    }
                });
            });
            
            // Initially hide all daily rows
            const dailyRows = document.querySelectorAll('.daily-row');
            dailyRows.forEach(row => row.style.display = 'none');
            
            if (monthlyRows.length > 0) {
                document.getElementById('expandBtn').style.display = 'inline-block';
            }
        }
    </script>
</head>
<body>
    <h1>Zakat History Report</h1>
    <p>Generated on: ${new Date().toLocaleDateString()}</p>
    <div class="controls">
        <button id="expandBtn" onclick="expandTable()" style="display: none;">Show All Months</button>
        <button id="collapseBtn" onclick="collapseTable()" style="display: none;">Show Less</button>
        <button onclick="window.print()">Print / Save as PDF</button>
    </div>
    ${clonedTable.outerHTML}
</body>
</html>`;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zakat-history.html';
    a.click();
    URL.revokeObjectURL(url);
    setShowDownloadMenu(false);
  };

  const downloadAsPDF = () => {
    const table = document.querySelector('#historySection table');
    if (!table) return;
    
    // Create a new window with print-optimized content
    const printWindow = window.open('', '_blank');
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Zakat History Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .reached-yes { color: #dc3545; font-weight: bold; }
        .reached-no { color: #28a745; font-weight: bold; }
        .controls { margin: 20px 0; }
        .controls button { 
            padding: 10px 20px; 
            margin: 0 10px; 
            cursor: pointer; 
            background: #007bff; 
            color: white; 
            border: none; 
            border-radius: 4px; 
        }
        .controls button:hover { background: #0056b3; }
        .hidden { display: none; }
        @media print {
            .controls { display: none; }
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            .hidden { display: table-row !important; }
        }
        @page { margin: 1in; }
    </style>
    <script>
        function expandTable() {
            const rows = document.querySelectorAll('tbody tr');
            rows.forEach(row => row.classList.remove('hidden'));
            document.getElementById('expandBtn').style.display = 'none';
            document.getElementById('collapseBtn').style.display = 'inline-block';
        }
        
        function collapseTable() {
            const rows = document.querySelectorAll('tbody tr');
            rows.forEach((row, index) => {
                if (index >= 12) row.classList.add('hidden');
            });
            document.getElementById('expandBtn').style.display = 'inline-block';
            document.getElementById('collapseBtn').style.display = 'none';
        }
        
        function printPDF() {
            window.print();
        }
        
        window.onload = function() {
            const rows = document.querySelectorAll('tbody tr');
            if (rows.length > 12) {
                rows.forEach((row, index) => {
                    if (index >= 12) row.classList.add('hidden');
                });
                document.getElementById('expandBtn').style.display = 'inline-block';
            }
        }
    </script>
</head>
<body>
    <h1>Zakat History Report</h1>
    <p>Generated on: ${new Date().toLocaleDateString()}</p>
    <div class="controls">
        <button id="expandBtn" onclick="expandTable()" style="display: none;">Show All Months</button>
        <button id="collapseBtn" onclick="collapseTable()" style="display: none;">Show Less</button>
        <button onclick="printPDF()">Print / Save as PDF</button>
    </div>
    ${table.outerHTML}
</body>
</html>`;
    
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
    }
    setShowDownloadMenu(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target as Node)) {
        setShowDownloadMenu(false);
      }
    };

    if (showDownloadMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDownloadMenu]);

  const handlePeopleChange = (peopleOweMeAmount: number, iOweThemAmount: number) => {
    setPeopleOweMeTotal(peopleOweMeAmount);
    setIOweThemTotal(iOweThemAmount);
  };

  // Check if all fields are valid
  const allValid = isCashValid && isCryptoValid && isJewelryValid && isRealEstateValid && isFundValid && isStockValid;

  // Calculate grand total only for assets held for 365+ days
  const eligibleCashTotal = getEligibleCashTotal(cashEntries, loanEntries);
  const eligibleCryptoTotal = getEligibleCryptoTotal(cryptoEntries, cryptoFees);
  const eligibleJewelryTotal = getEligibleJewelryTotal(jewelryData.value, jewelryData.date);
  const eligibleRealEstateTotal = getEligibleRealEstateTotal(realEstateEntries);
  const eligibleFundTotal = getEligibleFundTotal(fundData.value, fundData.date, fundData.option);
  const eligibleStockTotal = getEligibleStockTotal(stockData.value, stockData.date, stockData.option);
  
  // All assets now respect the 365-day holding period requirement for Zakat calculation
  // Subtract fund fees and stock fees from eligible totals
  const netEligibleFundTotal = Math.max(0, eligibleFundTotal - fundFees);
  const netEligibleStockTotal = Math.max(0, eligibleStockTotal - stockFees);
  const grandTotal = allValid ? eligibleCashTotal + eligibleCryptoTotal + eligibleJewelryTotal + eligibleRealEstateTotal + netEligibleFundTotal + netEligibleStockTotal + peopleOweMeTotal - iOweThemTotal : 0;
  
  // Total for all entered assets in the last 12 months (regardless of 365-day requirement)
  // Include values from valid calculators even if others are incomplete
  const validCashTotal = isCashValid ? cashTotal : 0;
  const validCryptoTotal = isCryptoValid ? cryptoTotal : 0;
  const validJewelryTotal = isJewelryValid ? jewelryTotal : 0;
  const validRealEstateTotal = isRealEstateValid ? realEstateTotal : 0;
  const validFundTotal = isFundValid ? fundTotal : 0;
  const validStockTotal = isStockValid ? stockTotal : 0;
  
  const allAssetsTotal = validCashTotal + validCryptoTotal + validJewelryTotal + validRealEstateTotal + validFundTotal + validStockTotal + peopleOweMeTotal - iOweThemTotal;
  
  // Calculate minimum continuous ownership for 365 days - the lowest amount that has been consistently owned
  const minimumContinuousTotal = getMinimumContinuousOwnership(
    cashEntries,
    loanEntries,
    cryptoEntries,
    jewelryData.value,
    jewelryData.date,
    realEstateEntries,
    fundData.value,
    fundData.date,
    fundData.option,
    stockData.value,
    stockData.date,
    stockData.option
  );

  return (
    <div className="main-container">
      <style jsx>{`
        .instructional-text-container {
          margin: 0 auto 30px auto;
          text-align: center;
          width: 50%;
        }

        @media (max-width: 768px) {
          .instructional-text-container {
            width: 90%;
          }
        }
      `}</style>

      {/* Header with Title - Centered at top */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px', width: '100%', paddingTop: '50px', paddingBottom: '50px' }}>
        {/* App Title */}
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '48px', fontWeight: 'bold', margin: '0', display: 'flex', alignItems: 'center', gap: '15px', justifyContent: 'center' }}>
            <span style={{ color: 'white' }}>✨</span>
            <span style={{ color: 'white' }}>CLEAN </span>
            <span style={{ color: '#97c1ff' }}>ZAKAT</span>
          </h1>
          <p style={{ fontSize: '18px', color: 'white', margin: '10px 0 0 15px', fontWeight: 'normal', letterSpacing: '3.14px', textAlign: 'center' }}>Zakat Smart Agent</p>
        </div>
      </div>

      {/* Gold Price Section - Centered */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px', width: '100%' }}>
        <GoldPriceBox />
      </div>

      {/* Calculator Section */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

        {/* Instructional Text */}
        <div className="instructional-text-container">
          <p style={{ fontSize: '22px', color: 'white', fontWeight: '500', margin: '0 0 20px 0' }}>
            What makes our agent unique is that it offers different options to choose from, giving you more flexibility to check which of your assets should be zakatable and which should not
          </p>
          <p style={{ fontSize: '16px', color: 'white', fontStyle: 'italic', margin: '0' }}>
            Use your Haul (الحول) date to fill in the Date fields. If you don't have one, use any date at least 365 days before today.
          </p>
        </div>

        {/* First Row of Calculators */}
        <div className="calculator-row" style={{ width: '90%', maxWidth: '90%', display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'stretch', margin: '0 auto' }}>
          <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
            <CashCalculator
              onTotalChange={setCashTotal}
              onCashEntriesChange={setCashEntries}
              onLoanEntriesChange={setLoanEntries}
              onFeesChange={handleFeesChange}
              onValidationChange={setIsCashValid}
              onPeopleChange={handlePeopleChange}
            />
          </div>
          <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
            <RealEstateCalculator onTotalChange={setRealEstateTotal} onValidationChange={setIsRealEstateValid} onRealEstateDataChange={handleRealEstateDataChange} />
          </div>
          <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
            <JewelryCalculator onTotalChange={setJewelryTotal} onValidationChange={setIsJewelryValid} onJewelryDataChange={handleJewelryDataChange} onFeesChange={setJewelryFees} />
          </div>
        </div>
      </div>

      {/* Second Row of Calculators */}
      <div className="calculator-row" style={{ width: '90%', maxWidth: '90%', display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'stretch', marginTop: '20px', margin: '20px auto 0 auto' }}>
        <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
          <CryptoCalculator onTotalChange={setCryptoTotal} onEntriesChange={setCryptoEntries} onFeesChange={setCryptoFees} onValidationChange={setIsCryptoValid} />
        </div>
        <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
          <InvestmentFundCalculator onTotalChange={setFundTotal} onValidationChange={setIsFundValid} onFundDataChange={handleFundDataChange} onFeesChange={setFundFees} />
        </div>
        <div style={{ flex: '1', minWidth: 0, display: 'flex' }}>
          <StockCalculator onTotalChange={setStockTotal} onValidationChange={setIsStockValid} onStockDataChange={handleStockDataChange} onFeesChange={setStockFees} />
        </div>
      </div>


      {/* Zakat Status */}
      <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: '20px', marginBottom: '40px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          <h2 style={{ color: 'white', fontSize: '24px', fontWeight: 'bold', marginBottom: '15px', textTransform: 'uppercase' }}>
            Zakat Status
          </h2>
          {!allValid ? (
            <div style={{ 
              fontSize: '14px', 
              color: '#ffa500', 
              fontWeight: 'bold',
              textAlign: 'center'
            }}>
              Check the missing fields to generate the report
            </div>
          ) : (
            <ZakatStatusBox grandTotal={grandTotal} allAssetsTotal={allAssetsTotal} />
          )}
        </div>
      </div>

      {/* Generate Button - Only show when all fields are valid */}
      {allValid && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', marginTop: '40px' }}>
          <HistoryControls
            cashTotal={cashTotal}
            cashEntries={cashEntries}
            loanEntries={loanEntries}
            fees={fees}
            feeOption={feeOption}
            cryptoEntries={cryptoEntries}
            cryptoFees={cryptoFees}
            jewelryTotal={jewelryTotal}
            jewelryFees={jewelryFees}
            realEstateTotal={realEstateTotal}
            fundTotal={fundTotal}
            fundFees={fundFees}
            stockTotal={stockTotal}
            stockFees={stockFees}
            grandTotal={allAssetsTotal}
            isCashValid={isCashValid}
            isCryptoValid={isCryptoValid}
            isJewelryValid={isJewelryValid}
            isRealEstateValid={isRealEstateValid}
            isFundValid={isFundValid}
            isStockValid={isStockValid}
            realEstateEntries={realEstateEntries}
            jewelryData={jewelryData}
            fundData={fundData}
            stockData={stockData}
            peopleOweMeTotal={peopleOweMeTotal}
            iOweThemTotal={iOweThemTotal}
          />
        </div>
      )}

      {/* History Tracker - Only show when all fields are valid */}
      {allValid && (
        <HistoryTracker
          cashTotal={cashTotal}
          cashEntries={cashEntries}
          loanEntries={loanEntries}
          fees={fees}
          feeOption={feeOption}
          cryptoEntries={cryptoEntries}
          cryptoFees={cryptoFees}
          jewelryTotal={jewelryTotal}
          jewelryFees={jewelryFees}
          realEstateTotal={realEstateTotal}
          fundTotal={fundTotal}
          fundFees={fundFees}
          stockTotal={stockTotal}
          stockFees={stockFees}
          grandTotal={allAssetsTotal}
          jewelryData={jewelryData}
          realEstateEntries={realEstateEntries}
          fundData={fundData}
          stockData={stockData}
          peopleOweMeTotal={peopleOweMeTotal}
          iOweThemTotal={iOweThemTotal}
        />
      )}
    </div>
  );
}
