/**
 * Trade IMS — report buttons (print / CSV) and quick nav links inside views.
 */
(function () {
    'use strict';

    function csvEscape(cell) {
        var s = String(cell == null ? '' : cell);
        if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
        return s;
    }

    function downloadCsv(filename, rows) {
        var lines = rows.map(function (r) {
            return r.map(csvEscape).join(',');
        });
        var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        URL.revokeObjectURL(a.href);
    }

    var REPORT_ROWS = {
        'annual-balance': [
            ['Report', 'Annual trade balance — 5-year trend (demo)'],
            ['Year', 'Exports (VT B)', 'Imports (VT B)', 'Balance (VT B)'],
            ['2021', '5.20', '5.00', '0.20'],
            ['2022', '6.10', '5.30', '0.80'],
            ['2023', '7.05', '5.65', '1.40'],
            ['2024', '7.80', '5.90', '1.90'],
            ['2025', '8.41', '6.11', '2.30']
        ],
        'performance-index': [
            ['Report', 'MALFB Performance Index — sub-program scores (demo)'],
            ['Sub-program', 'Overall score', 'Trend'],
            ['47B Kava', '91', '+15%'],
            ['83B Cattle', '78', '+8%'],
            ['47D Cocoa', '85', '+12%']
        ],
        substitution: [
            ['Report', 'Import substitution progress (demo)'],
            ['Category', '2021 VT M', '2023 achieved', '2026 target'],
            ['Root crops', '80', '180 (125%)', '300'],
            ['Local beef', '95', '210 (118%)', '280']
        ],
        'market-intel': [
            ['Report', 'Export market intelligence (demo)'],
            ['Region', 'Share %', 'Value VT M'],
            ['Australia', '35', '2944'],
            ['EU', '22', '1851'],
            ['USA', '14', '1177']
        ],
        'vbs-dashboard': [
            ['Report', 'VBS indicators snapshot (demo)'],
            ['Indicator', '2023', '2024', '2025'],
            ['Ag GDP share %', '20.4', '21.2', '22.1'],
            ['Ag exports VT B', '6.4', '7.4', '8.4']
        ],
        ministerial: [
            ['Report', 'Ministerial briefing — trade & market (demo)'],
            ['Section', 'Summary'],
            ['Balance', 'Ag surplus VT 2.3B (2025 ref.)'],
            ['Risks', 'Staple import bill rising; poultry gap'],
            ['Programs', 'Kava, cocoa, cattle on track']
        ]
    };

    function exportAllCsv() {
        var all = [['MALFB Trade IMS — combined export (demo)']];
        Object.keys(REPORT_ROWS).forEach(function (k) {
            all.push([]);
            REPORT_ROWS[k].forEach(function (row) {
                all.push(row);
            });
        });
        downloadCsv('malfb-trade-ims-export-all.csv', all);
    }

    function init() {
        var app = document.querySelector('.trade-app');
        if (!app) return;

        app.addEventListener('click', function (ev) {
            var q = ev.target.closest('[data-trade-quick-nav]');
            if (q && app.contains(q)) {
                ev.preventDefault();
                var route = q.getAttribute('data-trade-quick-nav');
                if (route && typeof window.navigateToTradeView === 'function') {
                    window.navigateToTradeView(route);
                }
                return;
            }

            var btn = ev.target.closest('[data-trade-export]');
            if (!btn || !app.contains(btn)) return;
            ev.preventDefault();
            var kind = btn.getAttribute('data-trade-export');
            var fmt = btn.getAttribute('data-export-fmt') || 'csv';
            if (kind === 'print-page' || fmt === 'print') {
                window.print();
                return;
            }
            if (kind === 'export-all') {
                exportAllCsv();
                return;
            }
            var rows = REPORT_ROWS[kind];
            if (rows) downloadCsv('trade-ims-' + kind + '.csv', rows);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
