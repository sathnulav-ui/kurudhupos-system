    // ======================== 4. STOCK TABLE ========================
    function renderStockTable() {
      const m = computeMetrics();
      document.getElementById('stock-summary-kg').textContent = `${fmtNum(m.stockKg)} kg`;
      document.getElementById('stock-summary-pkt').textContent = `${fmtNum(m.stockPkt, 0)} pkt`;

      document.getElementById('stock-table-body').innerHTML = state.products.map(p => {
        const low = p.stock <= p.minStock;
        return `
          <tr class="hover:bg-stone-50/70 dark:hover:bg-espresso-800/40">
            <td class="px-4 py-3">
              <div class="font-bold text-stone-900 dark:text-white">${prodName(p)}</div>
              <div class="text-[11px] text-stone-400">${state.lang === 'si' ? p.name : p.nameSi}</div>
            </td>
            <td class="px-4 py-3">
              <span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${p.unit === 'kg' ? 'bg-cinnamon-100 text-cinnamon-700 dark:bg-cinnamon-900/40 dark:text-cinnamon-300' : 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300'}">${p.unit}</span>
            </td>
            <td class="px-4 py-3 text-[11px] text-stone-500">
              <div class="font-bold text-stone-700 dark:text-stone-200">${p.batch || 'B-2600'}</div>
              <div>${p.purchasedDate || todayISO()}</div>
            </td>
            <td class="px-4 py-3 text-right font-bold tabular-nums ${low ? 'text-rose-600 dark:text-rose-400' : 'text-stone-900 dark:text-white'}">
              <div>${fmtWeight(p.stock, p.unit)}${low ? ` <span class="ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">LOW</span>` : ''}</div>
              ${p.unit === 'kg' ? `<div class="text-[10px] text-stone-400 font-normal">${Math.round(p.stock * 1000).toLocaleString()} g</div>` : ''}
            </td>
            <td class="px-4 py-3 text-right tabular-nums">${fmtRs(p.buyRate)}</td>
            <td class="px-4 py-3 text-right font-semibold text-cinnamon-600 dark:text-cinnamon-300 tabular-nums">${fmtRs(p.sellRate)}</td>
            <td class="px-4 py-3 text-right font-semibold tabular-nums">${fmtRs(p.stock * p.buyRate)}</td>
            <td class="px-4 py-3 text-right">
              <button onclick="openBarcodeModal('${p.id}')" class="px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold text-[10px] mr-1">QR/Bar</button><button onclick="openEditProductModal('${p.id}')" class="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-espresso-800 hover:bg-cinnamon-100 dark:hover:bg-cinnamon-900/40 text-stone-700 dark:text-stone-200 font-semibold text-[11px]">Edit</button>
            </td>
          </tr>
        `;
      }).join('');
    }

    // ======================== 5. CREDITS VIEW ========================
    function renderCreditsView() {
      const m = computeMetrics();
      document.getElementById('credit-page-receivable').textContent = fmtRs(m.unpaidShopCredit);
      document.getElementById('credit-page-shop-count').textContent = `${m.shopsWithDue} ${state.lang === 'si' ? 'කඩවල්' : 'shop(s) pending'}`;
      document.getElementById('credit-page-payable').textContent = fmtRs(m.pendingSupplierPay);
      const supPending = state.suppliers.filter(s => s.balance > 0);
      document.getElementById('credit-page-sup-count').textContent = `${supPending.length} ${state.lang === 'si' ? 'සැපයුම්කරුවන්' : 'supplier(s) pending'}`;

      document.querySelectorAll('.credit-subtab').forEach(btn => {
        const active = btn.dataset.creditTab === creditSubTab;
        btn.className = active
          ? 'credit-subtab px-4 py-2 rounded-xl text-xs font-semibold bg-cinnamon-600 text-white'
          : 'credit-subtab px-4 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-espresso-800 border border-stone-200 dark:border-espresso-700 text-stone-600 dark:text-stone-300';
      });

      const thead = document.getElementById('credits-table-head');
      const tbody = document.getElementById('credits-table-body');

      if (creditSubTab === 'shops') {
        thead.innerHTML = `<tr>
          <th class="px-4 py-3 font-semibold">${state.lang === 'si' ? 'කඩය' : 'Shop'}</th>
          <th class="px-4 py-3 font-semibold">${state.lang === 'si' ? 'ප්‍රදේශය / දුරකථන' : 'Town / Phone'}</th>
          <th class="px-4 py-3 font-semibold text-right">${t('thTotal')}</th>
          <th class="px-4 py-3 font-semibold text-right">${t('thPaid')}</th>
          <th class="px-4 py-3 font-semibold text-right">${t('thDue')}</th>
          <th class="px-4 py-3 font-semibold text-right">${t('thActions')}</th>
        </tr>`;
        const list = state.customers.filter(c => c.balance > 0).sort((a, b) => b.balance - a.balance);
        if (list.length === 0) {
          tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-8 text-center text-stone-400">${t('noDueMsg')}</td></tr>`;
        } else {
          tbody.innerHTML = list.map(c => `
            <tr class="hover:bg-stone-50/70 dark:hover:bg-espresso-800/40">
              <td class="px-4 py-3 font-bold text-stone-900 dark:text-white">${c.name}</td>
              <td class="px-4 py-3 text-stone-500">${c.town} • ${c.phone}</td>
              <td class="px-4 py-3 text-right tabular-nums">${fmtRs(c.totalBought)}</td>
              <td class="px-4 py-3 text-right text-emerald-600 dark:text-emerald-400 tabular-nums">${fmtRs(c.totalPaid)}</td>
              <td class="px-4 py-3 text-right font-bold text-rose-600 dark:text-rose-400 tabular-nums">${fmtRs(c.balance)}</td>
              <td class="px-4 py-3 text-right">
                <button onclick="openSettleModal('customer', '${c.id}')" class="btn-vivid-emerald px-3 py-1.5 rounded-xl font-bold text-[11px]">${t('settleBtn')}</button>
              </td>
            </tr>
          `).join('');
        }
      } else {
        thead.innerHTML = `<tr>
          <th class="px-4 py-3 font-semibold">${state.lang === 'si' ? 'සැපයුම්කරු' : 'Supplier'}</th>
          <th class="px-4 py-3 font-semibold">${state.lang === 'si' ? 'ගම / දුරකථන' : 'Area / Phone'}</th>
          <th class="px-4 py-3 font-semibold text-right">${t('thPaid')}</th>
          <th class="px-4 py-3 font-semibold text-right">${t('thDue')}</th>
          <th class="px-4 py-3 font-semibold text-right">${t('thActions')}</th>
        </tr>`;
        if (supPending.length === 0) {
          tbody.innerHTML = `<tr><td colspan="5" class="px-4 py-8 text-center text-stone-400">${t('noDueMsg')}</td></tr>`;
        } else {
          tbody.innerHTML = supPending.map(s => `
            <tr class="hover:bg-stone-50/70 dark:hover:bg-espresso-800/40">
              <td class="px-4 py-3 font-bold text-stone-900 dark:text-white">${s.name}</td>
              <td class="px-4 py-3 text-stone-500">${s.area} • ${s.phone}</td>
              <td class="px-4 py-3 text-right tabular-nums">${fmtRs(s.totalPaid)}</td>
              <td class="px-4 py-3 text-right font-bold text-amber-600 dark:text-amber-400 tabular-nums">${fmtRs(s.balance)}</td>
              <td class="px-4 py-3 text-right">
                <button onclick="openSettleModal('supplier', '${s.id}')" class="btn-vivid-amber px-3 py-1.5 rounded-xl font-bold text-[11px]">${t('payBtn')}</button>
              </td>
            </tr>
          `).join('');
        }
      }
    }

    // ======================== 6. SUPPLIERS VIEW ========================
    function renderSuppliersView() {
      const q = document.getElementById('supplier-search').value.trim().toLowerCase();
      const list = state.suppliers.filter(s =>
        !q || s.name.toLowerCase().includes(q) || s.area.toLowerCase().includes(q)
      );
      const AVATAR_GRADS = ['from-amber-500 to-orange-500','from-blue-500 to-indigo-500','from-emerald-500 to-teal-500','from-violet-500 to-purple-500','from-rose-500 to-pink-500','from-cyan-500 to-blue-500'];
      document.getElementById('suppliers-grid').innerHTML = list.map((s, idx) => `
        <div class="kpi-card ${s.balance > 0 ? 'kpi-amber' : 'kpi-blue'} bg-gradient-to-br from-white via-white to-blue-50/40 dark:from-espresso-900 dark:via-espresso-900 dark:to-blue-950/20 rounded-2xl p-5 pt-6 border border-stone-200/80 dark:border-espresso-700/80 shadow-sm hover:shadow-md transition-all space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-br ${AVATAR_GRADS[idx % AVATAR_GRADS.length]} text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">${s.name.slice(0,2).toUpperCase()}</div>
              <div class="min-w-0">
                <h3 class="font-bold text-sm text-stone-900 dark:text-white truncate">${s.name}</h3>
                <p class="text-xs text-stone-500 dark:text-stone-400 truncate">${s.area} • ${s.phone}</p>
              </div>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${s.balance > 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'}">
              ${s.balance > 0 ? (state.lang === 'si' ? 'ගෙවීමට ඇත' : 'Pending') : (state.lang === 'si' ? 'ගෙවා ඇත' : 'Settled')}
            </span>
          </div>
          <div class="grid grid-cols-3 gap-2 pt-2 border-t border-stone-100 dark:border-espresso-800 text-xs">
            <div>
              <div class="text-[10px] text-stone-400">${state.lang === 'si' ? 'සැපයූ KG' : 'Supplied'}</div>
              <div class="font-bold tabular-nums">${fmtNum(s.totalSupplied)} kg</div>
            </div>
            <div>
              <div class="text-[10px] text-stone-400">${state.lang === 'si' ? 'ගෙවූ මුදල' : 'Paid'}</div>
              <div class="font-bold tabular-nums">${fmtRs(s.totalPaid)}</div>
            </div>
            <div class="text-right">
              <div class="text-[10px] text-stone-400">${state.lang === 'si' ? 'ඉතිරි' : 'Balance'}</div>
              <div class="font-bold tabular-nums ${s.balance > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600'}">${fmtRs(s.balance)}</div>
            </div>
          </div>
          ${s.balance > 0 ? `<button onclick="openSettleModal('supplier', '${s.id}')" class="btn-vivid-blue w-full py-2.5 rounded-xl text-xs font-bold">${t('payBtn')} ${fmtRs(s.balance)}</button>` : ''}
        </div>
      `).join('');
    }

    // ======================== 7. CUSTOMERS VIEW ========================
    function renderCustomersView() {
      const q = document.getElementById('customer-search').value.trim().toLowerCase();
      const list = state.customers.filter(c =>
        !q || c.name.toLowerCase().includes(q) || c.town.toLowerCase().includes(q) || (c.owner || '').toLowerCase().includes(q)
      );
      const SHOP_GRADS = ['from-teal-500 to-emerald-500','from-rose-500 to-orange-500','from-indigo-500 to-purple-500','from-amber-500 to-yellow-500','from-cyan-500 to-sky-500'];
      document.getElementById('customers-grid').innerHTML = list.map((c, idx) => `
        <div class="kpi-card ${c.balance > 0 ? 'kpi-rose' : 'kpi-teal'} bg-gradient-to-br from-white via-white ${c.balance > 0 ? 'to-rose-50/50 dark:to-rose-950/20' : 'to-teal-50/50 dark:to-teal-950/20'} dark:from-espresso-900 dark:via-espresso-900 rounded-2xl p-5 pt-6 border ${c.balance > 0 ? 'border-rose-200 dark:border-rose-900/50' : 'border-teal-200/70 dark:border-espresso-700/80'} shadow-sm hover:shadow-md transition-all space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-br ${SHOP_GRADS[idx % SHOP_GRADS.length]} text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">${c.name.slice(0,2).toUpperCase()}</div>
              <div class="min-w-0">
                <h3 class="font-bold text-sm text-stone-900 dark:text-white truncate">${c.name}</h3>
                <p class="text-xs text-stone-500 dark:text-stone-400 truncate">${c.owner ? c.owner + ' • ' : ''}${c.town} • ${c.phone}</p>
              </div>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${c.balance > 0 ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'}">
              ${c.balance > 0 ? (state.lang === 'si' ? 'ණය ඇත' : 'Due') : (state.lang === 'si' ? 'ගෙවා ඇත' : 'Clear')}
            </span>
          </div>
          <div class="grid grid-cols-3 gap-2 pt-2 border-t border-stone-100 dark:border-espresso-800 text-xs">
            <div>
              <div class="text-[10px] text-stone-400">${state.lang === 'si' ? 'මුළු ගැනුම්' : 'Total Bought'}</div>
              <div class="font-bold tabular-nums">${fmtRs(c.totalBought)}</div>
            </div>
            <div>
              <div class="text-[10px] text-stone-400">${state.lang === 'si' ? 'ගෙවූ' : 'Paid'}</div>
              <div class="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">${fmtRs(c.totalPaid)}</div>
            </div>
            <div class="text-right">
              <div class="text-[10px] text-stone-400">${state.lang === 'si' ? 'හිඟ ණය' : 'Credit Due'}</div>
              <div class="font-bold tabular-nums ${c.balance > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600'}">${fmtRs(c.balance)}</div>
            </div>
          </div>
          ${c.balance > 0 ? `<div class="flex gap-2">
            <button onclick="sendWaReminder('${c.id}')" class="px-3 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white text-xs font-bold flex items-center gap-1 shadow-sm"><i data-lucide="message-circle" class="w-3.5 h-3.5"></i> WA</button>
            <button onclick="openSettleModal('customer', '${c.id}')" class="btn-vivid-emerald flex-1 py-2.5 rounded-xl text-xs font-bold">${t('settleBtn')} (${fmtRs(c.balance)})</button>
          </div>` : ''}
        </div>
      `).join('');
    }

    // ======================== 8. REPORTS VIEW ========================
    function isWithinDateFilter(dateStr, filter) {
      if (filter === 'all') return true;
      const today = todayISO();
      if (filter === 'today') return dateStr === today;
      const diffDays = (new Date(today) - new Date(dateStr)) / 86400000;
      if (filter === 'week') return diffDays >= 0 && diffDays < 7;
      if (filter === 'month') return diffDays >= 0 && diffDays < 30;
      return true;
    }

    function renderReportsView() {
      const m = computeMetrics();
      const dateFilter = document.getElementById('rep-date-filter') ? document.getElementById('rep-date-filter').value : 'all';
      const typeFilter = document.getElementById('rep-type-filter').value;

      const dateTx = state.transactions.filter(tx => isWithinDateFilter(tx.date, dateFilter));
      const dateExp = (state.expenses || []).filter(e => isWithinDateFilter(e.date, dateFilter));

      const fSales = dateTx.filter(tx => tx.type === 'sale').reduce((s, tx) => s + tx.total, 0);
      const fPur = dateTx.filter(tx => tx.type === 'purchase').reduce((s, tx) => s + tx.total, 0);
      const fIn = dateTx.filter(tx => tx.type === 'sale' || tx.type === 'payment_in').reduce((s, tx) => s + tx.paid, 0);
      const fOut = dateTx.filter(tx => tx.type === 'purchase' || tx.type === 'payment_out').reduce((s, tx) => s + tx.paid, 0);
      const fExp = dateExp.reduce((s, e) => s + (Number(e.amount) || 0), 0);

      document.getElementById('rep-total-sales').textContent = fmtRs(fSales);
      document.getElementById('rep-total-purchases').textContent = fmtRs(fPur);
      const net = fIn - fOut - fExp;
      const netEl = document.getElementById('rep-net-profit');
      netEl.textContent = (net >= 0 ? '+' : '') + fmtRs(net);
      netEl.className = `text-xl font-bold mt-1 tabular-nums ${net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`;
      document.getElementById('rep-stock-value').textContent = fmtRs(m.stockValue);

      const list = [...dateTx].reverse().filter(tx => typeFilter === 'all' || tx.type === typeFilter);

      document.getElementById('reports-table-body').innerHTML = list.map(tx => {
        const isIn = tx.type === 'sale' || tx.type === 'payment_in';
        return `
          <tr class="hover:bg-stone-50/70 dark:hover:bg-espresso-800/40">
            <td class="px-4 py-3 whitespace-nowrap text-stone-500 tabular-nums">${tx.date}</td>
            <td class="px-4 py-3">
              <span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${isIn ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'}">${tx.type.replace('_', ' ')}</span>
            </td>
            <td class="px-4 py-3 font-semibold text-stone-900 dark:text-white">${tx.partyName}</td>
            <td class="px-4 py-3 text-stone-500 max-w-xs truncate">${tx.details}</td>
            <td class="px-4 py-3 text-right tabular-nums">${fmtRs(tx.total)}</td>
            <td class="px-4 py-3 text-right font-semibold tabular-nums ${isIn ? 'text-emerald-600 dark:text-emerald-400' : ''}">${fmtRs(tx.paid)}</td>
            <td class="px-4 py-3 text-right font-bold tabular-nums ${tx.due > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-stone-400'}">${tx.due > 0 ? fmtRs(tx.due) : '-'}</td>
            <td class="px-4 py-3 text-right whitespace-nowrap space-x-1">
              ${(tx.type === 'sale' || tx.type === 'purchase')
                ? `<button onclick="printTransactionBill('${tx.id}')" class="px-2 py-1 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 text-white text-[10px] font-bold shadow-xs">Print</button>${tx.type === 'sale' ? ` <button onclick="openReturnModal('${tx.id}')" class="px-2 py-1 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-[10px] font-bold">Return</button>` : ''}`
                : ''}
              <button onclick="confirmDeleteTransaction('${tx.id}')" title="Cancel / Delete" class="px-2 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-[10px] font-bold hover:bg-rose-100">Del</button>
            </td>
          </tr>
        `;
      }).join('');
    }

    function exportCSV() {
      const headers = ['ID', 'Date', 'Type', 'Party', 'Details', 'Total', 'Paid', 'Due'];
      const rows = state.transactions.map(tx => [
        tx.id, tx.date, tx.type, `"${tx.partyName}"`, `"${tx.details}"`, tx.total, tx.paid, tx.due
      ]);
      const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kurudhu-pos-report-${todayISO()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast(state.lang === 'si' ? 'CSV වාර්තාව බාගත විය!' : 'CSV report downloaded!');
    }



