/**
 * FPIFSTS — interactive behaviour for module views (filters, calculators, export).
 * Depends on DOM in fsi.html; safe to load on every FPIFSTS page.
 */
(function () {
    'use strict';

    /* Demo ledger: PV Central School + March 2026 totals align to VT 1,004,000 (reference dashboard). */
    var PH_DATA = [
        { date: '10 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'protein', month: '2026-03', item: 'Chicken', qty: 250, price: 720, total: 180000, supplier: 'James Nalau', source: 'Grown in Vanuatu' },
        { date: '9 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'protein', month: '2026-03', item: 'Chicken', qty: 200, price: 720, total: 144000, supplier: 'James Nalau', source: 'Grown in Vanuatu' },
        { date: '10 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'protein', month: '2026-03', item: 'Fish', qty: 320, price: 690, total: 220800, supplier: 'Maria Vira', source: 'Grown in Vanuatu' },
        { date: '9 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'vegetable', month: '2026-03', item: 'Cabbage', qty: 200, price: 180, total: 36000, supplier: 'Tanoliu Organic', source: 'Grown in Vanuatu' },
        { date: '8 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'fruit', month: '2026-03', item: 'Banana', qty: 150, price: 160, total: 24000, supplier: 'Luganville Market', source: 'Grown in Vanuatu' },
        { date: '7 Mar', inst: 'pv-school', instLabel: 'PV Central School', cat: 'protein', month: '2026-03', item: 'Pork', qty: 400, price: 998, total: 399200, supplier: 'Santo livestock', source: 'Grown in Vanuatu' },
        { date: '8 Mar', inst: 'pv-hosp', instLabel: 'Vila Central Hospital', cat: 'protein', month: '2026-03', item: 'Beef', qty: 28, price: 880, total: 24640, supplier: 'Efate Beef Assoc.', source: 'Imported' },
        { date: '8 Mar', inst: 'pv-corr', instLabel: 'PV Correctional', cat: 'vegetable', month: '2026-03', item: 'Tomato', qty: 40, price: 200, total: 8000, supplier: 'Santo Coop.', source: 'Grown in Vanuatu' },
        { date: '7 Mar', inst: 'lug', instLabel: 'Luganville School', cat: 'protein', month: '2026-03', item: 'Fish', qty: 55, price: 520, total: 28600, supplier: 'Thomas Bani', source: 'Grown in Vanuatu' },
        { date: '6 Mar', inst: 'lenakel', instLabel: 'Lenakel Hospital', cat: 'fruit', month: '2026-03', item: 'Banana', qty: 60, price: 150, total: 9000, supplier: 'Tafea growers', source: 'Grown in Vanuatu' }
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
        } else if (c === 'staple') {
            cls += 'fpi-badge-veg';
            label = 'Staple';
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
                '<td>' + originBadge(r.source) + '</td>' +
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
        var headers = ['Date', 'Institution', 'Category', 'Item', 'Qty (kg)', 'Price/kg (VT)', 'Total (VT)', 'Supplier', 'Food origin'];
        var lines = [headers.join(',')].concat(
            rows.map(function (r) {
                return [r.date, r.instLabel, r.cat, r.item, r.qty, r.price, r.total, r.supplier, originLabel(r.source)]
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
                    var vegHit = /veg|cabbage|tomato|carrot/.test(hay);
                    if (prod === 'veg' ? !vegHit : hay.indexOf(prod) === -1) ok = false;
                }
                tr.style.display = ok ? '' : 'none';
            });
        }
        ['fpi-farm-filter-type', 'fpi-farm-filter-product', 'fpi-farm-filter-province'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener('change', run);
        });
    }

    var SETTINGS_KEY = 'fpifsts_settings';
    var STORE_KEY = 'malfb_fsi_data';
    var settings = { proteinTarget: 0.5, diversityTarget: 50, sourcingTarget: 85, vbsRef: '' };
    var MARCH_GROWN_RATE = 82;

    function originLabel(source) {
        if (source === 'Imported') return 'Imported';
        if (!source || source === 'Local') return 'Grown in Vanuatu';
        return String(source);
    }

    function originBadge(source) {
        var label = originLabel(source);
        var cls = label === 'Imported' ? 'fpi-badge-import' : 'fpi-badge-local';
        return '<span class="fpi-badge ' + cls + '">' + esc(label) + '</span>';
    }

    function sourcingGapPhrase(target) {
        var gap = Number(target) - MARCH_GROWN_RATE;
        var points = Math.abs(gap);
        var unit = points === 1 ? 'percentage point' : 'percentage points';
        if (gap > 0) return points + ' ' + unit + ' below the ' + target + '% target';
        if (gap < 0) return points + ' ' + unit + ' above the ' + target + '% target';
        return 'at the ' + target + '% target';
    }

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function readStore() {
        if (window.MALFB_DATA && typeof window.MALFB_DATA.get === 'function') {
            var envelope = window.MALFB_DATA.get(STORE_KEY);
            if (envelope && envelope.data) return envelope.data;
        }
        try {
            return JSON.parse(localStorage.getItem(STORE_KEY) || 'null') || {};
        } catch (e) {
            return {};
        }
    }

    function writeStore(partial) {
        var current = readStore();
        var next = {
            institutions: current.institutions || [],
            farmers: current.farmers || [],
            purchases: current.purchases || [],
            settings: current.settings || null
        };
        Object.keys(partial).forEach(function (key) { next[key] = partial[key]; });
        if (window.MALFB_DATA && typeof window.MALFB_DATA.set === 'function') {
            window.MALFB_DATA.set(STORE_KEY, next, { module: 'FPIFSTS' });
        } else {
            localStorage.setItem(STORE_KEY, JSON.stringify(next));
        }
        return next;
    }

    function loadSettings() {
        try {
            var stored = readStore().settings;
            var saved = stored || JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
            if (saved && typeof saved === 'object') {
                if (saved.proteinTarget) settings.proteinTarget = Number(saved.proteinTarget);
                if (saved.diversityTarget) settings.diversityTarget = Number(saved.diversityTarget);
                if (saved.sourcingTarget) settings.sourcingTarget = Number(saved.sourcingTarget);
                if (settings.sourcingTarget === 82) settings.sourcingTarget = 85;
                if (saved.vbsRef) settings.vbsRef = String(saved.vbsRef);
            }
        } catch (e) { /* keep defaults */ }
    }

    function applySettingsToForm() {
        var protein = document.getElementById('fpi-set-protein');
        var diversity = document.getElementById('fpi-set-diversity');
        var sourcing = document.getElementById('fpi-set-sourcing');
        var vbs = document.getElementById('fpi-set-vbs');
        var role = document.getElementById('fpi-set-role');
        var target = document.getElementById('fpi-nut-protein-target');
        var diversityTarget = document.getElementById('fpi-nut-diversity-target');
        if (protein) protein.value = String(settings.proteinTarget);
        if (diversity) diversity.value = String(settings.diversityTarget);
        if (sourcing) sourcing.value = String(settings.sourcingTarget);
        if (vbs) vbs.value = settings.vbsRef || '';
        if (role) role.value = sessionStorage.getItem('userRole') || 'Institution Officer';
        if (target) target.textContent = 'Target: > ' + settings.proteinTarget + ' kg of protein foods purchased per person per month';
        if (diversityTarget) diversityTarget.textContent = 'Target: > ' + settings.diversityTarget + '% of food types purchased';
        applySourcingCopy();
    }

    function applySourcingCopy() {
        var phrase = sourcingGapPhrase(settings.sourcingTarget);
        var titled = phrase.charAt(0).toUpperCase() + phrase.slice(1);
        var sourcingTarget = document.getElementById('fpi-sourcing-target');
        var banner = document.getElementById('fpi-ls-banner');
        if (sourcingTarget) sourcingTarget.textContent = titled;
        if (banner) {
            banner.innerHTML = '<strong>82% of purchased weight is recorded as grown in Vanuatu</strong> (22,140 kg of 27,000 kg). That is ' +
                phrase + '. Payments to suppliers based in Vanuatu are separate: <strong>VT 15.1M</strong> of <strong>VT 18.4M</strong>. A supplier in Vanuatu can sell imported food.';
        }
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
            var proteinTarget = settings.proteinTarget || 0.5;
            ppNote.textContent = pp >= proteinTarget
                ? 'Above ' + proteinTarget + ' kg target ✓'
                : 'Below ' + proteinTarget + ' kg target';
            var wrap = ppNote.closest('.fpi-nut-out');
            if (wrap) {
                wrap.classList.toggle('fpi-nut-out-ok', pp >= proteinTarget);
                wrap.classList.toggle('fpi-nut-out-bad', pp < proteinTarget);
            }
        }
        if (dailyEl) dailyEl.textContent = dailyG.toFixed(1) + ' g/day';
        if (fdsEl) fdsEl.textContent = fds + '%';
        if (fdsNote) {
            var diversityTarget = settings.diversityTarget || 50;
            fdsNote.textContent = types + ' of ' + totalTypes + ' food types · ' +
                (fds >= diversityTarget ? 'meets ' : 'below ') + diversityTarget + '% target';
        }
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

        var matched = forecastMatchingFarmers();
        renderForecastFarmers(matched);
        var cap = matched.reduce(function (sum, rec) { return sum + (Number(rec.capacity) || 0); }, 0);
        var capEl = document.getElementById('fpi-sf-cap-total');
        if (capEl) capEl.textContent = Math.round(cap).toLocaleString() + ' kg';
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
        w.document.write('</head><body><h2>Purchase indicators — FPIFSTS</h2><p>Calculated from food purchased, not from meals eaten.</p>');
        w.document.write(table.outerHTML);
        w.document.write('</body></html>');
        w.document.close();
        w.focus();
        w.print();
    }

    function showMessage(id, text, isError) {
        var el = document.getElementById(id);
        if (!el) return;
        el.hidden = !text;
        el.textContent = text || '';
        el.classList.toggle('is-error', !!isError);
    }

    function downloadCsv(filename, headers, rows) {
        var lines = [headers.join(',')].concat(rows.map(function (row) {
            return row.map(function (cell) {
                var s = String(cell == null ? '' : cell);
                if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
                return s;
            }).join(',');
        }));
        var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        URL.revokeObjectURL(a.href);
    }

    function exportTableCsv(tableId, filename) {
        var table = document.getElementById(tableId);
        if (!table) return false;
        var headers = Array.prototype.map.call(table.querySelectorAll('thead th'), function (th) {
            return th.textContent.trim();
        });
        var rows = Array.prototype.map.call(table.querySelectorAll('tbody tr'), function (tr) {
            return Array.prototype.map.call(tr.children, function (td) {
                return td.textContent.replace(/\s+/g, ' ').trim();
            });
        });
        downloadCsv(filename, headers, rows);
        return true;
    }

    function openRowDetail(tr) {
        var table = tr.closest('table');
        var heads = table ? table.querySelectorAll('thead th') : [];
        var title = document.getElementById('fpi-detail-title');
        var body = document.getElementById('fpi-detail-body');
        var dialog = document.getElementById('fpi-detail');
        if (!body || !dialog) return;
        var nameCell = tr.querySelector('strong') || tr.cells[0];
        if (title) title.textContent = nameCell ? nameCell.textContent.trim() : 'Details';
        body.innerHTML = '';
        var openBtn = document.getElementById('fpi-detail-open');
        if (openBtn) openBtn.hidden = true;
        Array.prototype.forEach.call(tr.cells, function (td, i) {
            if (td.querySelector('button')) return;
            var dt = document.createElement('dt');
            dt.textContent = heads[i] ? heads[i].textContent.trim() : 'Field';
            var dd = document.createElement('dd');
            dd.textContent = td.textContent.replace(/\s+/g, ' ').trim();
            body.appendChild(dt);
            body.appendChild(dd);
        });
        dialog.hidden = false;
    }

    function closeDetail() {
        var dialog = document.getElementById('fpi-detail');
        if (dialog) dialog.hidden = true;
    }

    function provinceLabel(value) {
        return ({ shefa: 'Shefa', sanma: 'Sanma', tafea: 'Tafea', malampa: 'Malampa', torba: 'Torba' })[value] || value;
    }

    function typeBadge(kind, value) {
        if (kind === 'institution') {
            var map = {
                school: ['School', 'fpi-badge-school'],
                hospital: ['Hospital', 'fpi-badge-hosp'],
                correctional: ['Correctional', 'fpi-badge-corr'],
                boarding: ['Boarding', 'fpi-badge-school']
            };
            var item = map[value] || [value, 'fpi-badge-school'];
            return '<span class="fpi-badge ' + item[1] + '">' + item[0] + '</span>';
        }
        var farmers = {
            farmer: ['Local farmer', 'fpi-badge-farmer'],
            coop: ['Cooperative', 'fpi-badge-coop'],
            vendor: ['Market vendor', 'fpi-badge-farmer']
        };
        var farmer = farmers[value] || [value, 'fpi-badge-farmer'];
        return '<span class="fpi-badge ' + farmer[1] + '">' + farmer[0] + '</span>';
    }

    function bindInstitutionForm() {
        var add = document.getElementById('fpi-inst-add');
        var form = document.getElementById('fpi-inst-form');
        var cancel = document.getElementById('fpi-inst-cancel');
        if (add && form) {
            add.addEventListener('click', function () {
                form.hidden = !form.hidden;
                if (!form.hidden) {
                    var name = document.getElementById('fpi-inst-name');
                    if (name) name.focus();
                }
            });
        }
        if (cancel && form) {
            cancel.addEventListener('click', function () {
                form.hidden = true;
                showMessage('fpi-inst-form-msg', '');
            });
        }
        if (!form) return;
        form.addEventListener('submit', function (ev) {
            ev.preventDefault();
            var rec = {
                name: document.getElementById('fpi-inst-name').value.trim(),
                type: document.getElementById('fpi-inst-type').value,
                province: document.getElementById('fpi-inst-province').value,
                population: document.getElementById('fpi-inst-pop').value
            };
            if (!rec.name) return;
            appendInstitutionRow(rec);
            var store = readStore();
            writeStore({ institutions: (store.institutions || []).concat([rec]) });
            form.reset();
            form.hidden = true;
            showMessage('fpi-inst-form-msg', rec.name + ' added to the register.');
        });
    }

    function appendInstitutionRow(rec) {
        var tbody = document.querySelector('#fpi-inst-table tbody');
        if (!tbody) return null;
        var tr = document.createElement('tr');
        tr.setAttribute('data-type', rec.type);
        tr.setAttribute('data-province', rec.province);
        tr.setAttribute('data-name', String(rec.name).toLowerCase());
        tr.innerHTML =
            '<td>' + esc(rec.name) + '</td>' +
            '<td>' + typeBadge('institution', rec.type) + '</td>' +
            '<td>' + esc(provinceLabel(rec.province)) + '</td>' +
            '<td>' + Number(rec.population).toLocaleString() + '</td>' +
            '<td class="fpi-cell-warn">—</td>' +
            '<td><span class="fpi-pct fpi-pct-mid">—</span></td>' +
            '<td>—</td>' +
            '<td><span class="fpi-status fpi-status-ok">New</span></td>' +
            '<td><button type="button" class="fpi-btn-tiny" data-action="view-row">View</button></td>';
        tbody.appendChild(tr);
        var slug = 'new-' + String(rec.name).toLowerCase().replace(/\s+/g, '-');
        ensureOption('rp-institution', slug, rec.name, { province: rec.province, place: provinceLabel(rec.province) });
        ensureOption('fpi-ph-inst', slug, rec.name);
        ensureOption('fpi-nut-inst', String(rec.population || 1), rec.name + ' (' + rec.population + ')');
        return tr;
    }

    function ensureOption(selectId, value, label, extra) {
        var sel = document.getElementById(selectId);
        if (!sel) return;
        var opt = Array.prototype.filter.call(sel.options, function (item) { return item.value === value; })[0];
        if (!opt) {
            opt = document.createElement('option');
            opt.value = value;
            sel.appendChild(opt);
        }
        opt.textContent = label;
        if (extra && extra.province) opt.dataset.province = extra.province;
        if (extra && extra.place) opt.dataset.place = extra.place;
    }

    var INST_PLACE = {
        'pvc-school': { province: 'shefa', label: 'Shefa — Port Vila' },
        'pv-hosp': { province: 'shefa', label: 'Shefa — Port Vila' },
        'lug-school': { province: 'sanma', label: 'Sanma — Luganville' },
        'lenakel-hosp': { province: 'tafea', label: 'Tafea — Lenakel' },
        'pv-prison': { province: 'shefa', label: 'Shefa — Port Vila' }
    };

    var FARMER_BASE = { farmer: 98, coop: 24, vendor: 15, total: 142, avg: 320 };
    var farmers = [
        { id: 'F-2024-001', name: 'James Nalau', type: 'farmer', province: 'shefa', island: 'Efate', products: 'Chicken, eggs', capacity: 300, available: 140, price: 720, phone: '', bank: 'National Bank of Vanuatu', account: '0012458901', safety: 'passed', status: 'active', contracts: 4, seeded: true },
        { id: 'F-2024-018', name: 'Maria Vira', type: 'farmer', province: 'tafea', island: 'Tanna', products: 'Fish', capacity: 240, available: 180, price: 440, phone: '', bank: 'ANZ Vanuatu', account: '220198334', safety: 'passed', status: 'active', contracts: 3, seeded: true },
        { id: 'C-2023-004', name: 'Efate Beef Farmers Assoc.', type: 'coop', province: 'shefa', island: 'Efate', products: 'Beef', capacity: 600, available: 320, price: 880, phone: '', bank: 'National Bank of Vanuatu', account: '0044102288', safety: 'passed', status: 'active', contracts: 6, seeded: true },
        { id: 'C-2022-011', name: 'Santo Kava Cooperative', type: 'coop', province: 'sanma', island: 'Santo', products: 'Cabbage, tomato', capacity: 1800, available: 900, price: 250, phone: '', bank: 'BRED Vanuatu', account: '778120045', safety: 'passed', status: 'active', contracts: 5, seeded: true }
    ];

    function findFarmer(id) {
        for (var i = 0; i < farmers.length; i++) {
            if (farmers[i].id === id) return farmers[i];
        }
        return null;
    }

    function isSupplyReady(rec) {
        return rec && rec.status === 'active' && rec.safety === 'passed' && (Number(rec.available != null ? rec.available : rec.capacity) > 0);
    }

    function farmerSourceValue(type) {
        if (type === 'coop') return 'coop';
        if (type === 'vendor') return 'market';
        return 'local';
    }

    function categoryForProduct(name) {
        var n = String(name || '').toLowerCase();
        if (/chicken|fish|beef|egg|pork/.test(n)) return 'protein';
        if (/cabbage|tomato|carrot|veg/.test(n)) return 'vegetables';
        if (/banana|citrus|pawpaw|fruit/.test(n)) return 'fruits';
        if (/rice|flour|sugar/.test(n)) return 'staples';
        return '';
    }

    function nextFarmerId(type) {
        var prefix = type === 'coop' ? 'C' : (type === 'vendor' ? 'V' : 'F');
        var year = new Date().getFullYear();
        var n = 1;
        var id = '';
        do {
            id = prefix + '-' + year + '-' + String(n).padStart(3, '0');
            n += 1;
        } while (findFarmer(id));
        return id;
    }

    function persistFarmers() {
        writeStore({
            farmers: farmers.filter(function (rec) { return !rec.seeded; }).map(function (rec) {
                var copy = {};
                Object.keys(rec).forEach(function (key) {
                    if (key !== 'seeded') copy[key] = rec[key];
                });
                return copy;
            })
        });
    }

    function institutionPlace() {
        var sel = document.getElementById('rp-institution');
        if (!sel) return { province: 'shefa', label: 'Shefa — Port Vila' };
        if (INST_PLACE[sel.value]) return INST_PLACE[sel.value];
        var opt = sel.options[sel.selectedIndex];
        var province = opt && opt.dataset.province ? opt.dataset.province : '';
        return {
            province: province,
            label: province ? provinceLabel(province) : 'all provinces'
        };
    }

    function refreshFarmerLinks() {
        renderFarmerSelect();
        renderMatchingFarmers();
        syncProductFilters();
        updateFarmerKpis();
        updateSupplyForecast();
    }

    function renderFarmerSelect() {
        var sel = document.getElementById('rp-farmer-id');
        if (!sel) return;
        var current = sel.value;
        sel.innerHTML = '';
        var blank = document.createElement('option');
        blank.value = '';
        blank.textContent = 'Not linked to a registration';
        sel.appendChild(blank);
        farmers.forEach(function (rec) {
            if (rec.status !== 'active' || rec.safety !== 'passed') return;
            var opt = document.createElement('option');
            opt.value = rec.id;
            opt.textContent = rec.id + ' — ' + rec.name;
            sel.appendChild(opt);
        });
        if (current && findFarmer(current)) sel.value = current;
    }

    function renderMatchingFarmers() {
        var list = document.getElementById('fpi-match-list');
        var banner = document.getElementById('fpi-match-banner');
        if (!list) return;
        var place = institutionPlace();
        if (banner) {
            banner.textContent = 'Based on your institution location (' + place.label + '), these farmers have available supply capacity this month.';
        }
        var rows = farmers.filter(function (rec) {
            if (!isSupplyReady(rec)) return false;
            if (place.province && rec.province !== place.province) return false;
            return true;
        });
        if (!rows.length) {
            list.innerHTML = '<div class="fpi-farmer-card"><div class="meta">No active farmers in this province have capacity this month. Register a supplier, or choose another institution.</div></div>';
            return;
        }
        list.innerHTML = rows.map(function (rec) {
            var available = Number(rec.available != null ? rec.available : rec.capacity) || 0;
            var where = rec.island ? rec.island : provinceLabel(rec.province);
            var price = rec.price ? '<span><strong>VT ' + Number(rec.price).toLocaleString() + '</strong>/kg</span>' : '<span>Price on request</span>';
            return '<div class="fpi-farmer-card">' +
                '<div class="name">' + esc(rec.name) + '</div>' +
                '<div class="meta">' + esc(where) + ' · ' + esc(rec.products) + '</div>' +
                '<div class="avail"><span>' + available.toLocaleString() + ' kg available</span>' + price + '</div>' +
                '<div class="actions"><button type="button" class="fpi-btn-tiny" data-farmer-pick="' + esc(rec.id) + '">Use this farmer</button></div>' +
                '</div>';
        }).join('');
    }

    function forecastMatchingFarmers() {
        var item = document.getElementById('fpi-sf-item');
        var label = item && item.options[item.selectedIndex] ? item.options[item.selectedIndex].text.toLowerCase() : '';
        return farmers.filter(function (rec) {
            if (rec.status !== 'active' || rec.safety !== 'passed') return false;
            var products = String(rec.products || '').toLowerCase();
            if (label.indexOf('chicken') !== -1) return products.indexOf('chicken') !== -1;
            if (label.indexOf('fish') !== -1) return products.indexOf('fish') !== -1;
            if (label.indexOf('vegetable') !== -1) return /veg|cabbage|tomato|carrot/.test(products);
            return true;
        });
    }

    function renderForecastFarmers(rows) {
        var list = document.getElementById('fpi-sf-cap-list');
        if (!list) return;
        if (!rows.length) {
            list.innerHTML = '<li>No registered suppliers match this food item.</li>';
            return;
        }
        list.innerHTML = rows.map(function (rec) {
            var where = rec.island ? ' — ' + esc(rec.island) : '';
            return '<li><strong>' + esc(rec.name) + '</strong>' + where + ': <span>' +
                Number(rec.capacity).toLocaleString() + ' kg/month</span></li>';
        }).join('');
    }

    function syncProductFilters() {
        farmers.forEach(function (rec) {
            String(rec.products || '').split(',').forEach(function (part) {
                var label = part.trim();
                if (!label) return;
                var value = label.toLowerCase();
                if (/veg|cabbage|tomato|carrot/.test(value)) {
                    ensureOption('fpi-farm-filter-product', 'veg', 'Vegetables');
                    return;
                }
                ensureOption('fpi-farm-filter-product', value, label.charAt(0).toUpperCase() + label.slice(1));
            });
        });
    }

    function updateFarmerKpis() {
        var extra = farmers.filter(function (rec) { return !rec.seeded; });
        var counts = { farmer: FARMER_BASE.farmer, coop: FARMER_BASE.coop, vendor: FARMER_BASE.vendor };
        var capSum = FARMER_BASE.avg * FARMER_BASE.total;
        extra.forEach(function (rec) {
            if (counts[rec.type] != null) counts[rec.type] += 1;
            capSum += Number(rec.capacity) || 0;
        });
        var total = FARMER_BASE.total + extra.length;
        var avg = Math.round(capSum / total);
        var farmerEl = document.getElementById('fpi-farm-kpi-farmer');
        var coopEl = document.getElementById('fpi-farm-kpi-coop');
        var vendorEl = document.getElementById('fpi-farm-kpi-vendor');
        var avgEl = document.getElementById('fpi-farm-kpi-avg');
        var nav = document.getElementById('fpi-nav-farmers');
        var dash = document.getElementById('fpi-dash-farmers');
        var intro = document.getElementById('fpi-farm-intro');
        if (farmerEl) farmerEl.textContent = String(counts.farmer);
        if (coopEl) coopEl.textContent = String(counts.coop);
        if (vendorEl) vendorEl.textContent = String(counts.vendor);
        if (avgEl) avgEl.textContent = avg.toLocaleString() + ' kg';
        if (nav) nav.textContent = String(total);
        if (window.FPIFSTS_DASHBOARD && typeof window.FPIFSTS_DASHBOARD.refresh === 'function') {
            window.FPIFSTS_DASHBOARD.refresh();
        } else if (dash) {
            dash.textContent = String(total);
        }
        if (intro) intro.textContent = total + ' registered local farmers and suppliers linked to public institutions.';
    }

    function applyFarmerToPurchase(id) {
        var rec = findFarmer(id);
        var sel = document.getElementById('rp-farmer-id');
        if (sel) sel.value = rec ? rec.id : '';
        if (!rec) return;
        var supplier = document.getElementById('rp-supplier');
        var province = document.getElementById('rp-province');
        var source = document.getElementById('rp-source');
        if (supplier) supplier.value = rec.name;
        if (province && rec.province) province.value = rec.province;
        if (source) source.value = farmerSourceValue(rec.type);
        var price = document.getElementById('rp-price-unit');
        if (price && rec.price && !(parseFloat(price.value) > 0)) {
            price.value = String(rec.price);
            price.dispatchEvent(new Event('input', { bubbles: true }));
        }
        var first = String(rec.products || '').split(',')[0].trim();
        var cat = document.getElementById('rp-category');
        var mapped = categoryForProduct(first);
        if (cat && mapped && !cat.value) {
            cat.value = mapped;
            cat.dispatchEvent(new Event('change', { bubbles: true }));
            var item = document.getElementById('rp-item');
            if (item) {
                Array.prototype.forEach.call(item.options, function (opt) {
                    if (opt.value.toLowerCase() === first.toLowerCase()) item.value = opt.value;
                });
            }
        }
    }

    function noteFarmerContract(id, qty) {
        var rec = findFarmer(id);
        if (!rec) return;
        rec.contracts = (Number(rec.contracts) || 0) + 1;
        if (qty) {
            var available = Number(rec.available != null ? rec.available : rec.capacity) || 0;
            rec.available = Math.max(0, available - Number(qty));
        }
        var tr = document.querySelector('#fpi-farm-table tr[data-id="' + id + '"]');
        if (tr && tr.cells[5]) tr.cells[5].textContent = String(rec.contracts);
        if (!rec.seeded) persistFarmers();
        renderMatchingFarmers();
    }

    function setFarmerState(id, patch) {
        var rec = findFarmer(id);
        if (!rec || rec.seeded) return;
        Object.keys(patch).forEach(function (key) { rec[key] = patch[key]; });
        var tr = document.querySelector('#fpi-farm-table tr[data-id="' + id + '"]');
        if (tr) paintFarmerRow(tr, rec);
        persistFarmers();
        refreshFarmerLinks();
        showMessage('fpi-farm-msg', rec.name + (rec.status === 'active' ? ' is active and can be used on purchases.' : ' passed the food-safety check. Approve the record to use it on purchases.'));
    }

    function bindFarmerRegistration() {
        var form = document.getElementById('fpi-reg-form');
        var clear = document.getElementById('fpi-reg-clear');
        if (clear && form) {
            clear.addEventListener('click', function () {
                form.reset();
                showMessage('fpi-reg-msg', '');
            });
        }
        var inst = document.getElementById('rp-institution');
        if (inst) inst.addEventListener('change', renderMatchingFarmers);
        var farmerSel = document.getElementById('rp-farmer-id');
        if (farmerSel) {
            farmerSel.addEventListener('change', function () {
                applyFarmerToPurchase(farmerSel.value);
            });
        }
        if (!form) return;
        form.addEventListener('submit', function (ev) {
            ev.preventDefault();
            var rec = {
                name: document.getElementById('fpi-reg-name').value.trim(),
                type: document.getElementById('fpi-reg-type').value,
                province: document.getElementById('fpi-reg-province').value,
                island: document.getElementById('fpi-reg-island').value.trim(),
                products: document.getElementById('fpi-reg-products').value.trim(),
                capacity: document.getElementById('fpi-reg-capacity').value,
                price: document.getElementById('fpi-reg-price').value,
                phone: document.getElementById('fpi-reg-phone').value.trim(),
                bank: document.getElementById('fpi-reg-bank').value.trim(),
                account: document.getElementById('fpi-reg-account').value.trim(),
                safety: document.getElementById('fpi-reg-safety').value,
                status: document.getElementById('fpi-reg-status').value
            };
            if (!rec.name || !rec.products || !(Number(rec.capacity) > 0)) {
                showMessage('fpi-reg-msg', 'Enter a name, at least one product, and a monthly capacity.', true);
                return;
            }
            var duplicate = farmers.some(function (existing) {
                return existing.name.toLowerCase() === rec.name.toLowerCase() && existing.province === rec.province;
            });
            if (duplicate) {
                showMessage('fpi-reg-msg', rec.name + ' is already registered in ' + provinceLabel(rec.province) + '.', true);
                return;
            }
            var safetyHeld = false;
            if (rec.status === 'active' && (!rec.bank || !rec.account)) {
                showMessage('fpi-reg-msg', 'Active suppliers need a bank name and account number.', true);
                return;
            }
            if (rec.safety !== 'passed' && rec.status === 'active') {
                rec.status = 'pending';
                safetyHeld = true;
            }
            rec.id = nextFarmerId(rec.type);
            rec.available = Number(rec.capacity);
            rec.contracts = 0;
            rec.price = rec.price ? Number(rec.price) : '';
            farmers.push(rec);
            appendFarmerRow(rec);
            persistFarmers();
            form.reset();
            refreshFarmerLinks();
            if (safetyHeld) {
                showMessage('fpi-reg-msg', rec.name + ' registered as ' + rec.id + '. Active status needs a passed food-safety check, so the record is pending approval.', true);
            } else {
                showMessage('fpi-reg-msg', rec.name + ' registered as ' + rec.id + '.');
            }
        });
    }

    function paintFarmerRow(tr, rec) {
        var initials = String(rec.name).split(/\s+/).slice(0, 2).map(function (part) {
            return part.charAt(0).toUpperCase();
        }).join('');
        var tags = String(rec.products || '').split(',').map(function (part) { return part.trim(); }).filter(Boolean)
            .map(function (part) { return '<span class="fpi-tag">' + esc(part) + '</span>'; }).join(' ');
        var safety = rec.safety === 'passed' ? 'Food safety passed' : 'Food safety pending';
        var status = rec.status === 'active' ? 'Active' : 'Pending approval';
        var bankLine = rec.bank ? esc(rec.bank) + (rec.account ? ' · ' + esc(rec.account) : '') : 'No bank details';
        var phone = rec.phone ? ' · ' + esc(rec.phone) : '';
        var actions = '<button type="button" class="fpi-btn-tiny" data-action="view-row">View</button>';
        if (rec.safety !== 'passed') {
            actions += ' <button type="button" class="fpi-btn-tiny" data-action="farmer-safety" data-id="' + esc(rec.id) + '">Pass safety</button>';
        } else if (rec.status !== 'active') {
            actions += ' <button type="button" class="fpi-btn-tiny" data-action="farmer-approve" data-id="' + esc(rec.id) + '">Approve</button>';
        }
        tr.setAttribute('data-id', rec.id);
        tr.setAttribute('data-type', rec.type);
        tr.setAttribute('data-province', rec.province);
        tr.setAttribute('data-products', String(rec.products || '').toLowerCase());
        tr.innerHTML =
            '<td><div class="fpi-farmer-cell"><span class="fpi-avatar fpi-av-g">' + esc(initials) + '</span><div><strong>' +
            esc(rec.name) + '</strong><div class="fpi-id">ID: ' + esc(rec.id) + ' · ' + safety + ' · ' + bankLine + phone + '</div></div></div></td>' +
            '<td>' + typeBadge('farmer', rec.type) + '</td>' +
            '<td>' + esc(provinceLabel(rec.province)) + '</td>' +
            '<td>' + tags + '</td>' +
            '<td>' + Number(rec.capacity).toLocaleString() + ' kg/mo</td>' +
            '<td>' + (Number(rec.contracts) || 0) + '</td>' +
            '<td><span class="fpi-stars">' + esc(status) + '</span></td>' +
            '<td>' + actions + '</td>';
    }

    function appendFarmerRow(rec) {
        var tbody = document.querySelector('#fpi-farm-table tbody');
        if (!tbody) return;
        var tr = document.createElement('tr');
        paintFarmerRow(tr, rec);
        tbody.appendChild(tr);
    }

    function bindSettings() {
        loadSettings();
        applySettingsToForm();
        updateNutritionCalc();
        var form = document.getElementById('fpi-set-form');
        if (!form) return;
        form.addEventListener('submit', function (ev) {
            ev.preventDefault();
            settings.proteinTarget = Number(document.getElementById('fpi-set-protein').value);
            settings.diversityTarget = Number(document.getElementById('fpi-set-diversity').value);
            settings.sourcingTarget = Number(document.getElementById('fpi-set-sourcing').value);
            settings.vbsRef = document.getElementById('fpi-set-vbs').value.trim();
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
            writeStore({ settings: settings });
            applySettingsToForm();
            updateNutritionCalc();
            showMessage('fpi-set-msg', 'Settings saved. Food purchase alerts now use these thresholds.');
        });
    }

    function bindReports() {
        var purchases = document.getElementById('fpi-rep-purchases');
        var institutions = document.getElementById('fpi-rep-institutions');
        var farmers = document.getElementById('fpi-rep-farmers');
        var nutrition = document.getElementById('fpi-rep-nutrition');
        if (purchases) {
            purchases.addEventListener('click', function () {
                exportPurchaseCsv();
                showMessage('fpi-rep-msg', 'Purchase history downloaded.');
            });
        }
        if (institutions) {
            institutions.addEventListener('click', function () {
                exportTableCsv('fpi-inst-table', 'fpifsts-institutions.csv');
                showMessage('fpi-rep-msg', 'Institution register downloaded.');
            });
        }
        if (farmers) {
            farmers.addEventListener('click', function () {
                exportTableCsv('fpi-farm-table', 'fpifsts-farmers.csv');
                showMessage('fpi-rep-msg', 'Farmer register downloaded.');
            });
        }
        if (nutrition) nutrition.addEventListener('click', exportNutritionPrint);
        var templateBtn = document.getElementById('fpi-rep-template-run');
        if (templateBtn) {
            templateBtn.addEventListener('click', function () {
                var kind = (document.getElementById('fpi-rep-template') || {}).value || 'auditor';
                if (kind === 'donor') {
                    exportTableCsv('fpi-farm-table', 'fpifsts-donor-farmers.csv');
                    showMessage('fpi-rep-msg', 'Donor pack downloaded: farmer and supplier register.');
                } else if (kind === 'management') {
                    exportPurchaseCsv();
                    showMessage('fpi-rep-msg', 'Management pack downloaded: purchase history. Use Print nutrition report for the nutrition table.');
                } else {
                    exportTableCsv('fpi-inst-table', 'fpifsts-auditor-institutions.csv');
                    exportPurchaseCsv();
                    showMessage('fpi-rep-msg', 'Auditor pack downloaded: institution register and purchase history.');
                }
            });
        }
    }

    function restoreSavedRecords() {
        var store = readStore();
        (store.institutions || []).forEach(appendInstitutionRow);
        (store.farmers || []).forEach(function (rec) {
            if (findFarmer(rec.id)) return;
            rec.available = rec.available != null ? Number(rec.available) : Number(rec.capacity) || 0;
            rec.contracts = Number(rec.contracts) || 0;
            farmers.push(rec);
            appendFarmerRow(rec);
        });
        (store.purchases || []).forEach(function (row) { PH_DATA.push(row); });
    }

    window.FPIFSTS = window.FPIFSTS || {};
    window.FPIFSTS.recordPurchase = function (entry) {
        PH_DATA.push(entry);
        var store = readStore();
        writeStore({ purchases: (store.purchases || []).concat([entry]) });
        ensureOption('fpi-ph-month', entry.month, entry.month);
        ensureOption('fpi-ph-inst', entry.inst, entry.instLabel);
        var monthSel = document.getElementById('fpi-ph-month');
        var instSel = document.getElementById('fpi-ph-inst');
        if (monthSel && entry.month) monthSel.value = entry.month;
        if (instSel && entry.inst) instSel.value = entry.inst;
        if (entry.farmerId) noteFarmerContract(entry.farmerId, entry.qty);
        renderPurchaseHistory();
    };

    function bindRowActions() {
        document.addEventListener('click', function (ev) {
            var pick = ev.target.closest('[data-farmer-pick]');
            if (pick) {
                applyFarmerToPurchase(pick.getAttribute('data-farmer-pick'));
                var supplier = document.getElementById('rp-supplier');
                if (supplier) supplier.focus();
                return;
            }
            var safetyBtn = ev.target.closest('[data-action="farmer-safety"]');
            if (safetyBtn) {
                setFarmerState(safetyBtn.getAttribute('data-id'), { safety: 'passed' });
                return;
            }
            var approveBtn = ev.target.closest('[data-action="farmer-approve"]');
            if (approveBtn) {
                var rec = findFarmer(approveBtn.getAttribute('data-id'));
                if (!rec) return;
                if (rec.safety !== 'passed') {
                    showMessage('fpi-farm-msg', 'Pass the food-safety check before approving ' + rec.name + '.', true);
                    return;
                }
                if (!rec.bank || !rec.account) {
                    showMessage('fpi-farm-msg', 'Add bank details before approving ' + rec.name + '.', true);
                    return;
                }
                setFarmerState(rec.id, { status: 'active' });
                return;
            }
            var btn = ev.target.closest('[data-action="view-row"]');
            if (!btn) return;
            var tr = btn.closest('tr');
            if (tr) openRowDetail(tr);
        });
        var close = document.getElementById('fpi-detail-close');
        var dialog = document.getElementById('fpi-detail');
        if (close) close.addEventListener('click', closeDetail);
        if (dialog) {
            dialog.addEventListener('click', function (ev) {
                if (ev.target === dialog) closeDetail();
            });
        }
        document.addEventListener('keydown', function (ev) {
            if (ev.key === 'Escape') closeDetail();
        });
    }

    function init() {
        restoreSavedRecords();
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
        bindInstitutionForm();
        bindFarmerRegistration();
        refreshFarmerLinks();
        bindSettings();
        bindReports();
        bindRowActions();
        bindAlertJump();
    }

    function bindAlertJump() {
        var btn = document.getElementById('fpi-alert-jump');
        var list = document.getElementById('fpi-purchase-alerts');
        if (!btn || !list) return;
        btn.addEventListener('click', function () {
            var top = Math.max(0, list.getBoundingClientRect().top + window.scrollY - 16);
            var go = function () {
                var scroller = document.scrollingElement || document.documentElement;
                scroller.scrollTop = top;
            };
            go();
            window.requestAnimationFrame(go);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
