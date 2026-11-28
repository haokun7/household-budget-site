// HomeLedger — the pages.
//
// views.js renders every section of the site into #app: the dashboard, the
// monthly planner, the transaction list, the savings goals, the
// calculators and the guide. Each view is a function that returns HTML and
// then wires up its own controls, so every button and input on screen does
// what it says. Routing lives in main.js; this file only draws pages.

// --- Shared pieces ---------------------------------------------------------

function monthSwitcher() {
  const options = state.months
    .map((m) => '<option value="' + m.id + '"' + (m.id === currentMonth ? ' selected' : '') + '>' + escapeHtml(m.label) + '</option>')
    .join('');
  return '<label class="month-switch">Month <select id="month-select" aria-label="Choose month">' + options + '</select></label>';
}

function bindMonthSwitcher(render) {
  const select = document.getElementById('month-select');
  if (select) {
    select.addEventListener('change', () => {
      currentMonth = select.value;
      render();
    });
  }
}

function statCard(label, value, note) {
  return (
    '<div class="stat-card"><span class="stat-label">' + escapeHtml(label) + '</span>' +
    '<strong class="stat-value">' + escapeHtml(value) + '</strong>' +
    '<span class="stat-note">' + escapeHtml(note) + '</span></div>'
  );
}

function transactionRows(list) {
  if (!list.length) {
    return '<tr><td colspan="5" class="empty-row">No transactions match. Add one below, or clear the filters.</td></tr>';
  }
  return list
    .map((t) => {
      const cat = t.category === 'income' ? { label: 'Income', color: '#1d4d3b' } : categoryById(t.category);
      const sign = t.type === 'income' ? '+' : '−';
      const cls = t.type === 'income' ? 'amount in' : 'amount out';
      return (
        '<tr><td>' + escapeHtml(t.date) + '</td>' +
        '<td>' + escapeHtml(t.desc) + '</td>' +
        '<td><span class="chip" style="--chip:' + cat.color + '">' + escapeHtml(cat.label) + '</span></td>' +
        '<td class="' + cls + '">' + sign + escapeHtml(money(t.amount)) + '</td>' +
        '<td><button type="button" class="delete-btn" data-delete="' + t.id + '" aria-label="Delete ' + escapeHtml(t.desc) + '">Delete</button></td></tr>'
      );
    })
    .join('');
}

function bindDeletes(render) {
  document.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (deleteTransaction(btn.getAttribute('data-delete'))) render();
    });
  });
}

function categoryOptions(selected) {
  return state.categories
    .map((c) => '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + escapeHtml(c.label) + '</option>')
    .join('');
}

// --- Dashboard -------------------------------------------------------------

function renderDashboard() {
  const income = monthIncome(currentMonth);
  const spent = monthSpending(currentMonth);
  const left = income - spent;
  const saved = (spentByCategory(currentMonth).savings || 0);
  const rate = income > 0 ? (saved / income) * 100 : 0;
  const split = splitByKind(currentMonth);
  const spentByCat = spentByCategory(currentMonth);
  const parts = state.categories
    .filter((c) => c.id !== 'savings')
    .map((c) => ({ label: c.label, value: spentByCat[c.id] || 0, color: c.color }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value);
  const recent = monthTransactions(currentMonth).slice(-5).reverse();
  const topGoals = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 2);
  const pace = state.categories.map((c) => {
    const s = spentByCat[c.id] || 0;
    const note = s > c.budget
      ? 'Over by ' + money(s - c.budget) + ' — move money from another category or trim this week.'
      : money(c.budget - s) + ' left for the rest of the month.';
    return { label: c.label, value: s, max: c.budget, color: c.color, note };
  });

  document.getElementById('app').innerHTML =
    '<section class="page-head"><div><h1>' + escapeHtml(monthLabel(currentMonth)) + ', at a glance</h1>' +
    '<p class="lede">Income, spending and savings for ' + escapeHtml(state.household.name) + ' — ' + escapeHtml(state.household.members) + '.</p></div>' +
    monthSwitcher() + '</section>' +

    '<section class="stat-grid" aria-label="Month summary">' +
    statCard('Take-home pay', money(income), monthLabel(currentMonth)) +
    statCard('Spent so far', money(spent), 'Across ' + monthTransactions(currentMonth).filter((t) => t.type === 'expense').length + ' purchases and bills') +
    statCard('Left to spend', money(left), left >= 0 ? 'On plan — nothing overspent overall' : 'Over income — see the planner') +
    statCard('Savings rate', rate.toFixed(1) + '%', money(saved) + ' moved to savings this month') +
    '</section>' +

    '<div class="two-col">' +
    '<section class="panel"><h2>Where the money went</h2>' +
    '<div class="donut-wrap">' + donutChart(parts, spent - saved, 200) +
    '<ul class="legend">' + parts.map((p) =>
      '<li><i class="swatch" style="background:' + p.color + '"></i>' + escapeHtml(p.label) +
      '<span>' + escapeHtml(money(p.value)) + '</span></li>').join('') + '</ul></div>' +
    '<p class="panel-note">Savings transfers (' + escapeHtml(money(saved)) + ') are not spending, so they sit outside the ring. Housing is the biggest slice, as it should be.</p></section>' +

    '<section class="panel"><h2>Budget pace</h2>' + barRows(pace) +
    '<p class="panel-note"><a href="#/planner">Open the planner</a> to change any budget line.</p></section>' +
    '</div>' +

    '<div class="two-col">' +
    '<section class="panel"><h2>Latest transactions</h2>' +
    '<div class="table-wrap"><table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>' +
    transactionRows(recent) + '</tbody></table></div>' +
    '<p class="panel-note"><a href="#/transactions">See all transactions</a> — add, filter and delete them there.</p></section>' +

    '<section class="panel"><h2>Savings goals</h2>' +
    topGoals.map((g) => goalCard(g, false)).join('') +
    '<p class="panel-note"><a href="#/goals">All goals</a> · ' + escapeHtml(money(state.goals.reduce((s, g) => s + g.saved, 0))) + ' saved across ' + state.goals.length + ' goals.</p></section>' +
    '</div>' +

    '<section class="panel tip-panel"><h2>Rule of thumb</h2>' +
    '<p>Keep fixed costs under half of take-home pay. This month the household’s needs are at ' +
    (income > 0 ? ((split.needs / income) * 100).toFixed(0) : '0') + '% of income, wants at ' +
    (income > 0 ? ((split.wants / income) * 100).toFixed(0) : '0') + '%, and savings at ' +
    (income > 0 ? ((split.savings / income) * 100).toFixed(0) : '0') + '% — close to the 50/30/20 rule. ' +
    '<a href="#/calculator">Try the 50/30/20 calculator</a> with your own income.</p></section>';

  bindMonthSwitcher(renderDashboard);
  bindDeletes(renderDashboard);
}

// --- Planner ---------------------------------------------------------------

function renderPlanner() {
  const income = monthIncome(currentMonth);
  const spentByCat = spentByCategory(currentMonth);
  const budgetTotal = totalBudget();
  const unassigned = income - budgetTotal;
  const split = splitByKind(currentMonth);

  const incomeRows = state.income[currentMonth]
    .map((line, i) =>
      '<div class="form-row"><label>' + escapeHtml(line.source) + '</label>' +
      '<input type="number" min="0" step="1" value="' + line.amount + '" data-income-line="' + i + '" aria-label="' + escapeHtml(line.source) + ' amount"></div>')
    .join('');

  const budgetRows = state.categories
    .map((c) => {
      const s = spentByCat[c.id] || 0;
      const remaining = c.budget - s;
      return (
        '<tr><td><span class="chip" style="--chip:' + c.color + '">' + escapeHtml(c.label) + '</span></td>' +
        '<td><input type="number" min="0" step="1" value="' + c.budget + '" data-budget-cat="' + c.id + '" aria-label="' + escapeHtml(c.label) + ' budget"></td>' +
        '<td>' + escapeHtml(money(s)) + '</td>' +
        '<td class="' + (remaining < 0 ? 'over-text' : '') + '">' + escapeHtml(money(remaining)) + '</td></tr>'
      );
    })
    .join('');

  document.getElementById('app').innerHTML =
    '<section class="page-head"><div><h1>Monthly planner</h1>' +
    '<p class="lede">Give every dollar a job before the month starts. Change any figure — the totals update as you type.</p></div>' +
    monthSwitcher() + '</section>' +

    '<div class="two-col">' +
    '<section class="panel"><h2>Income — ' + escapeHtml(monthLabel(currentMonth)) + '</h2>' + incomeRows +
    '<p class="total-line">Total take-home pay <strong>' + escapeHtml(money(income)) + '</strong></p>' +
    '<p class="panel-note">Edit a figure and press Tab or click elsewhere; the plan saves itself.</p></section>' +

    '<section class="panel"><h2>Where it goes — the 50/30/20 split</h2>' +
    splitBar(split.needs, split.wants, split.savings, income) +
    '<p class="panel-note">The rule says about 50% needs, 30% wants, 20% savings. This month’s spending sits at ' +
    (income > 0 ? ((split.needs / income) * 100).toFixed(0) : '0') + '% needs, ' +
    (income > 0 ? ((split.wants / income) * 100).toFixed(0) : '0') + '% wants and ' +
    (income > 0 ? ((split.savings / income) * 100).toFixed(0) : '0') + '% savings.</p></section>' +
    '</div>' +

    '<section class="panel"><h2>Budget by category</h2>' +
    '<div class="table-wrap"><table class="tx-table plan-table"><thead><tr><th>Category</th><th>Planned</th><th>Spent</th><th>Remaining</th></tr></thead><tbody>' +
    budgetRows + '</tbody>' +
    '<tfoot><tr><td>Total</td><td>' + escapeHtml(money(budgetTotal)) + '</td><td>' + escapeHtml(money(monthSpending(currentMonth))) + '</td><td>' + escapeHtml(money(income - monthSpending(currentMonth))) + '</td></tr></tfoot></table></div>' +
    '<p class="total-line">Unassigned income: <strong>' + escapeHtml(money(unassigned)) + '</strong> ' +
    (unassigned === 0 ? '— every dollar has a job.' : unassigned > 0 ? '— give it a job: extra savings, or a goal.' : '— the plan spends more than the household earns. Trim a category.') +
    '</p></section>';

  bindMonthSwitcher(renderPlanner);
  document.querySelectorAll('[data-budget-cat]').forEach((input) => {
    input.addEventListener('change', () => {
      setCategoryBudget(input.getAttribute('data-budget-cat'), Number(input.value));
      renderPlanner();
    });
  });
  document.querySelectorAll('[data-income-line]').forEach((input) => {
    input.addEventListener('change', () => {
      setIncomeLine(currentMonth, Number(input.getAttribute('data-income-line')), Number(input.value));
      renderPlanner();
    });
  });
}

// --- Transactions ----------------------------------------------------------

let txFilter = { type: 'all', category: 'all', query: '' };

function renderTransactions() {
  const all = monthTransactions(currentMonth);
  const filtered = all.filter((t) => {
    if (txFilter.type !== 'all' && t.type !== txFilter.type) return false;
    if (txFilter.category !== 'all' && t.category !== txFilter.category) return false;
    if (txFilter.query && !t.desc.toLowerCase().includes(txFilter.query.toLowerCase())) return false;
    return true;
  });
  const shownSpent = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const shownIn = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  document.getElementById('app').innerHTML =
    '<section class="page-head"><div><h1>Transactions</h1>' +
    '<p class="lede">Every dollar in and out, for ' + escapeHtml(monthLabel(currentMonth)) + '. Filter the list, or add a new line below.</p></div>' +
    monthSwitcher() + '</section>' +

    '<section class="panel"><h2>Filter</h2>' +
    '<form id="tx-filter" class="filter-row">' +
    '<label>Type <select name="type"><option value="all"' + (txFilter.type === 'all' ? ' selected' : '') + '>All</option>' +
    '<option value="expense"' + (txFilter.type === 'expense' ? ' selected' : '') + '>Spending</option>' +
    '<option value="income"' + (txFilter.type === 'income' ? ' selected' : '') + '>Income</option></select></label>' +
    '<label>Category <select name="category"><option value="all">All categories</option>' +
    '<option value="income"' + (txFilter.category === 'income' ? ' selected' : '') + '>Income</option>' +
    categoryOptions(txFilter.category) + '</select></label>' +
    '<label>Search <input type="search" name="query" placeholder="e.g. HEB" value="' + escapeHtml(txFilter.query) + '"></label>' +
    '<button type="submit" class="btn">Apply filters</button>' +
    '<button type="button" class="btn ghost" id="tx-clear">Clear</button>' +
    '</form>' +
    '<p class="panel-note">Showing ' + filtered.length + ' of ' + all.length + ' lines · spending shown ' + escapeHtml(money(shownSpent)) + ' · income shown ' + escapeHtml(money(shownIn)) + '</p>' +
    '<div class="table-wrap"><table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>' +
    transactionRows(filtered) + '</tbody></table></div></section>' +

    '<section class="panel"><h2>Add a transaction</h2>' +
    '<form id="tx-add" class="add-form">' +
    '<label>Date <input type="date" name="date" value="' + currentMonth + '-26" required></label>' +
    '<label>What <input type="text" name="desc" placeholder="e.g. Trader Joe’s run" required maxlength="80"></label>' +
    '<label>Category <select name="category">' + categoryOptions('groceries') + '</select></label>' +
    '<label>Type <select name="type"><option value="expense">Spending</option><option value="income">Income</option></select></label>' +
    '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<button type="submit" class="btn">Add transaction</button>' +
    '</form>' +
    '<p class="panel-note">New lines appear in the list above and update the dashboard, planner and charts at once. They are saved in this browser.</p></section>' +

    '<p class="reset-line"><button type="button" class="btn ghost" id="tx-reset">Reset demo data</button> <span>Restores the original example figures.</span></p>';

  bindMonthSwitcher(renderTransactions);
  bindDeletes(renderTransactions);
  const filterForm = document.getElementById('tx-filter');
  filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(filterForm);
    txFilter = {
      type: String(data.get('type') || 'all'),
      category: String(data.get('category') || 'all'),
      query: String(data.get('query') || ''),
    };
    renderTransactions();
  });
  document.getElementById('tx-clear').addEventListener('click', () => {
    txFilter = { type: 'all', category: 'all', query: '' };
    renderTransactions();
  });
  document.getElementById('tx-reset').addEventListener('click', () => {
    resetDemo();
    txFilter = { type: 'all', category: 'all', query: '' };
    renderTransactions();
  });
  document.getElementById('tx-add').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const date = String(data.get('date') || currentMonth + '-26');
    addTransaction({
      month: date.slice(0, 7),
      date,
      desc: String(data.get('desc') || '').trim(),
      category: String(data.get('category') || 'other'),
      amount: Math.round(Number(data.get('amount') || 0) * 100) / 100,
      type: String(data.get('type') || 'expense'),
    });
    currentMonth = date.slice(0, 7);
    renderTransactions();
  });
}

// --- Goals -----------------------------------------------------------------

function goalCard(g, withControls) {
  const pct = Math.min((g.saved / g.target) * 100, 100);
  const controls = withControls
    ? '<form class="goal-add" data-goal-form="' + g.id + '">' +
      '<label>Add money ($) <input type="number" name="amount" min="1" step="1" placeholder="100" required></label>' +
      '<button type="submit" class="btn small">Add to goal</button>' +
      '<button type="button" class="btn ghost small" data-quick-add="' + g.id + '">+ $100</button></form>'
    : '';
  return (
    '<article class="goal-card"><div class="goal-head"><h3>' + escapeHtml(g.name) + '</h3>' +
    '<strong>' + escapeHtml(money(g.saved)) + ' <span class="goal-of">of ' + escapeHtml(money(g.target)) + '</span></strong></div>' +
    '<div class="progress-track"><div class="progress-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
    '<p class="goal-meta">' + pct.toFixed(0) + '% there · ' + escapeHtml(money(g.target - g.saved)) + ' to go</p>' +
    '<p class="goal-note">' + escapeHtml(g.note) + '</p>' + controls + '</article>'
  );
}

function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  document.getElementById('app').innerHTML =
    '<section class="page-head"><div><h1>Savings goals</h1>' +
    '<p class="lede">What the household is building toward. Add money to a goal and watch the bar move — ' +
    escapeHtml(money(totalSaved)) + ' saved toward ' + escapeHtml(money(totalTarget)) + ' in total.</p></div></section>' +

    '<div class="goal-grid">' + state.goals.map((g) => goalCard(g, true)).join('') + '</div>' +

    '<section class="panel"><h2>Start a new goal</h2>' +
    '<form id="goal-new" class="add-form">' +
    '<label>Goal name <input type="text" name="name" placeholder="e.g. Christmas fund" required maxlength="60"></label>' +
    '<label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="1000" required></label>' +
    '<button type="submit" class="btn">Add goal</button>' +
    '</form>' +
    '<p class="panel-note">A goal with a name and a number gets saved; a vague wish does not. Put the target date in the name if it helps — “Holiday by June” beats “Holiday”.</p></section>';

  document.querySelectorAll('[data-goal-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      addToGoal(form.getAttribute('data-goal-form'), amount);
      renderGoals();
    });
  });
  document.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToGoal(btn.getAttribute('data-quick-add'), 100);
      renderGoals();
    });
  });
  document.getElementById('goal-new').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    addGoal(String(data.get('name') || '').trim(), Number(data.get('target') || 0));
    renderGoals();
  });
}

// --- Calculators -----------------------------------------------------------

function renderCalculator() {
  document.getElementById('app').innerHTML =
    '<section class="page-head"><div><h1>Calculators</h1>' +
    '<p class="lede">Four quick tools. Type your own numbers — every answer updates as you type.</p></div></section>' +

    '<div class="two-col">' +
    '<section class="panel"><h2>50/30/20 split</h2>' +
    '<p class="panel-note">How should take-home pay divide? Enter monthly take-home pay.</p>' +
    '<label class="calc-label">Monthly take-home pay ($) <input type="number" id="calc-5230-income" min="0" step="10" value="6850"></label>' +
    '<div id="calc-5230-out" class="calc-out"></div></section>' +

    '<section class="panel"><h2>Emergency fund</h2>' +
    '<p class="panel-note">How much cushion does the household need? Enter essential monthly spending and the months of cover to aim for.</p>' +
    '<label class="calc-label">Essential spending per month ($) <input type="number" id="calc-ef-spend" min="0" step="10" value="3400"></label>' +
    '<label class="calc-label">Months of cover <input type="number" id="calc-ef-months" min="1" max="12" step="1" value="6"></label>' +
    '<div id="calc-ef-out" class="calc-out"></div></section>' +
    '</div>' +

    '<div class="two-col">' +
    '<section class="panel"><h2>Debt payoff</h2>' +
    '<p class="panel-note">How long until a balance is gone, and what it costs in interest?</p>' +
    '<label class="calc-label">Balance owed ($) <input type="number" id="calc-debt-bal" min="0" step="10" value="4200"></label>' +
    '<label class="calc-label">Annual rate (%) <input type="number" id="calc-debt-apr" min="0" max="40" step="0.1" value="21.9"></label>' +
    '<label class="calc-label">Monthly payment ($) <input type="number" id="calc-debt-pay" min="0" step="10" value="220"></label>' +
    '<div id="calc-debt-out" class="calc-out"></div></section>' +

    '<section class="panel"><h2>Savings growth</h2>' +
    '<p class="panel-note">What does a steady monthly deposit become?</p>' +
    '<label class="calc-label">Monthly deposit ($) <input type="number" id="calc-save-dep" min="0" step="10" value="650"></label>' +
    '<label class="calc-label">Annual return (%) <input type="number" id="calc-save-rate" min="0" max="15" step="0.1" value="4.5"></label>' +
    '<label class="calc-label">Years <input type="number" id="calc-save-years" min="1" max="40" step="1" value="5"></label>' +
    '<div id="calc-save-out" class="calc-out"></div></section>' +
    '</div>';

  const num = (id) => Number(document.getElementById(id).value || 0);

  function calc5230() {
    const income = num('calc-5230-income');
    document.getElementById('calc-5230-out').innerHTML =
      '<p><strong>Needs (50%): ' + escapeHtml(money(income * 0.5)) + '</strong> — rent, groceries, transport, bills.</p>' +
      '<p><strong>Wants (30%): ' + escapeHtml(money(income * 0.3)) + '</strong> — eating out, films, streaming.</p>' +
      '<p><strong>Savings (20%): ' + escapeHtml(money(income * 0.2)) + '</strong> — emergency fund, goals, extra debt payments.</p>';
  }
  function calcEmergency() {
    const spend = num('calc-ef-spend');
    const months = num('calc-ef-months');
    const target = spend * months;
    document.getElementById('calc-ef-out').innerHTML =
      '<p><strong>Target: ' + escapeHtml(money(target)) + '</strong></p>' +
      '<p>That is ' + months + ' months of essentials at ' + escapeHtml(money(spend)) + ' a month. The Alvarez household’s fund stands at ' +
      escapeHtml(money(state.goals.find((g) => g.id === 'g1').saved)) + ' of a ' + escapeHtml(money(12000)) + ' target.</p>';
  }
  function calcDebt() {
    const balance = num('calc-debt-bal');
    const apr = num('calc-debt-apr') / 100 / 12;
    const pay = num('calc-debt-pay');
    const out = document.getElementById('calc-debt-out');
    if (balance <= 0 || pay <= 0) {
      out.innerHTML = '<p>Enter a balance and a monthly payment to see the payoff time.</p>';
      return;
    }
    if (apr > 0 && pay <= balance * apr) {
      out.innerHTML = '<p><strong>The payment does not cover the interest.</strong> At ' + escapeHtml(money(pay)) + ' a month the balance never falls — raise the payment above ' + escapeHtml(money(balance * apr)) + ' a month.</p>';
      return;
    }
    let months = 0;
    let remaining = balance;
    let interest = 0;
    while (remaining > 0 && months < 1200) {
      const thisInterest = remaining * apr;
      interest += thisInterest;
      remaining = remaining + thisInterest - pay;
      months += 1;
    }
    out.innerHTML =
      '<p><strong>Paid off in ' + months + ' months</strong> (' + (months / 12).toFixed(1) + ' years).</p>' +
      '<p>Total interest: ' + escapeHtml(money(interest)) + ' · total paid: ' + escapeHtml(money(balance + interest)) + '.</p>';
  }
  function calcSavings() {
    const dep = num('calc-save-dep');
    const rate = num('calc-save-rate') / 100 / 12;
    const months = num('calc-save-years') * 12;
    let future = 0;
    if (rate > 0) future = dep * ((Math.pow(1 + rate, months) - 1) / rate);
    else future = dep * months;
    document.getElementById('calc-save-out').innerHTML =
      '<p><strong>Future value: ' + escapeHtml(money(future)) + '</strong></p>' +
      '<p>Deposits total ' + escapeHtml(money(dep * months)) + '; growth adds ' + escapeHtml(money(future - dep * months)) + ' over ' + num('calc-save-years') + ' years.</p>';
  }

  const fns = { 'calc-5230-income': calc5230, 'calc-ef-spend': calcEmergency, 'calc-ef-months': calcEmergency, 'calc-debt-bal': calcDebt, 'calc-debt-apr': calcDebt, 'calc-debt-pay': calcDebt, 'calc-save-dep': calcSavings, 'calc-save-rate': calcSavings, 'calc-save-years': calcSavings };
  Object.keys(fns).forEach((id) => {
    document.getElementById(id).addEventListener('input', fns[id]);
  });
  calc5230();
  calcEmergency();
  calcDebt();
  calcSavings();
}

// --- Guide -----------------------------------------------------------------

function renderGuide() {
  document.getElementById('app').innerHTML =
    '<section class="page-head"><div><h1>Budgeting guide</h1>' +
    '<p class="lede">Four methods that actually work, and the habits that keep a plan alive past January.</p></div></section>' +

    '<div class="two-col">' +
    state.methods.map((m) =>
      '<section class="panel"><h2>' + escapeHtml(m.name) + '</h2><p>' + escapeHtml(m.body) + '</p></section>').join('') +
    '</div>' +

    '<section class="panel"><h2>Six habits that make it stick</h2><ol class="tips">' +
    state.tips.map((t) => '<li>' + escapeHtml(t) + '</li>').join('') +
    '</ol></section>' +

    '<section class="panel"><h2>How this household does it</h2>' +
    '<p>The Alvarez household sits down on the first Sunday of the month, opens the <a href="#/planner">planner</a>, and checks three things: did any category go over, is the emergency fund on track, and is there unassigned income to move to a goal. The whole review takes fifteen minutes. New transactions go in on the <a href="#/transactions">transactions page</a> as they happen — a budget remembered at the end of the month is a budget already forgotten.</p></section>';
}
