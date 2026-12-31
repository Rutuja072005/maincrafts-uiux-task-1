// Icon paths for each category
const ICONS = {
  Food: 'M7 3v18M4 3v5a3 3 0 006 0V3M17 3c-4 3-4 10 0 10v8',
  Travel: 'M5 17V6a3 3 0 013-3h8a3 3 0 013 3v11zM5 11h14M8 17v3M16 17v3',
  Shopping: 'M5 8h14l-1 13H6zM9 8a3 3 0 016 0',
  Bills: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  Entertainment: 'M3 6h18v12H3zM10 9l5 3-5 3z',
  Health: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  Education: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
  Other: 'M5 12h.1M12 12h.1M19 12h.1'
};
const $ = s => document.querySelector(s);
const money = n => '₹' + n.toLocaleString('en-IN');
const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
let budget = 20000, selected = 'Food';
// Sample data. It lives in memory and resets on refresh.
const expenses = [['Food', 4650], ['Travel', 2800], ['Shopping', 3200], ['Bills', 1800]]
  .map(([category, amount]) => ({ category, amount, date: today, note: 'Sample' }));

const icon = c => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="${ICONS[c]}"/></svg>`;
const clean = s => s.replace(/[&<>"]/g, ch => `&#${ch.charCodeAt(0)};`);
const line = (c, label, value) => `<div class="card row">${icon(c)}<span style="flex:1">${label}</span><b>${value}</b></div>`;

function render() {
  const month = expenses.filter(e => e.date.slice(0, 7) === today.slice(0, 7));
  const total = month.reduce((sum, e) => sum + e.amount, 0);
  const left = budget - total;
  const totals = {};
  month.forEach(e => totals[e.category] = (totals[e.category] || 0) + e.amount);
  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);

  document.querySelectorAll('.total').forEach(el => el.textContent = money(total));
  document.querySelectorAll('.left').forEach(el => {
    el.textContent = left >= 0 ? `${money(left)} left of ${money(budget)}` : `${money(-left)} over budget`;
    el.classList.toggle('over', left < 0);
  });
  document.querySelectorAll('.used').forEach(el => {
    el.style.width = Math.min(100, total / budget * 100) + '%';
    el.style.background = left < 0 ? 'var(--red)' : 'var(--green)';
  });
  $('#percent').textContent = `${Math.round(total / budget * 100)}% of budget used`;
  $('#top').innerHTML = sorted.slice(0, 3).map(([c, v]) => line(c, c, money(v))).join('');
  $('#recent').innerHTML = expenses.slice(-3).reverse()
    .map(e => line(e.category, `${e.category}<br><small>${clean(e.note)} · ${e.date}</small>`, money(e.amount))).join('');
  $('#bars').innerHTML = sorted.map(([c, v]) =>
    `<div class="row"><span>${c}</span><b>${money(v)}</b></div><div class="track"><i style="width:${v / total * 100}%"></i></div>`).join('');
}

// Show the screen named in the URL hash
function show() {
  const id = location.hash.slice(1) || 'splash';
  document.querySelectorAll('section').forEach(s => s.classList.toggle('active', s.id === id));
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + id));
  $('nav').hidden = ['splash', 'login', 'add'].includes(id);
  $('nav').style.display = $('nav').hidden ? 'none' : 'flex';
}

$('#categories').innerHTML = Object.keys(ICONS).map(c =>
  `<button type="button" data-c="${c}" aria-pressed="${c === selected}">${icon(c)}${c}</button>`).join('');
$('#categories').onclick = e => {
  const button = e.target.closest('button');
  if (!button) return;
  selected = button.dataset.c;
  document.querySelectorAll('#categories button').forEach(b => b.setAttribute('aria-pressed', b === button));
};
$('#date').value = $('#date').max = today;
$('#loginForm').onsubmit = e => {
  e.preventDefault();
  $('#userEmail').textContent = $('#email').value;
  location.hash = 'dashboard';
};
$('#expenseForm').onsubmit = e => {
  e.preventDefault();
  expenses.push({ category: selected, amount: Number($('#amount').value), date: $('#date').value, note: $('#note').value });
  $('#amount').value = $('#note').value = '';
  render();
  location.hash = 'dashboard';
};
$('#budget').onchange = e => { if (e.target.value > 0) budget = Number(e.target.value); render(); };
$('#theme').onchange = e => document.body.classList.toggle('night', e.target.checked);
window.onhashchange = show;
render();
show();
