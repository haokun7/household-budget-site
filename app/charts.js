// HomeLedger — charts, drawn as inline SVG, no library.
//
// charts.js turns numbers into pictures: a donut that shows where the
// month's spending went, and horizontal bars that compare what was planned
// against what was spent. Everything here is plain arithmetic over the
// figures data.js already holds, so the pictures always match the tables.

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// A donut: one ring per category, sized by its share of total spending.
// "parts" is [{label, value, color}]; the centre shows the total.
function donutChart(parts, total, size) {
  const r = 80;
  const circ = 2 * Math.PI * r;
  const cx = 100;
  const cy = 100;
  let offset = 0;
  const rings = parts
    .filter((p) => p.value > 0)
    .map((p) => {
      const frac = p.value / total;
      const len = Math.max(frac * circ - 2, 0.5);
      const ring =
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + p.color +
        '" stroke-width="26" stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) +
        '" stroke-dashoffset="' + (-offset).toFixed(2) + '" />';
      offset += frac * circ;
      return ring;
    })
    .join('');
  const view = size || 200;
  return (
    '<svg class="donut" viewBox="0 0 200 200" width="' + view + '" height="' + view +
    '" role="img" aria-label="Spending by category, total ' + escapeHtml(money(total)) + '">' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#eee7d8" stroke-width="26" />' +
    rings +
    '<text x="100" y="96" text-anchor="middle" class="donut-total">' + escapeHtml(moneyShort(total)) + '</text>' +
    '<text x="100" y="116" text-anchor="middle" class="donut-caption">spent</text>' +
    '</svg>'
  );
}

// Horizontal bars: each row is {label, value, max, color, note}. The bar
// length is value / max, so rows share one scale and compare at a glance.
function barRows(rows) {
  return rows
    .map((row) => {
      const pct = row.max > 0 ? Math.min((row.value / row.max) * 100, 100) : 0;
      const over = row.value > row.max;
      return (
        '<div class="bar-row">' +
        '<div class="bar-head"><span>' + escapeHtml(row.label) + '</span>' +
        '<span class="bar-figures">' + escapeHtml(money(row.value)) + ' of ' + escapeHtml(money(row.max)) + '</span></div>' +
        '<div class="bar-track"><div class="bar-fill' + (over ? ' over' : '') + '" style="width:' + pct.toFixed(1) + '%;background:' + row.color + '"></div></div>' +
        '<div class="bar-note">' + escapeHtml(row.note) + '</div>' +
        '</div>'
      );
    })
    .join('');
}

// A simple three-way split bar for the 50/30/20 rule: needs, wants, savings.
function splitBar(needs, wants, savings, total) {
  const pct = (v) => (total > 0 ? (v / total) * 100 : 0);
  return (
    '<div class="split-bar" role="img" aria-label="Needs ' + pct(needs).toFixed(0) + ' percent, wants ' + pct(wants).toFixed(0) + ' percent, savings ' + pct(savings).toFixed(0) + ' percent">' +
    '<div class="split-seg needs" style="width:' + pct(needs).toFixed(1) + '%"></div>' +
    '<div class="split-seg wants" style="width:' + pct(wants).toFixed(1) + '%"></div>' +
    '<div class="split-seg savings" style="width:' + pct(savings).toFixed(1) + '%"></div>' +
    '</div>' +
    '<div class="split-legend">' +
    '<span><i class="swatch needs"></i>Needs ' + escapeHtml(money(needs)) + ' · ' + pct(needs).toFixed(0) + '%</span>' +
    '<span><i class="swatch wants"></i>Wants ' + escapeHtml(money(wants)) + ' · ' + pct(wants).toFixed(0) + '%</span>' +
    '<span><i class="swatch savings"></i>Savings ' + escapeHtml(money(savings)) + ' · ' + pct(savings).toFixed(0) + '%</span>' +
    '</div>'
  );
}
