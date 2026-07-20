/* ==========================================================================
   AETHERSPEND - CORE APPLICATION LOGIC
   ========================================================================== */

// 1. CONSTANTS & METADATA
const CATEGORIES = {
  // Expense Categories
  Food: { icon: 'utensils', color: 'hsl(38, 92%, 50%)', type: 'expense' },
  Utilities: { icon: 'plug', color: 'hsl(199, 89%, 48%)', type: 'expense' },
  Housing: { icon: 'home', color: 'hsl(263, 90%, 65%)', type: 'expense' },
  Entertainment: { icon: 'sparkles', color: 'hsl(325, 90%, 50%)', type: 'expense' },
  Transportation: { icon: 'car', color: 'hsl(210, 100%, 50%)', type: 'expense' },
  Shopping: { icon: 'shopping-bag', color: 'hsl(280, 85%, 55%)', type: 'expense' },
  Health: { icon: 'heart-pulse', color: 'hsl(350, 89%, 60%)', type: 'expense' },
  // Income Categories
  Salary: { icon: 'banknote', color: 'hsl(142, 72%, 43%)', type: 'income' },
  Investments: { icon: 'trending-up', color: 'hsl(160, 80%, 40%)', type: 'income' },
  Freelance: { icon: 'laptop', color: 'hsl(180, 70%, 45%)', type: 'income' },
  Gifts: { icon: 'gift', color: 'hsl(300, 70%, 50%)', type: 'income' },
  // Shared
  Other: { icon: 'help-circle', color: 'hsl(223, 10%, 50%)', type: 'shared' }
};

// 2. STATE MANAGER
let state = {
  transactions: [],
  budgets: {},
  theme: 'dark',
  activeTab: 'dashboard',
  selectedTransactions: [],
  editingTransactionId: null
};

// Global chart instances to prevent canvas overlapping
let charts = {
  quickTrend: null,
  quickCategory: null,
  largeTrend: null,
  largeCategory: null,
  weekdayActivity: null
};

// 3. SAMPLE DATA GENERATOR
function getSampleData() {
  const now = new Date();
  const makeDate = (daysAgo) => {
    const d = new Date(now);
    d.setDate(now.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  const sampleTransactions = [
    {
      id: 'tx-1',
      type: 'income',
      title: 'Antigravity Co Monthly Salary',
      amount: 4850.00,
      category: 'Salary',
      date: makeDate(5),
      notes: 'Direct deposit salary payout'
    },
    {
      id: 'tx-2',
      type: 'expense',
      title: 'Whole Foods Market',
      amount: 142.30,
      category: 'Food',
      date: makeDate(3),
      notes: 'Weekly organic grocery haul'
    },
    {
      id: 'tx-3',
      type: 'expense',
      title: 'Cozy Living Apartment Rent',
      amount: 1450.00,
      category: 'Housing',
      date: makeDate(16),
      notes: 'Monthly apartment lease'
    },
    {
      id: 'tx-4',
      type: 'expense',
      title: 'Chevron Gas Station',
      amount: 54.00,
      category: 'Transportation',
      date: makeDate(4),
      notes: 'Fuel tank refill'
    },
    {
      id: 'tx-5',
      type: 'expense',
      title: 'Hulu & Netflix Subscriptions',
      amount: 29.98,
      category: 'Utilities',
      date: makeDate(10),
      notes: 'Streaming standard subscriptions'
    },
    {
      id: 'tx-6',
      type: 'expense',
      title: 'Local Pharmacy',
      amount: 24.50,
      category: 'Health',
      date: makeDate(6),
      notes: 'Vitamins and supplements'
    },
    {
      id: 'tx-7',
      type: 'expense',
      title: 'Cineplex Movie Night',
      amount: 38.00,
      category: 'Entertainment',
      date: makeDate(2),
      notes: 'Tickets and popcorn with friends'
    },
    {
      id: 'tx-8',
      type: 'income',
      title: 'Web Dev Freelance Gig',
      amount: 650.00,
      category: 'Freelance',
      date: makeDate(8),
      notes: 'Landing page design milestone'
    },
    {
      id: 'tx-9',
      type: 'expense',
      title: 'Nordstrom - Summer Clothes',
      amount: 120.00,
      category: 'Shopping',
      date: makeDate(12),
      notes: 'Bought new shirts and jeans'
    },
    {
      id: 'tx-10',
      type: 'expense',
      title: 'Electricity Bill',
      amount: 85.40,
      category: 'Utilities',
      date: makeDate(15),
      notes: 'Monthly utility grid invoice'
    }
  ];

  const sampleBudgets = {
    Food: 400.00,
    Utilities: 150.00,
    Housing: 1500.00,
    Entertainment: 120.00,
    Transportation: 150.00,
    Shopping: 200.00,
    Health: 100.00,
    Other: 100.00
  };

  return { transactions: sampleTransactions, budgets: sampleBudgets };
}

// 4. PERSISTENCE LAYER
function loadState() {
  const localTransactions = localStorage.getItem('aetherspend_transactions');
  const localBudgets = localStorage.getItem('aetherspend_budgets');
  const localTheme = localStorage.getItem('aetherspend_theme');

  if (localTransactions && localBudgets) {
    state.transactions = JSON.parse(localTransactions);
    state.budgets = JSON.parse(localBudgets);
  } else {
    // Inject beautiful default demo data
    const defaults = getSampleData();
    state.transactions = defaults.transactions;
    state.budgets = defaults.budgets;
    saveState();
  }

  state.theme = localTheme || 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
}

function saveState() {
  localStorage.setItem('aetherspend_transactions', JSON.stringify(state.transactions));
  localStorage.setItem('aetherspend_budgets', JSON.stringify(state.budgets));
  localStorage.setItem('aetherspend_theme', state.theme);
}

// 5. UTILITY FUNCTIONS
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2
  }).format(amount);
}

function getCategoryMeta(category) {
  return CATEGORIES[category] || CATEGORIES['Other'];
}

function getCurrentMonthTransactions() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed

  return state.transactions.filter(t => {
    const tDate = new Date(t.date + 'T00:00:00'); // avoid timezone shifts
    return tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth;
  });
}

function generateId() {
  return 'tx-' + Math.random().toString(36).substr(2, 9);
}

// 6. VIEW TAB CONTROLLER
function initTabs() {
  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetView = tab.getAttribute('data-tab');
      switchView(targetView);
    });
  });

  // Wire quick dashboard links to go to appropriate tab
  document.getElementById('view-all-transactions-link').addEventListener('click', () => switchView('transactions'));
  document.getElementById('manage-budgets-link').addEventListener('click', () => switchView('budget'));
}

function switchView(tabId) {
  state.activeTab = tabId;
  
  // Update Navigation UI
  document.querySelectorAll('.nav-tab').forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Switch View Visibility
  document.querySelectorAll('.view-tab').forEach(view => {
    if (view.id === `view-${tabId}`) {
      view.classList.add('active');
    } else {
      view.classList.remove('active');
    }
  });

  // Re-render views as needed (specifically charts inside visible tabs)
  if (tabId === 'dashboard') {
    renderDashboard();
  } else if (tabId === 'transactions') {
    renderTransactionsList();
  } else if (tabId === 'budget') {
    renderBudgets();
  } else if (tabId === 'analytics') {
    renderAnalytics();
  }

  // Auto scroll back to top of container
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 7. DASHBOARD RENDERING
function renderDashboard() {
  // Recalculate stats
  const totals = calculateTotals();
  
  document.getElementById('total-balance').textContent = formatCurrency(totals.balance);
  document.getElementById('total-income').textContent = formatCurrency(totals.income);
  document.getElementById('total-expense').textContent = formatCurrency(totals.expense);

  // Compute savings rate
  const balancePercentageEl = document.getElementById('balance-percentage');
  if (totals.income > 0) {
    const savingsRate = ((totals.income - totals.expense) / totals.income) * 100;
    balancePercentageEl.innerHTML = `<i data-lucide="percent"></i> Savings Rate: ${savingsRate.toFixed(1)}%`;
  } else {
    balancePercentageEl.innerHTML = `<i data-lucide="activity"></i> Available funds`;
  }

  // Monthly trends descriptions
  const currentMonthTotals = calculateMonthlySummary(new Date());
  document.getElementById('income-trend').innerHTML = `<i data-lucide="arrow-down-left"></i> ${formatCurrency(currentMonthTotals.income)}`;
  document.getElementById('expense-trend').innerHTML = `<i data-lucide="arrow-up-right"></i> ${formatCurrency(currentMonthTotals.expense)}`;

  // Render recent transaction items (limit to 5)
  const recentList = document.getElementById('recent-transactions-list');
  recentList.innerHTML = '';
  
  const sorted = [...state.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
  const recent = sorted.slice(0, 5);

  if (recent.length === 0) {
    recentList.innerHTML = `
      <div class="empty-state">
        <p>No recent transactions</p>
      </div>
    `;
  } else {
    recent.forEach(t => {
      const meta = getCategoryMeta(t.category);
      const sign = t.type === 'income' ? '+' : '-';
      const valClass = t.type === 'income' ? 'income' : 'expense';
      
      const item = document.createElement('div');
      item.className = 'transaction-item';
      item.innerHTML = `
        <div class="trans-info">
          <div class="trans-cat-icon" style="background-color: ${meta.color}20; color: ${meta.color}">
            <i data-lucide="${meta.icon}"></i>
          </div>
          <div class="trans-details">
            <span class="trans-title">${escapeHtml(t.title)}</span>
            <div class="trans-meta">
              <span>${t.date}</span>
              <span class="trans-badge">${escapeHtml(t.category)}</span>
            </div>
          </div>
        </div>
        <div class="trans-value-wrapper">
          <span class="trans-value ${valClass}">${sign}${formatCurrency(t.amount)}</span>
        </div>
      `;
      recentList.appendChild(item);
    });
  }

  // Render budget progress bars on dashboard (Active ones only)
  renderDashboardBudgets();
  
  // Update dashboard charts
  updateDashboardCharts();
  
  // Re-run Lucide parser
  lucide.createIcons();
}

function calculateTotals() {
  let income = 0;
  let expense = 0;
  
  state.transactions.forEach(t => {
    if (t.type === 'income') {
      income += t.amount;
    } else {
      expense += t.amount;
    }
  });

  return {
    income,
    expense,
    balance: income - expense
  };
}

function calculateMonthlySummary(date) {
  const targetYear = date.getFullYear();
  const targetMonth = date.getMonth();
  
  let income = 0;
  let expense = 0;

  state.transactions.forEach(t => {
    const tDate = new Date(t.date + 'T00:00:00');
    if (tDate.getFullYear() === targetYear && tDate.getMonth() === targetMonth) {
      if (t.type === 'income') {
        income += t.amount;
      } else {
        expense += t.amount;
      }
    }
  });

  return { income, expense };
}

function renderDashboardBudgets() {
  const container = document.getElementById('dashboard-budget-list');
  container.innerHTML = '';

  // Get active budgets (limit > 0)
  const activeCategories = Object.keys(state.budgets).filter(cat => state.budgets[cat] > 0);
  
  if (activeCategories.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 20px 0;">
        <p>No active budgets. Set category limits in the Budgets tab.</p>
      </div>
    `;
    return;
  }

  // Calculate current month's spending per category
  const spending = calculateCurrentMonthSpendingByCategory();

  activeCategories.slice(0, 4).forEach(cat => {
    const limit = state.budgets[cat];
    const spent = spending[cat] || 0;
    const percentage = limit > 0 ? (spent / limit) * 100 : 0;
    
    let stateClass = '';
    if (percentage >= 100) stateClass = 'danger';
    else if (percentage >= 80) stateClass = 'warning';

    const item = document.createElement('div');
    item.className = 'budget-meter-item';
    item.innerHTML = `
      <div class="budget-meter-info">
        <span class="budget-meter-label">${cat}</span>
        <span class="budget-meter-spend"><strong>${formatCurrency(spent)}</strong> of ${formatCurrency(limit)}</span>
      </div>
      <div class="budget-meter-bar-track">
        <div class="budget-meter-bar-fill ${stateClass}" style="width: ${Math.min(percentage, 100)}%"></div>
      </div>
    `;
    container.appendChild(item);
  });
}

function calculateCurrentMonthSpendingByCategory() {
  const spending = {};
  const currentMonthTxs = getCurrentMonthTransactions();

  currentMonthTxs.forEach(t => {
    if (t.type === 'expense') {
      spending[t.category] = (spending[t.category] || 0) + t.amount;
    }
  });

  return spending;
}

// 8. TRANSACTIONS TAB LIST RENDERING
function renderTransactionsList() {
  const listEl = document.getElementById('full-transactions-list');
  const emptyState = document.getElementById('transactions-empty-state');
  
  listEl.innerHTML = '';
  state.selectedTransactions = []; // Reset selections
  document.getElementById('select-all-checkbox').checked = false;
  updateBulkActionsBanner();

  // Retrieve filter values
  const searchQuery = document.getElementById('filter-search').value.toLowerCase();
  const typeFilter = document.getElementById('filter-type').value;
  const categoryFilter = document.getElementById('filter-category').value;
  const sortOption = document.getElementById('filter-sort').value;

  // Filter transactions
  let filtered = state.transactions.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery) || 
                          (t.notes && t.notes.toLowerCase().includes(searchQuery)) ||
                          t.category.toLowerCase().includes(searchQuery);
    
    const matchesType = typeFilter === 'all' || t.type === typeFilter;
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;

    return matchesSearch && matchesType && matchesCategory;
  });

  // Sort transactions
  filtered.sort((a, b) => {
    if (sortOption === 'date-desc') return new Date(b.date) - new Date(a.date);
    if (sortOption === 'date-asc') return new Date(a.date) - new Date(b.date);
    if (sortOption === 'amount-desc') return b.amount - a.amount;
    if (sortOption === 'amount-asc') return a.amount - b.amount;
    if (sortOption === 'title-asc') return a.title.localeCompare(b.title);
    return 0;
  });

  // Set counts
  document.getElementById('transactions-count').textContent = `${filtered.length} items`;

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  
  emptyState.classList.add('hidden');

  filtered.forEach(t => {
    const meta = getCategoryMeta(t.category);
    const sign = t.type === 'income' ? '+' : '-';
    const valClass = t.type === 'income' ? 'income' : 'expense';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <input type="checkbox" class="select-transaction-checkbox" data-id="${t.id}">
      </td>
      <td>
        <div class="table-details-cell">
          <span class="table-title">${escapeHtml(t.title)}</span>
          ${t.notes ? `<span class="table-notes">${escapeHtml(t.notes)}</span>` : ''}
        </div>
      </td>
      <td>
        <span class="table-cat-badge" style="background-color: ${meta.color}15; color: ${meta.color}">
          <i data-lucide="${meta.icon}" style="width:14px; height:14px;"></i>
          ${escapeHtml(t.category)}
        </span>
      </td>
      <td>${t.date}</td>
      <td class="text-right">
        <span class="table-amount ${valClass}">${sign}${formatCurrency(t.amount)}</span>
      </td>
      <td>
        <div class="table-actions">
          <button class="action-btn edit-tx-btn" data-id="${t.id}" title="Edit">
            <i data-lucide="edit-3" style="width:16px; height:16px;"></i>
          </button>
          <button class="action-btn text-danger delete-tx-btn" data-id="${t.id}" title="Delete">
            <i data-lucide="trash-2" style="width:16px; height:16px;"></i>
          </button>
        </div>
      </td>
    `;
    listEl.appendChild(row);
  });

  // Bind row actions dynamically
  listEl.querySelectorAll('.edit-tx-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openEditTransactionModal(btn.getAttribute('data-id'));
    });
  });

  listEl.querySelectorAll('.delete-tx-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTransaction(btn.getAttribute('data-id'));
    });
  });

  // Bind checkbox events
  listEl.querySelectorAll('.select-transaction-checkbox').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.getAttribute('data-id');
      if (cb.checked) {
        state.selectedTransactions.push(id);
      } else {
        state.selectedTransactions = state.selectedTransactions.filter(item => item !== id);
      }
      updateBulkActionsBanner();
    });
  });

  lucide.createIcons();
}

function updateBulkActionsBanner() {
  const banner = document.getElementById('bulk-actions-banner');
  const countSpan = document.getElementById('bulk-select-count');
  
  if (state.selectedTransactions.length > 0) {
    banner.classList.remove('hidden');
    countSpan.textContent = `${state.selectedTransactions.length} items selected`;
  } else {
    banner.classList.add('hidden');
  }
}

// Bulk delete event handler
document.getElementById('bulk-delete-btn').addEventListener('click', () => {
  if (state.selectedTransactions.length === 0) return;
  
  if (confirm(`Are you sure you want to delete ${state.selectedTransactions.length} transactions?`)) {
    state.transactions = state.transactions.filter(t => !state.selectedTransactions.includes(t.id));
    saveState();
    state.selectedTransactions = [];
    renderTransactionsList();
    updateBulkActionsBanner();
  }
});

// Select all checkbox handler
document.getElementById('select-all-checkbox').addEventListener('change', (e) => {
  const checkboxes = document.querySelectorAll('.select-transaction-checkbox');
  state.selectedTransactions = [];
  
  checkboxes.forEach(cb => {
    cb.checked = e.target.checked;
    if (e.target.checked) {
      state.selectedTransactions.push(cb.getAttribute('data-id'));
    }
  });

  updateBulkActionsBanner();
});

// Clear filters button
document.getElementById('clear-filters-btn').addEventListener('click', () => {
  document.getElementById('filter-search').value = '';
  document.getElementById('filter-type').value = 'all';
  document.getElementById('filter-category').value = 'all';
  document.getElementById('filter-sort').value = 'date-desc';
  renderTransactionsList();
});

// Live filter change binds
document.getElementById('filter-search').addEventListener('input', renderTransactionsList);
document.getElementById('filter-type').addEventListener('change', renderTransactionsList);
document.getElementById('filter-category').addEventListener('change', renderTransactionsList);
document.getElementById('filter-sort').addEventListener('change', renderTransactionsList);

// 9. BUDGET TAB RENDERING
function renderBudgets() {
  const container = document.getElementById('full-budget-list');
  container.innerHTML = '';

  const spending = calculateCurrentMonthSpendingByCategory();
  
  let totalAllocations = 0;
  let totalSpent = 0;

  // Render cards for all budgetable categories
  const categoriesToBudget = Object.keys(CATEGORIES).filter(cat => CATEGORIES[cat].type === 'expense' || CATEGORIES[cat].type === 'shared');

  categoriesToBudget.forEach(cat => {
    const limit = state.budgets[cat] || 0;
    const spent = spending[cat] || 0;
    const remaining = Math.max(0, limit - spent);
    const percentage = limit > 0 ? (spent / limit) * 100 : 0;
    const meta = getCategoryMeta(cat);

    totalAllocations += limit;
    totalSpent += spent;

    let status = 'normal';
    let statusText = 'On Track';
    if (limit === 0) {
      statusText = 'Uncapped';
    } else if (spent > limit) {
      status = 'danger';
      statusText = 'Over Budget';
    } else if (percentage >= 80) {
      status = 'warning';
      statusText = 'Approaching Limit';
    }

    const card = document.createElement('div');
    card.className = 'card glass-card budget-card';
    card.innerHTML = `
      <div class="budget-card-top">
        <div class="budget-category-info">
          <div class="trans-cat-icon" style="background-color: ${meta.color}20; color: ${meta.color}">
            <i data-lucide="${meta.icon}"></i>
          </div>
          <span class="budget-category-title">${cat}</span>
        </div>
        <span class="budget-status-badge ${status}">${statusText}</span>
      </div>

      <div class="budget-meter-bar-track" style="height: 8px;">
        <div class="budget-meter-bar-fill ${status}" style="width: ${limit > 0 ? Math.min(percentage, 100) : 0}%"></div>
      </div>

      <div class="budget-metrics-row">
        <div>Spent: <strong>${formatCurrency(spent)}</strong></div>
        <div>Limit: <strong>${limit > 0 ? formatCurrency(limit) : 'None'}</strong></div>
      </div>

      <div class="budget-card-footer">
        ${limit > 0 ? `${formatCurrency(remaining)} remaining of your monthly allocation.` : 'No spending boundary defined for this category.'}
      </div>
    `;
    container.appendChild(card);
  });

  // Render overall summary circular values
  const overallPercentage = totalAllocations > 0 ? (totalSpent / totalAllocations) * 100 : 0;
  
  document.getElementById('budget-overall-percent').textContent = `${Math.round(overallPercentage)}%`;
  document.getElementById('budget-overall-allocated').textContent = formatCurrency(totalAllocations);
  document.getElementById('budget-overall-spent').textContent = formatCurrency(totalSpent);
  document.getElementById('budget-overall-remaining').textContent = formatCurrency(Math.max(0, totalAllocations - totalSpent));

  // Circular gauge color toggle
  const circleEl = document.getElementById('budget-overall-circle');
  let circleColor = 'var(--primary)';
  if (overallPercentage >= 100) circleColor = 'var(--color-danger)';
  else if (overallPercentage >= 80) circleColor = 'var(--color-warning)';

  circleEl.style.background = `conic-gradient(${circleColor} ${overallPercentage}%, var(--border-light) 0%)`;

  lucide.createIcons();
}

// 10. ANALYTICS RENDERING & INSIGHTS
function renderAnalytics() {
  updateAnalyticsCharts();
}

// 11. MODAL OPERATION & ACTION BINDINGS
const transModal = document.getElementById('transaction-modal');
const budgetModal = document.getElementById('budget-modal');
const importModal = document.getElementById('import-modal');

// Open add transaction modal
document.getElementById('quick-add-btn').addEventListener('click', () => {
  state.editingTransactionId = null;
  document.getElementById('modal-title').textContent = 'Add Transaction';
  document.getElementById('transaction-form').reset();
  
  // Set default values
  document.getElementById('trans-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('transaction-id').value = '';
  
  // Trigger category load
  updateCategoryDropdown('expense');
  
  transModal.classList.add('active');
});

// Close transaction modal handlers
document.getElementById('close-transaction-modal-btn').addEventListener('click', () => transModal.classList.remove('active'));
document.getElementById('cancel-transaction-btn').addEventListener('click', () => transModal.classList.remove('active'));

// Dynamic Category Selection based on Type (Income vs Expense)
const radioTypeExpense = document.getElementById('type-expense');
const radioTypeIncome = document.getElementById('type-income');

radioTypeExpense.addEventListener('change', () => updateCategoryDropdown('expense'));
radioTypeIncome.addEventListener('change', () => updateCategoryDropdown('income'));

function updateCategoryDropdown(type, selectValue = '') {
  const categorySelect = document.getElementById('trans-category');
  categorySelect.innerHTML = '';

  Object.keys(CATEGORIES).forEach(cat => {
    if (CATEGORIES[cat].type === type || CATEGORIES[cat].type === 'shared') {
      const option = document.createElement('option');
      option.value = cat;
      option.textContent = cat;
      categorySelect.appendChild(option);
    }
  });

  if (selectValue) {
    categorySelect.value = selectValue;
  }
}

// Open edit transaction modal
function openEditTransactionModal(id) {
  const t = state.transactions.find(tx => tx.id === id);
  if (!t) return;

  state.editingTransactionId = id;
  document.getElementById('modal-title').textContent = 'Modify Transaction';
  
  document.getElementById('transaction-id').value = t.id;
  document.getElementById('trans-title').value = t.title;
  document.getElementById('trans-amount').value = t.amount;
  document.getElementById('trans-date').value = t.date;
  document.getElementById('trans-notes').value = t.notes || '';

  // Select appropriate segmented option
  if (t.type === 'income') {
    document.getElementById('type-income').checked = true;
    updateCategoryDropdown('income', t.category);
  } else {
    document.getElementById('type-expense').checked = true;
    updateCategoryDropdown('expense', t.category);
  }

  transModal.classList.add('active');
}

// Save Transaction (Add/Edit)
document.getElementById('transaction-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const id = document.getElementById('transaction-id').value;
  const type = document.querySelector('input[name="type"]:checked').value;
  const title = document.getElementById('trans-title').value.trim();
  const amount = parseFloat(document.getElementById('trans-amount').value);
  const category = document.getElementById('trans-category').value;
  const date = document.getElementById('trans-date').value;
  const notes = document.getElementById('trans-notes').value.trim();

  if (state.editingTransactionId) {
    // Modify existing item
    state.transactions = state.transactions.map(tx => {
      if (tx.id === state.editingTransactionId) {
        return { ...tx, type, title, amount, category, date, notes };
      }
      return tx;
    });
  } else {
    // Add new item
    const newTx = {
      id: generateId(),
      type,
      title,
      amount,
      category,
      date,
      notes
    };
    state.transactions.push(newTx);
  }

  saveState();
  transModal.classList.remove('active');
  
  // Refresh current view
  switchView(state.activeTab);
});

// Delete individual transaction
function deleteTransaction(id) {
  if (confirm('Are you sure you want to delete this transaction?')) {
    state.transactions = state.transactions.filter(t => t.id !== id);
    saveState();
    switchView(state.activeTab);
  }
}

// 12. BUDGET FORM OPERATIONS
document.getElementById('open-budget-modal-btn').addEventListener('click', () => {
  const fieldsContainer = document.getElementById('budget-form-fields-container');
  fieldsContainer.innerHTML = '';

  const categoriesToBudget = Object.keys(CATEGORIES).filter(cat => CATEGORIES[cat].type === 'expense' || CATEGORIES[cat].type === 'shared');

  categoriesToBudget.forEach(cat => {
    const limit = state.budgets[cat] || 0;
    const meta = getCategoryMeta(cat);

    const row = document.createElement('div');
    row.className = 'budget-input-row';
    row.innerHTML = `
      <span class="budget-cat-label" style="color: ${meta.color}">
        <i data-lucide="${meta.icon}" style="width:16px; height:16px;"></i>
        ${cat}
      </span>
      <div class="budget-input-wrapper">
        <span>₹</span>
        <input type="number" name="budget-${cat}" min="0" step="1" value="${limit}" required>
      </div>
    `;
    fieldsContainer.appendChild(row);
  });

  lucide.createIcons();
  budgetModal.classList.add('active');
});

document.getElementById('close-budget-modal-btn').addEventListener('click', () => budgetModal.classList.remove('active'));
document.getElementById('cancel-budget-btn').addEventListener('click', () => budgetModal.classList.remove('active'));

document.getElementById('budget-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);
  const updatedBudgets = {};

  for (let [key, value] of formData.entries()) {
    if (key.startsWith('budget-')) {
      const cat = key.replace('budget-', '');
      updatedBudgets[cat] = parseFloat(value) || 0;
    }
  }

  state.budgets = updatedBudgets;
  saveState();
  budgetModal.classList.remove('active');
  renderBudgets();
});

// 13. DATA OPERATIONS (EXPORT / IMPORT / RESET)
const triggerBtn = document.getElementById('data-options-btn');
const dropdown = triggerBtn.closest('.dropdown');

// Toggle dropdown
triggerBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  dropdown.classList.toggle('active');
});

// Close dropdown on click outside
document.addEventListener('click', () => {
  dropdown.classList.remove('active');
});

// JSON Export
document.getElementById('export-json-btn').addEventListener('click', () => {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
    transactions: state.transactions,
    budgets: state.budgets
  }));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `aetherspend_backup_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
});

// CSV Export
document.getElementById('export-csv-btn').addEventListener('click', () => {
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "ID,Type,Title,Amount,Category,Date,Notes\n";

  state.transactions.forEach(t => {
    // Escape quotes and wrap values in quotes to protect against commas
    const notesStr = t.notes ? `"${t.notes.replace(/"/g, '""')}"` : '""';
    const row = `"${t.id}","${t.type}","${t.title.replace(/"/g, '""')}",${t.amount},"${t.category}","${t.date}",${notesStr}\n`;
    csvContent += row;
  });

  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", encodeURI(csvContent));
  downloadAnchor.setAttribute("download", `aetherspend_transactions_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
});

// Open Import Modal
document.getElementById('import-trigger-btn').addEventListener('click', () => {
  document.getElementById('import-json-text').value = '';
  importModal.classList.add('active');
});

document.getElementById('close-import-modal-btn').addEventListener('click', () => importModal.classList.remove('active'));
document.getElementById('cancel-import-btn').addEventListener('click', () => importModal.classList.remove('active'));

// Handle Import save
document.getElementById('save-import-btn').addEventListener('click', () => {
  const jsonText = document.getElementById('import-json-text').value.trim();
  if (!jsonText) return alert('Please enter JSON text to import.');

  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed.transactions || !Array.isArray(parsed.transactions)) {
      throw new Error('Missing transactions array in JSON data.');
    }
    
    state.transactions = parsed.transactions;
    if (parsed.budgets && typeof parsed.budgets === 'object') {
      state.budgets = parsed.budgets;
    }
    
    saveState();
    importModal.classList.remove('active');
    switchView('dashboard');
    alert('Data imported successfully!');
  } catch (error) {
    alert('Import failed: ' + error.message);
  }
});

// Import File drag and drop
const fileInput = document.getElementById('import-file-input');
const browseBtn = document.getElementById('browse-file-btn');
const dropArea = document.querySelector('.file-drop-area');

browseBtn.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) handleImportFile(file);
});

dropArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropArea.style.borderColor = 'var(--primary)';
});

dropArea.addEventListener('dragleave', () => {
  dropArea.style.borderColor = 'var(--input-border)';
});

dropArea.addEventListener('drop', (e) => {
  e.preventDefault();
  dropArea.style.borderColor = 'var(--input-border)';
  const file = e.dataTransfer.files[0];
  if (file) handleImportFile(file);
});

function handleImportFile(file) {
  const reader = new FileReader();
  reader.onload = (event) => {
    document.getElementById('import-json-text').value = event.target.result;
  };
  reader.readAsText(file);
}

// Reset app data
document.getElementById('clear-data-btn').addEventListener('click', () => {
  if (confirm('Are you sure you want to reset all dashboard data? This operation is permanent!')) {
    localStorage.removeItem('aetherspend_transactions');
    localStorage.removeItem('aetherspend_budgets');
    loadState();
    switchView('dashboard');
  }
});

// 14. THEME CONTROLLER & TOGGLE
document.getElementById('theme-toggle-btn').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  saveState();

  // Recreate charts to adapt grid lines and label colors
  if (state.activeTab === 'dashboard') {
    updateDashboardCharts();
  } else if (state.activeTab === 'analytics') {
    updateAnalyticsCharts();
  }
});

// Helper: escape HTML values to avoid XSS injections
function escapeHtml(text) {
  const div = document.createElement('div');
  div.innerText = text;
  return div.innerHTML;
}

// 15. DYNAMIC CHART COMPILATION (CHART.JS)
function getThemeChartColors() {
  const isDark = state.theme === 'dark';
  return {
    text: isDark ? 'hsl(223, 14%, 70%)' : 'hsl(220, 15%, 35%)',
    grid: isDark ? 'hsla(223, 14%, 20%, 0.3)' : 'hsla(220, 15%, 85%, 0.4)',
    tooltipBg: isDark ? 'hsl(224, 71%, 8%)' : 'hsl(0, 0%, 100%)',
    tooltipBorder: isDark ? 'hsla(224, 71%, 20%, 0.6)' : 'hsla(220, 15%, 75%, 0.6)',
    tooltipText: isDark ? 'hsl(0, 0%, 96%)' : 'hsl(224, 71%, 4%)'
  };
}

function updateDashboardCharts() {
  const themeColors = getThemeChartColors();

  // A. Quick Trend Line Chart (past 6 months)
  const trendData = getPastMonthsCashFlow(6);
  const ctxTrend = document.getElementById('quickTrendChart');

  if (charts.quickTrend) charts.quickTrend.destroy();
  
  charts.quickTrend = new Chart(ctxTrend, {
    type: 'line',
    data: {
      labels: trendData.labels,
      datasets: [
        {
          label: 'Income',
          data: trendData.income,
          borderColor: 'hsl(142, 72%, 43%)',
          backgroundColor: 'hsla(142, 72%, 43%, 0.1)',
          fill: true,
          tension: 0.35,
          borderWidth: 2
        },
        {
          label: 'Expenses',
          data: trendData.expense,
          borderColor: 'hsl(350, 89%, 60%)',
          backgroundColor: 'hsla(350, 89%, 60%, 0.05)',
          fill: true,
          tension: 0.35,
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { color: themeColors.text, font: { family: 'Plus Jakarta Sans', size: 10 } }
        },
        tooltip: getChartTooltipOptions(themeColors)
      },
      scales: {
        x: { grid: { color: themeColors.grid }, ticks: { color: themeColors.text, font: { family: 'Plus Jakarta Sans', size: 10 } } },
        y: { grid: { color: themeColors.grid }, ticks: { color: themeColors.text, font: { family: 'Plus Jakarta Sans', size: 10 } } }
      }
    }
  });

  // B. Quick Category Doughnut Chart (current month)
  const categorySplit = getCategorySplitsForCurrentMonth();
  const ctxCat = document.getElementById('quickCategoryChart');

  if (charts.quickCategory) charts.quickCategory.destroy();

  if (categorySplit.values.length === 0) {
    // Show text indicator if no expense records exist
    ctxCat.style.display = 'none';
    const fallbackId = 'quick-cat-fallback';
    let fallback = document.getElementById(fallbackId);
    if (!fallback) {
      fallback = document.createElement('div');
      fallback.id = fallbackId;
      fallback.style.cssText = 'height:100%; display:flex; align-items:center; justify-content:center; font-size:0.85rem; color:var(--text-muted);';
      fallback.textContent = 'No expenses recorded this month.';
      ctxCat.parentNode.appendChild(fallback);
    }
  } else {
    ctxCat.style.display = 'block';
    const fallback = document.getElementById('quick-cat-fallback');
    if (fallback) fallback.remove();

    charts.quickCategory = new Chart(ctxCat, {
      type: 'doughnut',
      data: {
        labels: categorySplit.labels,
        datasets: [{
          data: categorySplit.values,
          backgroundColor: categorySplit.colors,
          borderWidth: state.theme === 'dark' ? 2 : 1,
          borderColor: state.theme === 'dark' ? 'hsl(224, 71%, 8%)' : 'white'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'right',
            labels: { color: themeColors.text, font: { family: 'Plus Jakarta Sans', size: 9 } }
          },
          tooltip: getChartTooltipOptions(themeColors)
        }
      }
    });
  }
}

function updateAnalyticsCharts() {
  const themeColors = getThemeChartColors();

  // A. Large Cash Flow history chart
  const trendData = getPastMonthsCashFlow(6);
  const ctxLargeTrend = document.getElementById('largeTrendChart');
  
  if (charts.largeTrend) charts.largeTrend.destroy();

  charts.largeTrend = new Chart(ctxLargeTrend, {
    type: 'bar',
    data: {
      labels: trendData.labels,
      datasets: [
        {
          label: 'Total Income',
          data: trendData.income,
          backgroundColor: 'hsla(142, 72%, 43%, 0.75)',
          borderRadius: 4
        },
        {
          label: 'Total Expenses',
          data: trendData.expense,
          backgroundColor: 'hsla(350, 89%, 60%, 0.75)',
          borderRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: themeColors.text, font: { family: 'Plus Jakarta Sans' } } },
        tooltip: getChartTooltipOptions(themeColors)
      },
      scales: {
        x: { grid: { color: themeColors.grid }, ticks: { color: themeColors.text, font: { family: 'Plus Jakarta Sans' } } },
        y: { grid: { color: themeColors.grid }, ticks: { color: themeColors.text, font: { family: 'Plus Jakarta Sans' } } }
      }
    }
  });

  // B. Large Category Share Chart
  const categorySplit = getCategorySplitsAllTime();
  const ctxLargeCat = document.getElementById('largeCategoryChart');

  if (charts.largeCategory) charts.largeCategory.destroy();

  charts.largeCategory = new Chart(ctxLargeCat, {
    type: 'polarArea',
    data: {
      labels: categorySplit.labels,
      datasets: [{
        data: categorySplit.values,
        backgroundColor: categorySplit.colors.map(c => c.replace(')', ', 0.6)').replace('hsl', 'hsla')),
        borderColor: state.theme === 'dark' ? 'hsl(224, 71%, 4%)' : 'white',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          grid: { color: themeColors.grid },
          angleLines: { color: themeColors.grid },
          ticks: { backdropColor: 'transparent', color: themeColors.text }
        }
      },
      plugins: {
        legend: { position: 'right', labels: { color: themeColors.text, font: { family: 'Plus Jakarta Sans', size: 9 } } },
        tooltip: getChartTooltipOptions(themeColors)
      }
    }
  });

  // C. Weekday Activity Chart
  const weekdayData = getWeekdaySpends();
  const ctxWeekday = document.getElementById('weekdayActivityChart');

  if (charts.weekdayActivity) charts.weekdayActivity.destroy();

  charts.weekdayActivity = new Chart(ctxWeekday, {
    type: 'line',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{
        label: 'Expense Volume (₹)',
        data: weekdayData,
        borderColor: 'hsl(263, 90%, 65%)',
        backgroundColor: 'hsla(263, 90%, 65%, 0.1)',
        tension: 0.4,
        fill: true,
        borderWidth: 3,
        pointBackgroundColor: 'hsl(263, 90%, 65%)',
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: getChartTooltipOptions(themeColors)
      },
      scales: {
        x: { grid: { color: themeColors.grid }, ticks: { color: themeColors.text, font: { family: 'Plus Jakarta Sans' } } },
        y: { grid: { color: themeColors.grid }, ticks: { color: themeColors.text, font: { family: 'Plus Jakarta Sans' } } }
      }
    }
  });
}

function getChartTooltipOptions(themeColors) {
  return {
    backgroundColor: themeColors.tooltipBg,
    titleColor: themeColors.tooltipText,
    bodyColor: themeColors.tooltipText,
    borderColor: themeColors.tooltipBorder,
    borderWidth: 1,
    padding: 10,
    titleFont: { family: 'Plus Jakarta Sans', weight: 'bold' },
    bodyFont: { family: 'Plus Jakarta Sans' }
  };
}

// Data parser: Group last N months cash flow
function getPastMonthsCashFlow(numMonths) {
  const labels = [];
  const income = [];
  const expense = [];

  const now = new Date();
  for (let i = numMonths - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthLabel = d.toLocaleString('default', { month: 'short', year: '2-digit' });
    labels.push(monthLabel);
    
    let incVal = 0;
    let expVal = 0;

    state.transactions.forEach(t => {
      const tDate = new Date(t.date + 'T00:00:00');
      if (tDate.getFullYear() === d.getFullYear() && tDate.getMonth() === d.getMonth()) {
        if (t.type === 'income') incVal += t.amount;
        else expVal += t.amount;
      }
    });

    income.push(incVal);
    expense.push(expVal);
  }

  return { labels, income, expense };
}

// Data parser: Expense shares by category for CURRENT calendar month
function getCategorySplitsForCurrentMonth() {
  const catSums = {};
  const currentMonthTxs = getCurrentMonthTransactions();

  currentMonthTxs.forEach(t => {
    if (t.type === 'expense') {
      catSums[t.category] = (catSums[t.category] || 0) + t.amount;
    }
  });

  const labels = Object.keys(catSums);
  const values = Object.values(catSums);
  const colors = labels.map(l => getCategoryMeta(l).color);

  return { labels, values, colors };
}

// Data parser: Expense shares by category for ALL TIME
function getCategorySplitsAllTime() {
  const catSums = {};
  state.transactions.forEach(t => {
    if (t.type === 'expense') {
      catSums[t.category] = (catSums[t.category] || 0) + t.amount;
    }
  });

  const labels = Object.keys(catSums);
  const values = Object.values(catSums);
  const colors = labels.map(l => getCategoryMeta(l).color);

  return { labels, values, colors };
}

// Data parser: sum expense amounts by day of the week
function getWeekdaySpends() {
  const sums = Array(7).fill(0); // index 0 = Mon, ..., 6 = Sun
  
  state.transactions.forEach(t => {
    if (t.type === 'expense') {
      const tDate = new Date(t.date + 'T00:00:00');
      let dayIndex = tDate.getDay(); // 0 = Sun, 1 = Mon, ...
      
      // Convert to 0 = Mon, ..., 6 = Sun standard
      let adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1;
      sums[adjustedIndex] += t.amount;
    }
  });

  return sums;
}

// 16. APPLICATION BOOTSTRAPPING
document.addEventListener('DOMContentLoaded', () => {
  // Load local state
  loadState();

  // Initialize tabs navigation
  initTabs();

  // Set default render view
  switchView('dashboard');
  
  // Create beautiful global scroll layout
  window.addEventListener('resize', () => {
    if (state.activeTab === 'dashboard') {
      updateDashboardCharts();
    } else if (state.activeTab === 'analytics') {
      updateAnalyticsCharts();
    }
  });
});
