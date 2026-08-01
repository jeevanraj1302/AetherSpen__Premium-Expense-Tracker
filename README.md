# 🌌 AetherSpend &mdash; Premium Expense Tracker

AetherSpend is a premium, interactive, glassmorphic financial dashboard and expense tracker built entirely using vanilla modern web technologies. Designed with rich visual aesthetics, it offers users comprehensive budget management, analytical insights, and offline-first data portability.

---

## ✨ Features

AetherSpend combines modern UI design principles with robust utility features:

### 📈 Dynamic Dashboard & Analytics
- **Financial Status Metrics:** Real-time visibility into your Net Balance, Total Income, and Total Expense in Indian Rupees (`₹`).
- **Savings Rate Calculation:** Automatic calculations showing your savings percentage based on income and expenses.
- **Interactive Visualizations:** Powered by Chart.js, rendering trends for:
  - **Monthly Cash Flow:** Income vs. Expense monthly comparison.
  - **Expense Breakdown:** Categorized spending shares.
  - **Weekday Activity:** Transaction frequencies mapped by day of the week.

### 💰 Budget & Category Limit Management
- **Custom Spending Caps:** Set specific monthly targets per category (Food, Utilities, Housing, Entertainment, Transportation, Shopping, Health, and Other).
- **Status Gauges:** Visually check limits with dynamic status indicators (`On Track`, `Approaching Limit` at 80%+, or `Over Budget`).
- **Circular Progress Ring:** Conic-gradient visualization of your total budget allocation consumption.

### 📝 Transaction Logging & Operations
- **Full CRUD Support:** Add, edit, and delete transactions with detailed metadata (title, category, date, amount, and notes).
- **Advanced Filtering & Sorting:** Fast client-side search by title or tags, filtering by type/category, and sorting (by date, amount, or name).
- **Bulk Actions:** Multi-select checklist interface to perform bulk transaction deletion.

### 💾 Data Portability & Offline Persistence
- **Offline-First Storage:** Local persistence of transaction logs, categories, budget limits, and theme preferences via `localStorage`.
- **Predefined Demo Data:** Automatically generates structured sample data on first launch so the dashboard is instantly active.
- **Import/Export Pipeline:** Export session data to CSV or JSON formats, and import existing configurations via JSON upload or pasted strings.

---

## 🛠️ Technology Stack

AetherSpend avoids heavy frameworks to deliver a fast, dependency-light experience:

- **HTML5:** Semantic markup structured for accessibility and layout stability.
- **Vanilla CSS:** Implements CSS Custom Properties, modern Flexbox/Grid layouts, glassmorphic backdrops (`backdrop-filter`), keyframe animations, ambient glow filters, and dynamic dark/light theme classes.
- **Pure JavaScript (ES6+):** Client-side state manager, DOM manipulation, custom event handling, and data pipeline parsing.
- **Chart.js:** Visual data engine for responsive dashboards.
- **Lucide Icons:** Clean, consistent SVG icon set loaded via CDN.

---

## 📂 Project Directory Structure

```filepath
AetherSpen__Premium Expense Tracker/
├── index.html        # Main SPA interface, HTML skeleton, modal overlays
├── style.css         # Styling system (variables, themes, layout, glassmorphism)
└── app.js            # State manager, event listeners, local storage, Chart.js integrations
```

---

## 🚀 How to Run Locally

Since AetherSpend is a zero-dependency static web application, launching it is extremely simple.

### Method 1: Direct Execution
1. Clone or download the repository directory.
2. Locate [index.html](file:///e:/AetherSpen__Premium%20Expense%20Tracker/index.html) and open it directly in any modern web browser (Chrome, Firefox, Safari, Edge).

### Method 2: Local HTTP Server (Recommended)
To prevent CORS issues with certain advanced browser features or integrations, run a local web server:

**Using Python:**
```bash
# In the project directory
python -m http.server 8000
```
Then navigate to `http://localhost:8000` in your browser.

**Using Node.js (npx):**
```bash
npx serve .
```
Then navigate to the port output in the terminal.

---

## 📦 Data Schema Reference

Transactions in AetherSpend are represented as standard JavaScript objects with the following schema:

```typescript
interface Transaction {
  id: string;        // Unique ID generated dynamically (prefixed 'tx-')
  type: 'income' | 'expense';
  title: string;     // Payee/Description name
  amount: number;    // Numeric currency value
  category: string;  // Category identifier mapping to system constants
  date: string;      // YYYY-MM-DD string representation
  notes?: string;    // Optional detailed comments
}
```

### Local Storage Keys
AetherSpend persists state locally under three keys:
- `aetherspend_transactions`: Stores the array of transaction records.
- `aetherspend_budgets`: Key-value object mapping expense categories to set limits.
- `aetherspend_theme`: Tracks the current interface theme choice (`dark` or `light`).
for just a commit
