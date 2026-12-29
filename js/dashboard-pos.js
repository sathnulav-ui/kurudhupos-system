    // ======================== NAVIGATION ========================
    const PROTECTED_TABS = ['dashboard', 'reports', 'credits', 'expenses', 'suppliers'];
    function switchTab(tab) {
      if (state.pinLocked && state.ownerPin && PROTECTED_TABS.includes(tab)) {
        openPinUnlockModal(() => switchTab(tab));
        return;
      }
      currentTab = tab;
      document.querySelectorAll('main > section').forEach(sec => sec.classList.add('hidden'));
      const activeSec = document.getElementById(`view-${tab}`);
      if (activeSec) activeSec.classList.remove('hidden');

      document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
      });

      // Fullscreen mode when POS is active (hide sidebar + main header)
      const sidebar = document.getElementById('sidebar');
      const mainHeader = document.getElementById('main-header');
      const mainContainer = document.getElementById('main-container');
      if (tab === 'pos') {
        sidebar.classList.add('hidden');
        mainHeader.classList.add('hidden');
        mainContainer.className = 'flex-1 p-2.5 sm:p-4 max-w-none w-full mx-auto';
      } else {
        sidebar.classList.remove('hidden');
        mainHeader.classList.remove('hidden');
        mainContainer.className = 'flex-1 p-4 lg:p-7 max-w-[1440px] w-full mx-auto';
      }

      // Close mobile drawer
      sidebar.classList.add('-translate-x-full');
      document.getElementById('sidebar-backdrop').classList.add('hidden');

      updatePageHeader();
      renderCurrentView();
    }

    function renderCurrentView() {
      updateSidebarSummary();
      if (currentTab === 'dashboard') renderDashboard();
      else if (currentTab === 'pos') renderPOS();
      else if (currentTab === 'purchase') renderPurchaseForm();
      else if (currentTab === 'stock') renderStockTable();
      else if (currentTab === 'credits') renderCreditsView();
      else if (currentTab === 'suppliers') renderSuppliersView();
      else if (currentTab === 'customers') renderCustomersView();
      else if (currentTab === 'expenses') renderExpensesView();
      else if (currentTab === 'finance') renderFinanceView();
      else if (currentTab === 'admin') renderAdminView();
      else if (currentTab === 'advanced') renderAdvancedToolsView();
      else if (currentTab === 'reports') renderReportsView();
      if (window.lucide) lucide.createIcons();
    }

    // ======================== 1. DASHBOARD RENDER ========================
    function renderDashboard() {
      const m = computeMetrics();

      document.getElementById('kpi-stock-kg').textContent = `${fmtNum(m.stockKg)} kg`;
      document.getElementById('kpi-stock-pkt').textContent = `${fmtNum(m.stockPkt, 0)} pkt`;
      document.getElementById('kpi-low-stock-note').textContent = m.lowStockCount > 0
        ? (state.lang === 'si' ? `අඩු තොග අයිතම: ${m.lowStockCount}` : `${m.lowStockCount} low-stock items`)
        : (state.lang === 'si' ? 'සියලු තොග සාමාන්‍යයි' : 'All grades healthy');

      const profitEl = document.getElementById('kpi-profit-val');
      const profitWrap = document.getElementById('kpi-profit-icon-wrap');
      const profitVal = m.netCashProfit;
      profitEl.textContent = (profitVal >= 0 ? '+' : '') + fmtRs(profitVal);
      if (profitVal >= 0) {
        profitEl.className = 'text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums';
        profitWrap.className = 'w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/25';
      } else {
        profitEl.className = 'text-xl font-bold text-rose-600 dark:text-rose-400 tabular-nums';
        profitWrap.className = 'w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 text-white flex items-center justify-center shadow-md shadow-rose-500/25';
      }
      document.getElementById('kpi-profit-margin').textContent = state.lang === 'si'
        ? `ලාභ ප්‍රතිශතය: ${m.margin.toFixed(1)}%`
        : `${m.margin.toFixed(1)}% gross margin`;

      document.getElementById('kpi-paid-suppliers').textContent = fmtRs(m.paidSuppliers);
      document.getElementById('kpi-supplier-owed-note').textContent = state.lang === 'si'
        ? `ගෙවීමට ඇත: ${fmtRs(m.pendingSupplierPay)}`
        : `Pending: ${fmtRs(m.pendingSupplierPay)}`;

      document.getElementById('kpi-received-shops').textContent = fmtRs(m.receivedShops);
      document.getElementById('kpi-sales-total-note').textContent = state.lang === 'si'
        ? `මුළු බිල්: ${fmtRs(m.totalSalesBilled)}`
        : `Total billed: ${fmtRs(m.totalSalesBilled)}`;

      document.getElementById('kpi-unpaid-credit').textContent = fmtRs(m.unpaidShopCredit);
      const today = todayISO();
      const todayTx = state.transactions.filter(tx => tx.date === today);
      const todayExp = (state.expenses || []).filter(e => e.date === today).reduce((s, e) => s + (Number(e.amount) || 0), 0);
      const tIn = todayTx.filter(tx => tx.type === 'sale' || tx.type === 'payment_in').reduce((s, tx) => s + tx.paid, 0);
      const tOut = todayTx.filter(tx => tx.type === 'purchase' || tx.type === 'payment_out').reduce((s, tx) => s + tx.paid, 0);
      const tSales = todayTx.filter(tx => tx.type === 'sale').reduce((s, tx) => s + tx.total, 0);
      const tPnl = tIn - tOut - todayExp;
      const advPnlEl = document.getElementById('adv-today-pnl');
      if (advPnlEl) {
        advPnlEl.textContent = (tPnl >= 0 ? '+' : '') + fmtRs(tPnl);
        document.getElementById('adv-today-sales').textContent = `Today Sales: ${fmtRs(tSales)}`;
        const monthTx = state.transactions.filter(tx => tx.type === 'sale' && isWithinDateFilter(tx.date, 'month'));
        const mSales = monthTx.reduce((s, tx) => s + tx.total, 0);
        document.getElementById('adv-monthly-sales').textContent = fmtRs(mSales);
        document.getElementById('adv-monthly-count').textContent = `${monthTx.length} invoice(s)`;
        const score = {};
        state.products.forEach(p => { score[p.name] = 0; });
        state.transactions.filter(tx => tx.type === 'sale').forEach(tx => {
          state.products.forEach(p => {
            if (tx.details.includes(p.name) || (p.nameSi && tx.details.includes(p.nameSi))) score[p.name] += tx.total;
          });
        });
        const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
        document.getElementById('adv-best-grade').textContent = best && best[1] > 0 ? best[0] : (state.products[0] ? prodName(state.products[0]) : '-');
        document.getElementById('adv-best-grade-sub').textContent = best && best[1] > 0 ? `Sales: ${fmtRs(best[1])}` : 'No sales yet';
        const lowItems = state.products.filter(p => p.stock <= p.minStock);
        document.getElementById('adv-low-alert-val').textContent = `${lowItems.length} Item${lowItems.length === 1 ? '' : 's'}`;
        document.getElementById('adv-low-alert-sub').textContent = lowItems.length > 0 ? lowItems.map(p => prodName(p)).join(', ') : 'All stock healthy';
      }
      document.getElementById('kpi-overdue-count').textContent = state.lang === 'si'
        ? `කඩවල් ${m.shopsWithDue} කින් අයකරගත යුතුයි`
        : `${m.shopsWithDue} shop(s) owe money`;

      // Unpaid Credit List
      const creditList = document.getElementById('dashboard-credit-list');
      const owingShops = state.customers.filter(c => c.balance > 0).sort((a, b) => b.balance - a.balance);
      if (owingShops.length === 0) {
        creditList.innerHTML = `<div class="p-6 text-center text-xs text-stone-400">${t('noDueMsg')}</div>`;
      } else {
        creditList.innerHTML = owingShops.slice(0, 5).map(c => `
          <div class="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-stone-50/70 dark:hover:bg-espresso-800/50 transition-colors">
            <div class="min-w-0">
              <div class="font-semibold text-xs text-stone-900 dark:text-white truncate">${c.name}</div>
              <div class="text-[11px] text-stone-500 dark:text-stone-400 truncate">${c.town} • ${c.phone}</div>
            </div>
            <div class="flex items-center gap-3 shrink-0">
              <div class="text-right">
                <div class="text-xs font-bold text-rose-600 dark:text-rose-400 tabular-nums">${fmtRs(c.balance)}</div>
                <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">${state.lang === 'si' ? 'ණය' : 'DUE'}</span>
              </div>
              <button onclick="sendWaReminder('${c.id}')" title="WhatsApp Reminder" class="p-1.5 rounded-xl bg-green-500 hover:bg-green-600 text-white shadow-xs">
                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="openSettleModal('customer', '${c.id}')" class="btn-vivid-emerald px-3 py-1.5 rounded-xl text-[11px] font-bold">
                ${t('settleBtn')}
              </button>
            </div>
          </div>
        `).join('');
      }

      // Recent Transactions List
      const recentList = document.getElementById('dashboard-recent-list');
      const recents = [...state.transactions].reverse().slice(0, 5);
      recentList.innerHTML = recents.map(tx => {
        const isIn = tx.type === 'sale' || tx.type === 'payment_in';
        const badgeColor = isIn
          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
          : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
        const labelMap = {
          sale: state.lang === 'si' ? 'විකුණුම' : 'Sale',
          purchase: state.lang === 'si' ? 'මිලදී ගැනීම' : 'Buy',
          payment_in: state.lang === 'si' ? 'ණය ලැබීම' : 'Collected',
          payment_out: state.lang === 'si' ? 'ගෙවීම' : 'Paid Sup.'
        };
        return `
          <div class="px-5 py-3 flex items-center justify-between gap-3 hover:bg-stone-50/70 dark:hover:bg-espresso-800/50 transition-colors">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="text-[10px] font-bold px-1.5 py-0.5 rounded ${badgeColor}">${labelMap[tx.type] || tx.type}</span>
                <span class="font-semibold text-xs text-stone-900 dark:text-white truncate">${tx.partyName}</span>
              </div>
              <div class="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">${tx.date} • ${tx.details}</div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-xs font-bold tabular-nums ${isIn ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-800 dark:text-stone-200'}">
                ${isIn ? '+' : '-'}${fmtRs(tx.paid)}
              </div>
              ${tx.due > 0 ? `<div class="text-[10px] text-rose-500 font-semibold tabular-nums">${state.lang === 'si' ? 'හිඟ' : 'Due'}: ${fmtRs(tx.due)}</div>` : ''}
            </div>
          </div>
        `;
      }).join('');

      // Mini Stock List under Doughnut
      document.getElementById('stock-mini-list').innerHTML = state.products.slice(0, 4).map(p => `
        <div class="flex items-center justify-between">
          <span class="text-stone-600 dark:text-stone-300 truncate pr-2">${prodName(p)}</span>
          <span class="font-bold tabular-nums ${p.stock <= p.minStock ? 'text-rose-500' : 'text-stone-900 dark:text-white'}">
            ${fmtNum(p.stock)} ${p.unit}
          </span>
        </div>
      `).join('');

      renderCharts();
    }

    function renderCharts() {
      const isDark = state.theme === 'dark';
      const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
      const textColor = isDark ? '#A8A29E' : '#78716C';

      // Aggregate by date
      const datesSet = new Set(state.transactions.map(tx => tx.date));
      const dates = [...datesSet].sort().slice(-7);
      const salesArr = dates.map(dt =>
        state.transactions.filter(tx => tx.date === dt && (tx.type === 'sale' || tx.type === 'payment_in')).reduce((s, tx) => s + tx.paid, 0)
      );
      const purArr = dates.map(dt =>
        state.transactions.filter(tx => tx.date === dt && (tx.type === 'purchase' || tx.type === 'payment_out')).reduce((s, tx) => s + tx.paid, 0)
      );
      const netArr = dates.map((_, i) => salesArr[i] - purArr[i]);

      if (pnlChartInstance) pnlChartInstance.destroy();
      const pnlCtx = document.getElementById('pnlChart').getContext('2d');
      pnlChartInstance = new Chart(pnlCtx, {
        type: 'bar',
        data: {
          labels: dates.map(d => d.slice(5)),
          datasets: [
            {
              label: t('legendIncome'),
              data: salesArr,
              backgroundColor: '#9A4A1C',
              borderRadius: 6,
              barPercentage: 0.7,
            },
            {
              label: t('legendExpense'),
              data: purArr,
              backgroundColor: isDark ? '#57534E' : '#A8A29E',
              borderRadius: 6,
              barPercentage: 0.7,
            },
            {
              type: 'line',
              label: t('legendProfit'),
              data: netArr,
              borderColor: '#10B981',
              backgroundColor: '#10B981',
              tension: 0.35,
              pointRadius: 3,
              borderWidth: 2,
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: Rs. ${Math.round(ctx.raw).toLocaleString()}`
              }
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: textColor, font: { size: 11 } } },
            y: {
              grid: { color: gridColor },
              ticks: {
                color: textColor,
                font: { size: 11 },
                callback: (v) => v >= 1000 ? (v / 1000) + 'k' : v
              }
            }
          }
        }
      });

      // Stock Chart (Doughnut by KG vs Packets value share)
      if (stockChartInstance) stockChartInstance.destroy();
      const stockCtx = document.getElementById('stockChart').getContext('2d');
      const labels = state.products.map(p => prodName(p));
      const values = state.products.map(p => p.stock * p.buyRate);
      stockChartInstance = new Chart(stockCtx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data: values,
            backgroundColor: ['#9A4A1C', '#C26A2E', '#D98B4E', '#EBB881', '#10B981', '#0D9488', '#F59E0B'],
            borderWidth: 0,
            hoverOffset: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '66%',
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const p = state.products[ctx.dataIndex];
                  return ` ${fmtNum(p.stock)} ${p.unit} (${fmtRs(ctx.raw)})`;
                }
              }
            }
          }
        }
      });
    }

    // ======================== 2. POS TERMINAL ========================
    const CARD_PALETTES = [
      { bar: 'from-amber-400 to-orange-500', bg: 'bg-amber-50/60 dark:bg-amber-950/25', badge: 'bg-amber-200/80 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200', price: 'text-amber-700 dark:text-amber-300', ring: 'hover:border-amber-400' },
      { bar: 'from-cinnamon-500 to-orange-600', bg: 'bg-orange-50/60 dark:bg-orange-950/25', badge: 'bg-orange-200/80 text-orange-900 dark:bg-orange-900/50 dark:text-orange-200', price: 'text-cinnamon-700 dark:text-orange-300', ring: 'hover:border-orange-400' },
      { bar: 'from-rose-400 to-orange-400', bg: 'bg-rose-50/50 dark:bg-rose-950/25', badge: 'bg-rose-200/80 text-rose-900 dark:bg-rose-900/50 dark:text-rose-200', price: 'text-rose-700 dark:text-rose-300', ring: 'hover:border-rose-400' },
      { bar: 'from-emerald-400 to-teal-500', bg: 'bg-emerald-50/60 dark:bg-emerald-950/25', badge: 'bg-emerald-200/80 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200', price: 'text-emerald-700 dark:text-emerald-300', ring: 'hover:border-emerald-400' },
      { bar: 'from-teal-400 to-cyan-500', bg: 'bg-teal-50/60 dark:bg-teal-950/25', badge: 'bg-teal-200/80 text-teal-900 dark:bg-teal-900/50 dark:text-teal-200', price: 'text-teal-700 dark:text-teal-300', ring: 'hover:border-teal-400' },
      { bar: 'from-violet-400 to-purple-500', bg: 'bg-violet-50/60 dark:bg-violet-950/25', badge: 'bg-violet-200/80 text-violet-900 dark:bg-violet-900/50 dark:text-violet-200', price: 'text-violet-700 dark:text-violet-300', ring: 'hover:border-violet-400' },
      { bar: 'from-sky-400 to-blue-500', bg: 'bg-sky-50/60 dark:bg-sky-950/25', badge: 'bg-sky-200/80 text-sky-900 dark:bg-sky-900/50 dark:text-sky-200', price: 'text-sky-700 dark:text-sky-300', ring: 'hover:border-sky-400' },
    ];

    function renderPOS() {
      // Customer dropdown
      const sel = document.getElementById('pos-customer-select');
      const prevVal = sel.value;
      sel.innerHTML = state.customers.map(c =>
        `<option value="${c.id}">${c.name} (${c.town})${c.balance > 0 ? ' — Due: ' + fmtRs(c.balance) : ''}</option>`
      ).join('');
      if (prevVal && state.customers.some(c => c.id === prevVal)) sel.value = prevVal;

      // Filter pills
      document.querySelectorAll('.pos-filter').forEach(btn => {
        const active = btn.dataset.filter === posFilter;
        const activeStyle = btn.dataset.filter === 'pkt'
          ? 'bg-gradient-to-r from-teal-600 to-emerald-500 text-white shadow-xs'
          : btn.dataset.filter === 'kg'
          ? 'bg-gradient-to-r from-amber-600 to-orange-500 text-white shadow-xs'
          : 'bg-gradient-to-r from-cinnamon-600 to-amber-500 text-white shadow-xs';
        btn.className = active
          ? `pos-filter px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${activeStyle}`
          : 'pos-filter px-3 py-1.5 rounded-xl text-[11px] font-bold bg-stone-100 dark:bg-espresso-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-espresso-700 transition-all';
      });

      const q = document.getElementById('pos-search-input').value.trim().toLowerCase();
      const filtered = state.products.filter(p => {
        if (posFilter !== 'all' && p.unit !== posFilter) return false;
        if (q && !p.name.toLowerCase().includes(q) && !(p.nameSi || '').toLowerCase().includes(q)) return false;
        return true;
      });

      const grid = document.getElementById('pos-product-grid');
      grid.innerHTML = filtered.map((p, idx) => {
        const low = p.stock <= p.minStock;
        const out = p.stock <= 0;
        const pal = CARD_PALETTES[idx % CARD_PALETTES.length];
        return `
          <button onclick="addToCart('${p.id}')" ${out ? 'disabled' : ''} class="group text-left ${pal.bg} rounded-xl border border-stone-200/80 dark:border-espresso-700 ${pal.ring} hover:shadow-md active:scale-[0.97] transition-all disabled:opacity-40 overflow-hidden flex flex-col justify-between">
            <div class="h-1.5 w-full bg-gradient-to-r ${pal.bar}"></div>
            <div class="p-2.5 flex-1 flex flex-col justify-between gap-2 w-full">
              <div class="flex items-start justify-between gap-1">
                <span class="inline-block text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${pal.badge}">${p.unit === 'kg' ? 'KG' : 'PKT'}</span>
                <span class="text-[10px] font-bold tabular-nums ${low ? 'text-rose-600 dark:text-rose-400' : 'text-stone-500 dark:text-stone-400'}">${fmtNum(p.stock)} ${p.unit}</span>
              </div>
              <div class="font-bold text-xs text-stone-900 dark:text-white leading-snug line-clamp-2">${prodName(p)}</div>
              <div class="flex items-center justify-between pt-1.5 border-t border-black/5 dark:border-white/5">
                <span class="text-xs font-extrabold ${pal.price} tabular-nums">${fmtRs(p.sellRate)}</span>
                <span class="w-5 h-5 rounded-md bg-white/80 dark:bg-espresso-800 text-stone-700 dark:text-stone-200 flex items-center justify-center text-xs font-bold shadow-xs group-hover:scale-110 transition-transform">+</span>
              </div>
            </div>
          </button>
        `;
      }).join('');

      renderCart();
    }

    window.addToCart = function(productId) {
      const p = state.products.find(x => x.id === productId);
      if (!p || p.stock <= 0) return;
      const existing = posCart.find(i => i.productId === productId);
      const step = p.unit === 'kg' ? 1 : 5;
      if (existing) {
        if (existing.qty + step <= p.stock) existing.qty = Number((existing.qty + step).toFixed(2));
        else existing.qty = p.stock;
      } else {
        posCart.push({ productId, name: prodName(p), unit: p.unit, qty: Math.min(step, p.stock), rate: p.sellRate });
      }
      renderCart();
    };

    window.updateCartQty = function(productId, val) {
      const p = state.products.find(x => x.id === productId);
      const item = posCart.find(i => i.productId === productId);
      if (!p || !item) return;
      const num = Math.max(0, Math.min(p.stock, Number(val) || 0));
      item.qty = num;
      const lineEl = document.getElementById(`cart-line-${productId}`);
      if (lineEl) lineEl.textContent = fmtRs(item.qty * item.rate);
      updateCartTotals(true);
    };

    window.updateCartKgG = function(productId) {
      const p = state.products.find(x => x.id === productId);
      const item = posCart.find(i => i.productId === productId);
      if (!p || !item) return;
      const kgEl = document.getElementById(`cart-kg-${productId}`);
      const gEl = document.getElementById(`cart-g-${productId}`);
      let kg = Math.max(0, Math.floor(Number(kgEl ? kgEl.value : 0) || 0));
      let g = Math.max(0, Math.floor(Number(gEl ? gEl.value : 0) || 0));
      if (g >= 1000) {
        kg += Math.floor(g / 1000);
        g = g % 1000;
        if (kgEl) kgEl.value = kg;
        if (gEl) gEl.value = g;
      }
      let totalKg = kg + g / 1000;
      if (totalKg > p.stock) {
        totalKg = p.stock;
        const maxGrams = Math.round(p.stock * 1000);
        if (kgEl) kgEl.value = Math.floor(maxGrams / 1000);
        if (gEl) gEl.value = maxGrams % 1000;
        toast(state.lang === 'si' ? `තොගයේ ඇත්තේ ${fmtWeight(p.stock, 'kg')} පමණයි` : `Only ${fmtWeight(p.stock, 'kg')} in stock`, 'warning');
      }
      item.qty = Number(totalKg.toFixed(3));
      const lineEl = document.getElementById(`cart-line-${productId}`);
      if (lineEl) lineEl.textContent = fmtRs(item.qty * item.rate);
      updateCartTotals(true);
    };

    window.removeCartItem = function(productId) {
      posCart = posCart.filter(i => i.productId !== productId);
      renderCart();
    };

    function renderCart() {
      const container = document.getElementById('pos-cart-items');
      if (posCart.length === 0) {
        container.innerHTML = `<div class="py-8 text-center text-xs text-stone-400 border border-dashed border-stone-200 dark:border-espresso-700 rounded-xl px-4">${t('emptyCart')}</div>`;
      } else {
        container.innerHTML = posCart.map(item => {
          const p = state.products.find(x => x.id === item.productId);
          if (item.unit === 'kg') {
            const totalGrams = Math.round((Number(item.qty) || 0) * 1000);
            const kgVal = Math.floor(totalGrams / 1000);
            const gVal = totalGrams % 1000;
            return `
              <div class="p-3 rounded-xl bg-amber-50/50 dark:bg-espresso-800/80 border border-amber-200/60 dark:border-espresso-700 border-l-4 border-l-cinnamon-500 space-y-2 text-xs">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0 flex-1">
                    <div class="font-semibold text-stone-900 dark:text-white truncate">${p ? prodName(p) : item.name}</div>
                    <div class="text-[11px] text-stone-500 tabular-nums">${fmtRs(item.rate)} / kg</div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span id="cart-line-${item.productId}" class="font-bold text-cinnamon-600 dark:text-cinnamon-300 tabular-nums">${fmtRs(item.qty * item.rate)}</span>
                    <button onclick="removeCartItem('${item.productId}')" class="p-1 text-stone-400 hover:text-rose-500">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-1.5">
                  <div class="relative">
                    <input id="cart-kg-${item.productId}" type="number" step="1" min="0" value="${kgVal}" oninput="updateCartKgG('${item.productId}')" class="w-full pl-2 pr-7 py-1 rounded-lg border border-stone-200 dark:border-espresso-700 bg-white dark:bg-espresso-900 font-bold tabular-nums text-xs" />
                    <span class="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-stone-400">kg</span>
                  </div>
                  <div class="relative">
                    <input id="cart-g-${item.productId}" type="number" step="50" min="0" max="999" value="${gVal}" oninput="updateCartKgG('${item.productId}')" class="w-full pl-2 pr-5 py-1 rounded-lg border border-stone-200 dark:border-espresso-700 bg-white dark:bg-espresso-900 font-bold tabular-nums text-xs" />
                    <span class="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-stone-400">g</span>
                  </div>
                </div>
              </div>
            `;
          }
          return `
            <div class="p-3 rounded-xl bg-teal-50/50 dark:bg-espresso-800/80 border border-teal-200/60 dark:border-espresso-700 border-l-4 border-l-teal-500 flex items-center justify-between gap-2 text-xs">
              <div class="min-w-0 flex-1">
                <div class="font-semibold text-stone-900 dark:text-white truncate">${p ? prodName(p) : item.name}</div>
                <div class="text-[11px] text-stone-500 tabular-nums">${fmtRs(item.rate)} / ${item.unit} • <span id="cart-line-${item.productId}" class="font-semibold text-cinnamon-600 dark:text-cinnamon-300">${fmtRs(item.qty * item.rate)}</span></div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <input type="number" step="1" min="0" max="${p ? p.stock : 999}" value="${item.qty}" oninput="updateCartQty('${item.productId}', this.value)" class="w-16 text-center px-1.5 py-1 rounded-lg border border-stone-200 dark:border-espresso-700 bg-white dark:bg-espresso-900 font-bold tabular-nums" />
                <span class="text-[10px] font-semibold text-stone-400 w-6">${item.unit}</span>
                <button onclick="removeCartItem('${item.productId}')" class="p-1 text-stone-400 hover:text-rose-500">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </div>
          `;
        }).join('');
        if (window.lucide) lucide.createIcons();
      }
      updateCartTotals(true);
    }

    function updateCartTotals(syncPaidIfNotCredit = false) {
      const subtotal = posCart.reduce((s, i) => s + (i.qty * i.rate), 0);
      const discount = Math.max(0, Number(document.getElementById('pos-discount-input').value) || 0);
      const total = Math.max(0, subtotal - discount);

      document.getElementById('pos-subtotal').textContent = fmtRs(subtotal);
      document.getElementById('pos-grand-total').textContent = fmtRs(total);

      const paidInput = document.getElementById('pos-paid-input');
      if (syncPaidIfNotCredit) {
        if (posPayMode === 'credit') paidInput.value = 0;
        else paidInput.value = Math.round(total);
      }

      const paid = Math.max(0, Number(paidInput.value) || 0);
      const diff = total - paid;
      const balRow = document.getElementById('pos-balance-row');
      const balLbl = document.getElementById('pos-balance-label');
      const balVal = document.getElementById('pos-balance-val');

      if (diff > 0) {
        balRow.className = 'flex items-center justify-between text-xs font-semibold px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300';
        balLbl.textContent = t('dueBalanceLabel');
        balVal.textContent = fmtRs(diff);
      } else {
        balRow.className = 'flex items-center justify-between text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300';
        balLbl.textContent = t('changeLabel');
        balVal.textContent = fmtRs(Math.abs(diff));
      }

      document.getElementById('pos-checkout-btn').disabled = posCart.length === 0 || total <= 0;
      const countPill = document.getElementById('pos-item-count-pill');
      if (countPill) countPill.textContent = posCart.length;
      const mobCount = document.getElementById('pos-mobile-count');
      const mobTotal = document.getElementById('pos-mobile-total');
      if (mobCount) mobCount.textContent = `${posCart.length} ${state.lang === 'si' ? 'අයිතම' : 'items'}`;
      if (mobTotal) mobTotal.textContent = fmtRs(total);
    }

    function completePOSSale() {
      const validItems = posCart.filter(i => i.qty > 0);
      if (validItems.length === 0) return toast(state.lang === 'si' ? 'කරුණාකර ප්‍රමාණයක් ඇතුළත් කරන්න' : 'Please add valid quantities', 'error');

      const customerId = document.getElementById('pos-customer-select').value;
      const customer = state.customers.find(c => c.id === customerId);
      if (!customer) return toast('Please select a shop', 'error');

      const subtotal = validItems.reduce((s, i) => s + (i.qty * i.rate), 0);
      const discount = Math.max(0, Number(document.getElementById('pos-discount-input').value) || 0);
      const total = Math.max(0, subtotal - discount);
      const paidRaw = Math.max(0, Number(document.getElementById('pos-paid-input').value) || 0);
      const paid = Math.min(total, paidRaw);
      const due = Math.max(0, total - paid);

      // Deduct stock
      validItems.forEach(item => {
        const p = state.products.find(x => x.id === item.productId);
        if (p) p.stock = Math.max(0, Number((p.stock - item.qty).toFixed(2)));
      });

      // Update customer
      customer.totalBought += total;
      customer.totalPaid += paid;
      customer.balance += due;

      // Record tx
      const txId = 'INV-' + (100 + state.transactions.length + 1);
      const details = validItems.map(i => `${i.name} × ${fmtWeight(i.qty, i.unit)}`).join(', ');
      const tx = {
        id: txId,
        date: todayISO(),
        type: 'sale',
        partyId: customer.id,
        partyName: customer.name,
        details,
        total,
        paid,
        due,
        mode: due > 0 ? 'credit' : posPayMode,
        status: due > 0 ? (paid > 0 ? 'partial' : 'overdue') : 'paid'
      };
      state.transactions.push(tx);
      saveState();

      // Show receipt
      showReceiptModal({ tx, customer, items: validItems, subtotal, discount, total, paid, due });

      // Reset cart
      posCart = [];
      document.getElementById('pos-discount-input').value = 0;
      posPayMode = 'cash';
      renderPOS();
      updateSidebarSummary();
      toast(state.lang === 'si' ? 'විකුණුම සාර්ථකව සටහන් කළා!' : 'Sale completed successfully!');
    }

    function showReceiptModal({ tx, customer, supplier, items, subtotal, discount = 0, total, paid, due, isPurchase = false }) {
      document.getElementById('rec-brand').textContent = state.lang === 'si' ? (state.shop.nameSi || state.shop.name) : state.shop.name;
      document.getElementById('rec-sub').textContent = isPurchase
        ? (state.lang === 'si' ? 'කුරුඳු මිලදී ගැනීමේ බිල්පත' : 'Cinnamon Purchase Receipt')
        : (state.lang === 'si' ? 'තොග විකුණුම් බිල්පත' : 'Wholesale Cinnamon Supply');
      document.getElementById('rec-party-label').textContent = isPurchase
        ? (state.lang === 'si' ? 'සැපයුම්කරු / ගොවියා:' : 'Supplier / Grower:')
        : (state.lang === 'si' ? 'කඩය / ගනුදෙනුකරු:' : 'Customer / Shop:');
      document.getElementById('rec-meta').textContent = `${state.shop.address ? state.shop.address + ' • ' : ''}${state.shop.phone || ''}\n${tx.id} • ${tx.date}`;
      const party = isPurchase ? supplier : customer;
      document.getElementById('rec-shop').textContent = party ? party.name : (tx.partyName || '-');
      document.getElementById('rec-mode').textContent = isPurchase
        ? (due > 0 ? 'PARTIAL / BALANCE' : 'CASH PAID')
        : (tx.mode || 'CASH').toUpperCase();
      document.getElementById('rec-items').innerHTML = items.map(i => `
        <div class="flex justify-between gap-2">
          <span>${i.name} (${i.qtyText ? i.qtyText : fmtWeight(i.qty, i.unit)})</span>
          <span class="font-semibold tabular-nums">${fmtRs(i.amount !== undefined ? i.amount : i.qty * i.rate)}</span>
        </div>
      `).join('');
      document.getElementById('rec-subtotal').textContent = fmtRs(subtotal);
      document.getElementById('rec-discount').textContent = fmtRs(discount);
      document.getElementById('rec-total').textContent = fmtRs(total);
      document.getElementById('rec-paid').textContent = fmtRs(paid);
      document.getElementById('rec-due').textContent = fmtRs(due);
      const sig = document.getElementById('rec-signatures');
      if (sig) sig.classList.toggle('hidden', !isPurchase);
      lastReceiptData = { tx, party, items, subtotal, discount, total, paid, due, isPurchase };
      document.getElementById('receipt-overlay').classList.remove('hidden');
    }

    window.printTransactionBill = function(txId) {
      const tx = state.transactions.find(x => x.id === txId);
      if (!tx) return;
      const isPurchase = tx.type === 'purchase';
      showReceiptModal({
        tx,
        customer: isPurchase ? null : { name: tx.partyName },
        supplier: isPurchase ? { name: tx.partyName } : null,
        items: [{ name: tx.details, qtyText: '', amount: tx.total }],
        subtotal: tx.total,
        discount: 0,
        total: tx.total,
        paid: tx.paid,
        due: tx.due,
        isPurchase
      });
    };

    // ======================== 3. PURCHASE FROM SUPPLIER ========================
    function renderPurchaseForm() {
      document.getElementById('pur-supplier').innerHTML = state.suppliers.map(s =>
        `<option value="${s.id}">${s.name} (${s.area})</option>`
      ).join('');
      document.getElementById('pur-product').innerHTML = state.products.map(p =>
        `<option value="${p.id}">${prodName(p)} — [${p.unit.toUpperCase()}]</option>`
      ).join('');
      syncPurchaseRate();
    }

    function getPurchaseQty() {
      const pid = document.getElementById('pur-product').value;
      const p = state.products.find(x => x.id === pid);
      if (p && p.unit === 'kg') {
        const kg = Math.max(0, Number(document.getElementById('pur-kg').value) || 0);
        const g = Math.max(0, Number(document.getElementById('pur-g').value) || 0);
        return Number((kg + g / 1000).toFixed(3));
      }
      return Math.max(0, Number(document.getElementById('pur-qty').value) || 0);
    }

    function syncPurchaseRate() {
      const pid = document.getElementById('pur-product').value;
      const p = state.products.find(x => x.id === pid);
      const kgGroup = document.getElementById('pur-kg-group');
      const pktInput = document.getElementById('pur-qty');
      if (p) {
        document.getElementById('pur-rate').value = p.buyRate;
        if (p.unit === 'kg') {
          kgGroup.classList.remove('hidden');
          pktInput.classList.add('hidden');
          document.getElementById('pur-qty-label').textContent = `${t('qtyLabel')} (KG & g)`;
        } else {
          kgGroup.classList.add('hidden');
          pktInput.classList.remove('hidden');
          document.getElementById('pur-qty-label').textContent = `${t('qtyLabel')} (PKT)`;
        }
      }
      updatePurchasePreview();
    }

    function getPurchaseWeights() {
      const pid = document.getElementById('pur-product').value;
      const p = state.products.find(x => x.id === pid);
      const gross = getPurchaseQty();
      if (!p || p.unit !== 'kg') return { gross, deduct: 0, net: gross, unit: p ? p.unit : 'pkt' };
      const mode = document.getElementById('pur-deduct-mode').value;
      const val = Math.max(0, Number(document.getElementById('pur-deduct-val').value) || 0);
      const deduct = mode === 'pct' ? gross * (Math.min(100, val) / 100) : Math.min(gross, val / 1000);
      const net = Math.max(0, Number((gross - deduct).toFixed(3)));
      return { gross, deduct: Number(deduct.toFixed(3)), net, unit: 'kg' };
    }

    function updatePurchasePreview() {
      const { gross, deduct, net, unit } = getPurchaseWeights();
      const rate = Math.max(0, Number(document.getElementById('pur-rate').value) || 0);
      const total = net * rate;
      const paid = Math.max(0, Number(document.getElementById('pur-paid').value) || 0);
      const bal = Math.max(0, total - paid);
      document.getElementById('pur-gross-preview').textContent = fmtWeight(gross, unit);
      document.getElementById('pur-deduct-preview').textContent = '-' + fmtWeight(deduct, unit);
      document.getElementById('pur-net-preview').textContent = fmtWeight(net, unit);
      document.getElementById('pur-total-preview').textContent = fmtRs(total);
      document.getElementById('pur-balance-preview').textContent = fmtRs(bal);
    }


