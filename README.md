# ZAKATABLE - Zakat Calculator

A modern, responsive Zakat calculator built with Next.js and TypeScript. This application helps users calculate their Zakat obligations based on various asset types including cash, cryptocurrency, jewelry, real estate, investment funds, and stocks.

## Features

- **Multiple Asset Types**: Calculate Zakat for 6 different asset categories
  - Cash & Loans (Box A)
  - Cryptocurrency (Box B)
  - Jewelry (Box C)
  - Real Estate (Box D)
  - Investment Funds (Box E)
  - Stock Exchange (Box F)

- **Real-time Calculations**: Automatic calculation of totals as you input values
- **Nisab Threshold**: Comparison against the gold standard (85 grams)
- **Smart Logic**: Conditional inputs based on asset ownership and usage
- **Beautiful UI**: Modern gradient design with smooth animations

## Getting Started

### Prerequisites

- Node.js 18+ installed on your machine
- npm or yarn package manager

### Installation

1. Navigate to the project directory:
```bash
cd zakatable
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open your browser and visit:
```
http://localhost:3000
```

## Usage

### Calculator Boxes

**Box A - Cash & Loans**
- Enter your cash in bank
- Enter credit card loans
- Choose whether penalties, fees, and taxes are already subtracted

**Box B - Cryptocurrency**
- Select cryptocurrency from dropdown (Bitcoin, Ethereum, Dogecoin, etc.)
- Enter the amount you own
- Add multiple cryptocurrencies using the + button
- Enter any fees or taxes

**Box C - Jewelry Assets**
- Select ownership type (spouse, special occasions, or savings)
- Enter jewelry value and taxes (if kept for savings)

**Box D - Real Estate**
- Select usage type (family living, dependants, or hardship savings)
- Enter property value, fees, and rental income (if applicable)

**Box E - Investment Funds**
- Select access level (voluntary, paperwork required, or third-party approval)
- Enter fund value and associated fees

**Box F - Stock Exchange**
- Select trading type (daily trade or long-term investment)
- Enter stock value and fees

### Zakat Calculation

The app automatically:
- Calculates totals for each asset category
- Sums up the grand total of all assets
- Compares against the Nisab threshold (85 grams of gold = $10,970.10)
- Displays whether Zakat is due
- Shows the exact Zakat amount (2.57% of total assets) if applicable

## Project Structure

```
zakatable/
├── app/
│   ├── components/
│   │   ├── calculators/
│   │   │   ├── CashCalculator.tsx
│   │   │   ├── CryptoCalculator.tsx
│   │   │   ├── JewelryCalculator.tsx
│   │   │   ├── RealEstateCalculator.tsx
│   │   │   ├── InvestmentFundCalculator.tsx
│   │   │   └── StockCalculator.tsx
│   │   ├── GoldPriceBox.tsx
│   │   └── ZakatStatusBox.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── types/
│   └── index.ts
├── next.config.js
├── package.json
├── tsconfig.json
└── README.md
```

## Technologies Used

- **Next.js 16**: React framework for production
- **TypeScript**: Type-safe JavaScript
- **React 19**: UI library
- **CSS**: Custom styling with gradients and animations

## Building for Production

To create a production build:

```bash
npm run build
```

To start the production server:

```bash
npm start
```

## Development

The project uses:
- Hot Module Replacement (HMR) for fast development
- TypeScript for type safety
- Component-based architecture for maintainability
- Custom hooks for state management

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, please open an issue on the project repository.
