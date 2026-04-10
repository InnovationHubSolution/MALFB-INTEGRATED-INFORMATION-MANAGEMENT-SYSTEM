/**
 * FPIFSTS — interactive behaviour for module views (filters, calculators, export).
 * Depends on DOM in fsi.html; safe to load on every FPIFSTS page.
 */
(function () {
    'use strict';

    /* Demo ledger: PV Central School + March 2026 totals align to VT 1,004,000 (reference dashboard). */
    var PH_DATA = [
        { date: '10 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'protein', month: '2026-03', item: 'Chicken', qty: 250, price: 720, total: 180000, supplier: 'James Nalau', source: 'Local' },
        { date: '9 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'protein', month: '2026-03', item: 'Chicken', qty: 200, price: 720, total: 144000, supplier: 'James Nalau', source: 'Local' },
        { date: '10 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'protein', month: '2026-03', item: 'Fish', qty: 320, price: 690, total: 220800, supplier: 'Maria Vira', source: 'Local' },
        { date: '9 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'vegetable', month: '2026-03', item: 'Cabbage', qty: 200, price: 180, total: 36000, supplier: 'Tanoliu Organic', source: 'Local' },
        { date: '8 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'fruit', month: '2026-03', item: 'Banana', qty: 150, price: 160, total: 24000, supplier: 'Luganville Market', source: 'Local' },
        { date: '7 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'protein', month: '2026-03', item: 'Pork', qty: 400, price: 998, total: 399200, supplier: 'Santo livestock', source: 'Local' },
        { date: '8 Mar', inst: 'pv-hosp', instLabel: 'Vila Central Hospital', cat: 'protein', month: '2026-03', item: 'Beef', qty: 28, price: 880, total: 24640, supplier: 'Efate Beef Assoc.', source: 'Local' },
        { date: '8 Mar', inst: 'pv-corr', instLabel: 'PV Correctional', cat: 'vegetable', month: '2026-03', item: 'Tomato', qty: 40, price: 200, total: 8000, supplier: 'Santo Coop.', source: 'Local' },
        { date: '7 Mar', inst: 'lug', instLabel: 'Luganville School', cat: 'protein', month: '2026-03', item: 'Fish', qty: 55, price: 520, total: 28600, supplier: 'Thomas Bani', source: 'Local' },
        { date: '6 Mar', inst: 'lenakel', instLabel: 'Lenakel Hospital', cat: 'fruit', month: '2026-03', item: 'Banana', qty: 60, price: 150, total: 9000, supplier: 'Tafea growers', source: 'Local' }
    ];

    function catBadgeHtml(cat) {
        var c = (cat || '').toLowerCase();
        var cls = 'fpi-badge ';
        var label = cat || '';
        if (c === 'protein') {
            cls += 'fpi-badge-protein';
            label = 'Protein';
        } else if (c === 'vegetable') {
            cls += 'fpi-badge-veg';
            label = 'Vegetable';
        } else if (c === 'fruit') {
            cls += 'fpi-badge-fruit';
            label = 'Fruit';
        } else {
            cls += 'fpi-badge-veg';
        }
        return '<span class="' + cls + '">' + label + '</span>';
    }

    function fmtVt(n) {
        return 'VT ' + Math.round(n).toLocaleString();
    }

    function filterPurchaseRows() {
        var inst = (document.getElementById('fpi-ph-inst') || {}).value || '';
        var cat = (document.getElementById('fpi-ph-cat') || {}).value || '';
        var month = (document.getElementById('fpi-ph-month') || {}).value || '';
        return PH_DATA.filter(function (r) {
            if (inst && r.inst !== inst) return false;
            if (cat && r.cat !== cat) return false;
            if (month && r.month !== month) return false;
            return true;
        });
    }

    function renderPurchaseHistory() {
        var tbody = document.getElementById('fpi-ph-tbody');
        var sumEl = document.getElementById('fpi-ph-summary-total');
        var textEl = document.getElementById('fpi-ph-summary-text');
        if (!tbody) return;

        var rows = filterPurchaseRows();
        var total = 0;
        var byItem = {};
        rows.forEach(function (r) {
            total += r.total;
            if (!byItem[r.item]) byItem[r.item] = { qty: 0, price: r.price };
            byItem[r.item].qty += r.qty;
        });

        tbody.innerHTML = rows.map(function (r) {
            return (
                '<tr>' +
                '<td>' + r.date + '</td>' +
                '<td>' + r.instLabel + '</td>' +
                '<td>' + catBadgeHtml(r.cat) + '</td>' +
                '<td>' + r.item + '</td>' +
                '<td>' + r.qty + '</td>' +
                '<td>' + r.price + '</td>' +
                '<td>' + fmtVt(r.total) + '</td>' +
                '<td>' + r.supplier + '</td>' +
                '<td><span class="fpi-badge fpi-badge-local">Local</span></td>' +
                '</tr>'
            );
        }).join('');

        if (sumEl) sumEl.textContent = 'Total: ' + fmtVt(total);

        if (textEl) {
            var parts = Object.keys(byItem).map(function (name) {
                var o = byItem[name];
                return name + ' ' + o.qty + ' kg · VT ' + o.price + '/kg';
            });
            var instSel = document.getElementById('fpi-ph-inst');
            var monthSel = document.getElementById('fpi-ph-month');
            var instLabel = instSel && instSel.options[instSel.selectedIndex] ? instSel.options[instSel.selectedIndex].text : 'All institutions';
            var monthLabel = monthSel && monthSel.options[monthSel.selectedIndex] ? monthSel.options[monthSel.selectedIndex].text : '';
            textEl.textContent = parts.length
                ? (instLabel + ' — ' + monthLabel + ': ' + parts.join(' | '))
                : 'No rows match the selected filters.';
        }
    }

    function exportPurchaseCsv() {
        var rows = filterPurchaseRows();
        var headers = ['Date', 'Institution', 'Category', 'Item', 'Qty (kg)', 'Price/kg (VT)', 'Total (VT)', 'Supplier', 'Source'];
        var lines = [headers.join(',')].concat(
            rows.map(function (r) {
                return [r.date, r.instLabel, r.cat, r.item, r.qty, r.price, r.total, r.supplier, r.source]
                    .map(function (cell) {
                        var s = String(cell);
                        if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
                        return s;
                    })
                    .join(',');
            })
        );
        var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'fpifsts-purchase-history.csv';
        a.click();
        URL.revokeObjectURL(a.href);
    }

    function filterTableRows(tableId, searchId, typeId, provinceId, typeAttr, provinceAttr, nameAttr) {
        var table = document.getElementById(tableId);
        if (!table) return;
        var q = ((document.getElementById(searchId) || {}).value || '').trim().toLowerCase();
        var t = (document.getElementById(typeId) || {}).value || '';
        var p = (document.getElementById(provinceId) || {}).value || '';
        table.querySelectorAll('tbody tr').forEach(function (tr) {
            var ok = true;
            if (t && tr.getAttribute(typeAttr) !== t) ok = false;
            if (p && tr.getAttribute(provinceAttr) !== p) ok = false;
            if (q) {
                var name = (tr.getAttribute(nameAttr) || '') + ' ' + tr.textContent;
                if (name.toLowerCase().indexOf(q) === -1) ok = false;
            }
            tr.style.display = ok ? '' : 'none';
        });
    }

    function bindInstitutionFilters() {
        var ids = ['fpi-inst-search', 'fpi-inst-filter-type', 'fpi-inst-filter-province'];
        function run() {
            filterTableRows('fpi-inst-table', 'fpi-inst-search', 'fpi-inst-filter-type', 'fpi-inst-filter-province', 'data-type', 'data-province', 'data-name');
        }
        ids.forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', run);
        });
    }

    function bindFarmerFilters() {
        function run() {
            var table = document.getElementById('fpi-farm-table');
            if (!table) return;
            var type = (document.getElementById('fpi-farm-filter-type') || {}).value || '';
            var prod = (document.getElementById('fpi-farm-filter-product') || {}).value || '';
            var prov = (document.getElementById('fpi-farm-filter-province') || {}).value || '';
            table.querySelectorAll('tbody tr').forEach(function (tr) {
                var ok = true;
                if (type && tr.getAttribute('data-type') !== type) ok = false;
                if (prov && tr.getAttribute('data-province') !== prov) ok = false;
                if (prod) {
                    var hay = (tr.getAttribute('data-products') || '');
                    if (hay.indexOf(prod) === -1) ok = false;
                }
                tr.style.display = ok ? '' : 'none';
            });
        }
        ['fpi-farm-filter-type', 'fpi-farm-filter-product', 'fpi-farm-filter-province'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener('change', run);
        });
    }

    function updateNutritionCalc() {
        var inst = document.getElementById('fpi-nut-inst');
        var proteinIn = document.getElementById('fpi-nut-protein');
        var typesIn = document.getElementById('fpi-nut-types');
        if (!inst || !proteinIn || !typesIn) return;

        var pop = parseFloat(inst.value) || 1;
        var proteinKg = parseFloat(String(proteinIn.value).replace(/,/g, '')) || 0;
        var types = parseInt(String(typesIn.value), 10) || 0;
        var totalTypes = 20;

        var pp = proteinKg / pop;
        var dailyG = (proteinKg * 1000) / (pop * 30);
        var fds = Math.min(100, Math.round((types / totalTypes) * 100));

        var ppEl = document.getElementById('fpi-nut-out-pp');
        var ppNote = document.getElementById('fpi-nut-out-pp-note');
        var dailyEl = document.getElementById('fpi-nut-out-daily');
        var fdsEl = document.getElementById('fpi-nut-out-fds');
        var fdsNote = document.getElementById('fpi-nut-out-fds-note');

        if (ppEl) ppEl.textContent = pp.toFixed(2) + ' kg/mo';
        if (ppNote) {
            ppNote.textContent = pp >= 0.5 ? 'Above 0.5 kg target ✓' : 'Below 0.5 kg target';
            var wrap = ppNote.closest('.fpi-nut-out');
            if (wrap) {
                wrap.classList.toggle('fpi-nut-out-ok', pp >= 0.5);
                wrap.classList.toggle('fpi-nut-out-bad', pp < 0.5);
            }
        }
        if (dailyEl) dailyEl.textContent = dailyG.toFixed(1) + ' g/day';
        if (fdsEl) fdsEl.textContent = fds + '%';
        if (fdsNote) fdsNote.textContent = types + ' of ' + totalTypes + ' food types';
    }

    function updateSupplyForecast() {
        var inst = document.getElementById('fpi-sf-inst');
        var item = document.getElementById('fpi-sf-item');
        if (!inst || !item) return;

        var pop = parseFloat(inst.value) || 0;
        var rate = parseFloat(item.value) || 0;
        var weekly = pop * rate;
        var monthly = weekly * 4;

        var wEl = document.getElementById('fpi-sf-weekly');
        var mEl = document.getElementById('fpi-sf-monthly');
        var reqEl = document.getElementById('fpi-sf-req');
        if (wEl) wEl.textContent = Math.round(weekly).toLocaleString() + ' kg';
        if (mEl) mEl.textContent = Math.round(monthly).toLocaleString() + ' kg';
        if (reqEl) reqEl.textContent = Math.round(monthly).toLocaleString() + ' kg';

        var cap = 1100;
        var pct = monthly > 0 ? Math.min(100, (cap / monthly) * 100) : 0;
        var gap = Math.max(0, monthly - cap);

        var bar = document.getElementById('fpi-sf-progress');
        var gapN = document.getElementById('fpi-sf-gap');
        var msg = document.getElementById('fpi-sf-gap-msg');
        if (bar) bar.style.width = pct.toFixed(1) + '%';
        if (gapN) gapN.textContent = Math.round(gap).toLocaleString();
        if (msg) msg.style.display = gap > 0 ? '' : 'none';
    }

    function exportNutritionPrint() {
        var w = window.open('', '_blank');
        if (!w) return;
        var table = document.querySelector('#view-nutrition-monitoring .fpi-data-table');
        if (!table) return;
        w.document.write('<html><head><title>Nutrition indicators</title>');
        w.document.write('<style>body{font-family:system-ui,sans-serif;padding:16px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:6px;font-size:12px}</style>');
        w.document.write('</head><body><h2>Nutrition indicators — FPIFSTS</h2>');
        w.document.write(table.outerHTML);
        w.document.write('</body></html>');
        w.document.close();
        w.focus();
        w.print();
    }

    function init() {
        var apply = document.getElementById('fpi-ph-apply');
        var exp = document.getElementById('fpi-ph-export');
        if (apply) apply.addEventListener('click', renderPurchaseHistory);
        if (exp) exp.addEventListener('click', exportPurchaseCsv);
        ['fpi-ph-inst', 'fpi-ph-cat', 'fpi-ph-month'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener('change', renderPurchaseHistory);
        });
        renderPurchaseHistory();

        bindInstitutionFilters();
        bindFarmerFilters();

        ['fpi-nut-inst', 'fpi-nut-protein', 'fpi-nut-types'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', updateNutritionCalc);
        });
        updateNutritionCalc();

        var pdfBtn = document.getElementById('fpi-nut-pdf');
        if (pdfBtn) pdfBtn.addEventListener('click', exportNutritionPrint);

        ['fpi-sf-inst', 'fpi-sf-item'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener('change', updateSupplyForecast);
        });
        updateSupplyForecast();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
