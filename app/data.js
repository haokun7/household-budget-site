// HomeLedger — the household's money, held in one place.
//
// data.js owns every figure the site shows: the household, its monthly
// income, the budget per category, the transactions and the savings goals.
// Two months of real example figures are included (October and November
// 2026) so the month switcher has somewhere to go. The seed below is the
// starting point only: any change the visitor makes (a new transaction, an
// edited budget, money added to a goal) is kept in localStorage under
// "homeledger-v1" and survives a reload; "Reset demo data" restores the
// seed. Nothing is fetched from a server.

const HOMELEDGER_SEED = {
  household: {
    name: 'The Alvarez household',
    members: 'Maya, Jordan, and two children',
    home: 'A three-bedroom house in Austin, Texas',
    currency: 'USD',
  },
  months: [
    { id: '2026-10', label: 'October 2026' },
    { id: '2026-11', label: 'November 2026' },
  ],
  // Monthly take-home pay, split by earner, for each month.
  income: {
    '2026-10': [
      { source: "Maya's salary (take-home)", amount: 3900 },
      { source: "Jordan's salary (take-home)", amount: 2950 },
    ],
    '2026-11': [
      { source: "Maya's salary (take-home)", amount: 3900 },
      { source: "Jordan's salary (take-home)", amount: 2950 },
    ],
  },
  // The monthly plan: one budget line per category. "kind" sorts each
  // category into the 50/30/20 rule: needs, wants, or savings.
  categories: [
    { id: 'housing', label: 'Housing', budget: 1950, kind: 'needs', color: '#1d4d3b' },
    { id: 'groceries', label: 'Groceries', budget: 720, kind: 'needs', color: '#3a7d5d' },
    { id: 'transport', label: 'Transport', budget: 430, kind: 'needs', color: '#6a9e7f' },
    { id: 'utilities', label: 'Utilities', budget: 310, kind: 'needs', color: '#8fb8a2' },
    { id: 'dining', label: 'Dining out', budget: 280, kind: 'wants', color: '#e8a33d' },
    { id: 'entertainment', label: 'Entertainment', budget: 190, kind: 'wants', color: '#d97b2f' },
    { id: 'health', label: 'Health', budget: 240, kind: 'needs', color: '#4f8fba' },
    { id: 'clothing', label: 'Clothing', budget: 120, kind: 'wants', color: '#9b7bb8' },
    { id: 'savings', label: 'Savings', budget: 1100, kind: 'savings', color: '#b7791f' },
    { id: 'other', label: 'Other', budget: 160, kind: 'wants', color: '#94a3a8' },
  ],
  // Every transaction is a real line of the household's month: what it was,
  // when, and how much. Amounts are positive; "type" says which way the
  // money moved.
  transactions: [
    // November 2026 — income
    { id: 't101', month: '2026-11', date: '2026-11-01', desc: "Maya's salary", category: 'income', amount: 3900, type: 'income' },
    { id: 't102', month: '2026-11', date: '2026-11-01', desc: "Jordan's salary", category: 'income', amount: 2950, type: 'income' },
    // November 2026 — spending
    { id: 't103', month: '2026-11', date: '2026-11-01', desc: 'Mortgage payment', category: 'housing', amount: 1950, type: 'expense' },
    { id: 't104', month: '2026-11', date: '2026-11-02', desc: 'HEB weekly shop', category: 'groceries', amount: 186.40, type: 'expense' },
    { id: 't105', month: '2026-11', date: '2026-11-03', desc: 'Electric bill (Austin Energy)', category: 'utilities', amount: 142.18, type: 'expense' },
    { id: 't106', month: '2026-11', date: '2026-11-04', desc: 'Gas — Shell, Congress Ave', category: 'transport', amount: 48.75, type: 'expense' },
    { id: 't107', month: '2026-11', date: '2026-11-05', desc: 'School lunch money — Sofia', category: 'other', amount: 25.00, type: 'expense' },
    { id: 't108', month: '2026-11', date: '2026-11-06', desc: 'Dinner at Torchy’s Tacos', category: 'dining', amount: 54.60, type: 'expense' },
    { id: 't109', month: '2026-11', date: '2026-11-07', desc: 'HEB weekly shop', category: 'groceries', amount: 172.90, type: 'expense' },
    { id: 't110', month: '2026-11', date: '2026-11-08', desc: 'Internet (Spectrum)', category: 'utilities', amount: 89.99, type: 'expense' },
    { id: 't111', month: '2026-11', date: '2026-11-09', desc: 'Dentist check-up — Leo', category: 'health', amount: 85.00, type: 'expense' },
    { id: 't112', month: '2026-11', date: '2026-11-10', desc: 'Gas — H-E-B Fuel', category: 'transport', amount: 41.20, type: 'expense' },
    { id: 't113', month: '2026-11', date: '2026-11-11', desc: 'Kids’ shoes — Target', category: 'clothing', amount: 68.45, type: 'expense' },
    { id: 't114', month: '2026-11', date: '2026-11-12', desc: 'Water bill', category: 'utilities', amount: 64.30, type: 'expense' },
    { id: 't115', month: '2026-11', date: '2026-11-13', desc: 'Movie night — Alamo Drafthouse', category: 'entertainment', amount: 47.50, type: 'expense' },
    { id: 't116', month: '2026-11', date: '2026-11-14', desc: 'HEB weekly shop', category: 'groceries', amount: 198.25, type: 'expense' },
    { id: 't117', month: '2026-11', date: '2026-11-15', desc: 'Transfer to emergency fund', category: 'savings', amount: 650.00, type: 'expense' },
    { id: 't118', month: '2026-11', date: '2026-11-16', desc: 'Bus pass — CapMetro', category: 'transport', amount: 41.25, type: 'expense' },
    { id: 't119', month: '2026-11', date: '2026-11-17', desc: 'Pharmacy — CVS', category: 'health', amount: 32.80, type: 'expense' },
    { id: 't120', month: '2026-11', date: '2026-11-18', desc: 'Lunch with colleagues', category: 'dining', amount: 38.40, type: 'expense' },
    { id: 't121', month: '2026-11', date: '2026-11-19', desc: 'Streaming — Netflix + Spotify', category: 'entertainment', amount: 28.98, type: 'expense' },
    { id: 't122', month: '2026-11', date: '2026-11-20', desc: 'HEB weekly shop', category: 'groceries', amount: 163.55, type: 'expense' },
    { id: 't123', month: '2026-11', date: '2026-11-21', desc: 'Car insurance (monthly)', category: 'transport', amount: 132.00, type: 'expense' },
    { id: 't124', month: '2026-11', date: '2026-11-22', desc: 'Pizza night — Domino’s', category: 'dining', amount: 41.75, type: 'expense' },
    { id: 't125', month: '2026-11', date: '2026-11-23', desc: 'Transfer to holiday fund', category: 'savings', amount: 250.00, type: 'expense' },
    { id: 't126', month: '2026-11', date: '2026-11-24', desc: 'Phone bill (2 lines)', category: 'utilities', amount: 118.00, type: 'expense' },
    { id: 't127', month: '2026-11', date: '2026-11-25', desc: 'Winter coats — Old Navy', category: 'clothing', amount: 94.60, type: 'expense' },
    // October 2026 — income
    { id: 't201', month: '2026-10', date: '2026-10-01', desc: "Maya's salary", category: 'income', amount: 3900, type: 'income' },
    { id: 't202', month: '2026-10', date: '2026-10-01', desc: "Jordan's salary", category: 'income', amount: 2950, type: 'income' },
    // October 2026 — spending
    { id: 't203', month: '2026-10', date: '2026-10-01', desc: 'Mortgage payment', category: 'housing', amount: 1950, type: 'expense' },
    { id: 't204', month: '2026-10', date: '2026-10-03', desc: 'HEB weekly shop', category: 'groceries', amount: 178.30, type: 'expense' },
    { id: 't205', month: '2026-10', date: '2026-10-05', desc: 'Electric bill (Austin Energy)', category: 'utilities', amount: 168.45, type: 'expense' },
    { id: 't206', month: '2026-10', date: '2026-10-06', desc: 'Gas — Shell, Congress Ave', category: 'transport', amount: 52.10, type: 'expense' },
    { id: 't207', month: '2026-10', date: '2026-10-08', desc: 'Dinner at Home Slice Pizza', category: 'dining', amount: 62.40, type: 'expense' },
    { id: 't208', month: '2026-10', date: '2026-10-10', desc: 'HEB weekly shop', category: 'groceries', amount: 191.75, type: 'expense' },
    { id: 't209', month: '2026-10', date: '2026-10-11', desc: 'Internet (Spectrum)', category: 'utilities', amount: 89.99, type: 'expense' },
    { id: 't210', month: '2026-10', date: '2026-10-12', desc: 'Haircuts — whole family', category: 'other', amount: 78.00, type: 'expense' },
    { id: 't211', month: '2026-10', date: '2026-10-14', desc: 'Gas — H-E-B Fuel', category: 'transport', amount: 44.60, type: 'expense' },
    { id: 't212', month: '2026-10', date: '2026-10-15', desc: 'Transfer to emergency fund', category: 'savings', amount: 650.00, type: 'expense' },
    { id: 't213', month: '2026-10', date: '2026-10-17', desc: 'HEB weekly shop', category: 'groceries', amount: 169.20, type: 'expense' },
    { id: 't214', month: '2026-10', date: '2026-10-18', desc: 'Birthday gift — Sofia’s friend', category: 'other', amount: 35.00, type: 'expense' },
    { id: 't215', month: '2026-10', date: '2026-10-19', desc: 'Car insurance (monthly)', category: 'transport', amount: 132.00, type: 'expense' },
    { id: 't216', month: '2026-10', date: '2026-10-21', desc: 'Dentist — Jordan', category: 'health', amount: 120.00, type: 'expense' },
    { id: 't217', month: '2026-10', date: '2026-10-22', desc: 'Movie night — Alamo Drafthouse', category: 'entertainment', amount: 52.00, type: 'expense' },
    { id: 't218', month: '2026-10', date: '2026-10-24', desc: 'HEB weekly shop', category: 'groceries', amount: 184.55, type: 'expense' },
    { id: 't219', month: '2026-10', date: '2026-10-26', desc: 'Transfer to car fund', category: 'savings', amount: 300.00, type: 'expense' },
    { id: 't220', month: '2026-10', date: '2026-10-27', desc: 'Phone bill (2 lines)', category: 'utilities', amount: 118.00, type: 'expense' },
    { id: 't221', month: '2026-10', date: '2026-10-29', desc: 'Halloween costumes', category: 'clothing', amount: 86.30, type: 'expense' },
    { id: 't222', month: '2026-10', date: '2026-10-31', desc: 'Streaming — Netflix + Spotify', category: 'entertainment', amount: 28.98, type: 'expense' },
  ],
  // Savings goals: what the household is building toward, and how far
  // along each one is. "saved" moves when a transfer lands or the visitor
  // adds money on the Goals page.
  goals: [
    { id: 'g1', name: 'Emergency fund', target: 12000, saved: 7450, note: 'Six months of essential spending, kept in a high-yield savings account.' },
    { id: 'g2', name: 'New family car', target: 9500, saved: 3200, note: 'Replacing the 2016 sedan before next summer’s road trips.' },
    { id: 'g3', name: 'Summer holiday', target: 2800, saved: 1150, note: 'A week on the Gulf Coast in June — flights, hotel and food.' },
    { id: 'g4', name: 'Home repairs', target: 4000, saved: 860, note: 'Fixing the roof leak and repainting the kitchen.' },
  ],
  // Budgeting methods explained on the Guide page.
  methods: [
    { name: 'The 50/30/20 rule', body: 'Split take-home pay three ways: about 50% for needs (housing, groceries, transport, bills), 30% for wants (eating out, films, streaming), and 20% for savings and extra debt payments. It is a starting point, not a law — a household with high rent may run 60/25/15 and still be on track.' },
    { name: 'Zero-based budgeting', body: 'Give every dollar a job before the month starts: income minus planned spending equals zero. Nothing is left unassigned, so “leftover” money never quietly disappears into takeaway coffee. The Planner page works exactly this way.' },
    { name: 'Envelope budgeting', body: 'Put cash (or a set limit) in one envelope per flexible category — groceries, dining out, fun — and stop spending from it when it is empty. It works because the limit is visible every time you open your wallet.' },
    { name: 'Pay yourself first', body: 'Move savings out of the checking account on payday, before any spending happens. The Alvarez household sends $650 to the emergency fund and $250 to the holiday fund on the 15th and 23rd of each month, automatically.' },
  ],
  tips: [
    'Track spending for one month before setting any budget — a plan built on guesses falls apart in week two.',
    'A budget that is 10% too tight fails; a budget that is 10% too loose still works. Leave slack.',
    'Review the plan together for 15 minutes on the first Sunday of the month. Two people who agree on the numbers stick to them.',
    'One “no-spend” day a week saves most households $40–$60 a month without feeling like a sacrifice.',
    'Compare prices per unit (per ounce, per roll) rather than per pack — the bigger box is not always cheaper.',
    'When a category goes over, move money from another category the same day. A budget that never adjusts is a budget that gets abandoned.',
  ],
};

// --- State: the seed plus the visitor's changes, kept in localStorage. ---

const STORE_KEY = 'homeledger-v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return structuredClone(HOMELEDGER_SEED);
    const saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.transactions) || !Array.isArray(saved.categories)) {
      return structuredClone(HOMELEDGER_SEED);
    }
    return saved;
  } catch {
    return structuredClone(HOMELEDGER_SEED);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the site still works for this visit.
  }
}

const state = loadState();

// The month currently on screen; the switcher on each page changes it.
let currentMonth = '2026-11';

// --- Small helpers the views share. ---

function money(amount) {
  const sign = amount < 0 ? '−' : '';
  return sign + '$' + Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function moneyShort(amount) {
  return '$' + Math.round(amount).toLocaleString('en-US');
}

function categoryById(id) {
  return state.categories.find((c) => c.id === id) || { id, label: id, budget: 0, kind: 'wants', color: '#94a3a8' };
}

function monthLabel(id) {
  const m = state.months.find((x) => x.id === id);
  return m ? m.label : id;
}

function monthIncome(monthId) {
  return state.income[monthId].reduce((sum, line) => sum + line.amount, 0);
}

function monthTransactions(monthId) {
  return state.transactions
    .filter((t) => t.month === monthId)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

function monthSpending(monthId) {
  return monthTransactions(monthId)
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}

function spentByCategory(monthId) {
  const out = {};
  for (const t of monthTransactions(monthId)) {
    if (t.type !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

function totalBudget() {
  return state.categories.reduce((sum, c) => sum + c.budget, 0);
}

function splitByKind(monthId) {
  const spent = spentByCategory(monthId);
  const out = { needs: 0, wants: 0, savings: 0 };
  for (const c of state.categories) {
    out[c.kind] += spent[c.id] || 0;
  }
  return out;
}

// --- Mutations: every change goes through one of these, then saveState. ---

function addTransaction(tx) {
  const id = 'u' + Date.now().toString(36);
  state.transactions.push({ id, ...tx });
  saveState();
  return id;
}

function deleteTransaction(id) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i !== -1) {
    state.transactions.splice(i, 1);
    saveState();
    return true;
  }
  return false;
}

function setCategoryBudget(id, amount) {
  const c = state.categories.find((x) => x.id === id);
  if (c && Number.isFinite(amount) && amount >= 0) {
    c.budget = Math.round(amount * 100) / 100;
    saveState();
  }
}

function setIncomeLine(monthId, index, amount) {
  const line = state.income[monthId] && state.income[monthId][index];
  if (line && Number.isFinite(amount) && amount >= 0) {
    line.amount = Math.round(amount * 100) / 100;
    saveState();
  }
}

function addToGoal(id, amount) {
  const g = state.goals.find((x) => x.id === id);
  if (g && Number.isFinite(amount) && amount > 0) {
    g.saved = Math.min(g.target, Math.round((g.saved + amount) * 100) / 100);
    saveState();
  }
}

function addGoal(name, target) {
  const id = 'g' + Date.now().toString(36);
  state.goals.push({ id, name, target, saved: 0, note: 'A new goal, started this month.' });
  saveState();
  return id;
}

function resetDemo() {
  const fresh = structuredClone(HOMELEDGER_SEED);
  state.household = fresh.household;
  state.months = fresh.months;
  state.income = fresh.income;
  state.categories = fresh.categories;
  state.transactions = fresh.transactions;
  state.goals = fresh.goals;
  state.methods = fresh.methods;
  state.tips = fresh.tips;
  saveState();
}
