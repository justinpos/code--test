# Stock Price Refactoring Exercise

This small Node.js application retrieves and displays the latest available
prices for Alphabet (Google), Amazon and Microsoft.

The application works, but it was written quickly and is now becoming difficult
to maintain. Your task is to assess it and improve it through a series of small,
safe refactoring steps.

## Running it

Requirements:

- Node.js 18 or newer
- No package installation is required

Run:

```bash
npm start
```

Then open:

```text
http://localhost:3000
```

The application reads bundled end-of-day CSV files from `price-data/` (one for
each ticker). If a file is unavailable or invalid, it falls back to
demonstration data so the exercise can continue.

## Session expectations

1. Spend a few minutes reading the code.
2. Explain what concerns you and what you would prioritise.
3. Refactor in small steps while keeping the application working.
4. Explain the trade-offs behind your changes.
5. Add tests where they provide the most value.

You do not have to redesign the user interface or complete every possible
improvement. Prioritisation and reasoning are more important than the amount of
code changed.

## Business request

The business expects to add more companies and potentially another market-data
provider soon. It also wants failures to be visible without preventing valid
prices from being displayed.

The following behaviour should remain:

- Display Alphabet, Amazon and Microsoft.
- Show symbol, latest available price, movement from open, date and data source.
- Continue displaying successful quotes if one company fails.
- Avoid repeatedly calling the external provider on every browser refresh.
