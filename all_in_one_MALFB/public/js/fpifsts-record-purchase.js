/**
 * FPIFSTS — Record Food Purchase form logic (route: #record-purchase)
 */
(function () {
    'use strict';

    var ITEMS_BY_CAT = {
        '': [],
        protein: ['Chicken', 'Fish', 'Beef', 'Eggs'],
        vegetables: ['Cabbage', 'Tomato', 'Carrot', 'Island cabbage'],
        fruits: ['Banana', 'Citrus', 'Pawpaw'],
        staples: ['Rice', 'Flour', 'Sugar']
    };

    function $(id) {
        return document.getElementById(id);
    }

    function fmtVt(n) {
        return 'VT ' + Math.round(n).toLocaleString('en-GB');
    }

    function recalcLineTotal() {
        var qty = parseFloat($('rp-qty').value) || 0;
        var pu = parseFloat($('rp-price-unit').value) || 0;
        var total = qty * pu;
        $('rp-total-display').textContent = fmtVt(total);
    }

    function recalcTodaySum() {
        var body = $('rp-today-body');
        if (!body) return;
        var sum = 0;
        body.querySelectorAll('tr').forEach(function (tr) {
            var t = parseFloat(tr.getAttribute('data-line-total')) || 0;
            sum += t;
        });
        var el = $('rp-sum-today');
        if (el) el.textContent = fmtVt(sum);
    }

    function syncItems() {
        var cat = $('rp-category').value;
        var sel = $('rp-item');
        var items = ITEMS_BY_CAT[cat] || [];
        sel.innerHTML = '';
        if (!items.length) {
            var o = document.createElement('option');
            o.value = '';
            o.textContent = cat ? 'Select item' : 'Select category first';
            sel.appendChild(o);
            sel.disabled = !cat;
            return;
        }
        sel.disabled = false;
        var ph = document.createElement('option');
        ph.value = '';
        ph.textContent = 'Select item';
        sel.appendChild(ph);
        items.forEach(function (name) {
            var o = document.createElement('option');
            o.value = name;
            o.textContent = name;
            sel.appendChild(o);
        });
    }

    function clearForm() {
        var f = $('fpi-rp-form');
        if (!f) return;
        f.reset();
        $('rp-institution').value = 'pvc-school';
        var d = $('rp-date');
        if (d) d.value = new Date().toISOString().slice(0, 10);
        $('rp-source').value = 'local';
        $('rp-province').value = 'shefa';
        $('rp-unit').value = 'kg';
        syncItems();
        recalcLineTotal();
    }

    function submitEntry(ev) {
        ev.preventDefault();
        var item = $('rp-item').value;
        var qty = parseFloat($('rp-qty').value) || 0;
        var pu = parseFloat($('rp-price-unit').value) || 0;
        var supplier = ($('rp-supplier').value || '').trim() || '—';
        if (!item || qty <= 0 || pu <= 0) {
            alert('Please select a food item and enter quantity and price per unit.');
            return;
        }
        var lineTotal = qty * pu;
        var tr = document.createElement('tr');
        tr.setAttribute('data-line-total', String(lineTotal));
        tr.innerHTML =
            '<td>' +
            item +
            '</td><td>' +
            qty +
            ' kg</td><td>' +
            fmtVt(pu) +
            '</td><td>' +
            fmtVt(lineTotal) +
            '</td><td>' +
            supplier +
            '</td>';
        var body = $('rp-today-body');
        if (body) body.appendChild(tr);
        recalcTodaySum();
        $('rp-qty').value = '0';
        $('rp-price-unit').value = '0';
        recalcLineTotal();
    }

    function init() {
        var form = $('fpi-rp-form');
        if (!form) return;

        $('rp-category').addEventListener('change', syncItems);
        $('rp-qty').addEventListener('input', recalcLineTotal);
        $('rp-price-unit').addEventListener('input', recalcLineTotal);
        form.addEventListener('submit', submitEntry);
        $('rp-btn-clear').addEventListener('click', function (e) {
            e.preventDefault();
            clearForm();
        });

        syncItems();
        recalcLineTotal();
        recalcTodaySum();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
