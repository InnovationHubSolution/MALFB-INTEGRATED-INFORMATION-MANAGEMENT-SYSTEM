/**
 * Annual Business Plan — report exports (print / CSV demo) from Performance Reports view.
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
        'q1-summary': [
            ['Report', 'Q1 Consolidated Performance Summary — demo export'],
            ['Sub-Program', 'Dept', 'Prog', 'Annual Budget VT', 'Q1 Budget VT', 'Progress %', 'Q1 Status', 'Issues'],
            ['47B Kava', 'DARD', 'MAB', '40000000', '8450000', '52', 'In Risk', 'Travel constraints'],
            ['47C Coconut', 'DARD', 'MAB', '45000000', '9200000', '100', 'On Track', ''],
            ['47D Cacao', 'DARD', 'MAB', '38000000', '7800000', '42', 'Behind', 'No Q1 report submitted'],
            ['72B FLR', 'Forests', 'MAE', '30000000', '6000000', '18', 'Behind', 'Budget release delayed']
        ]
    };

    function openPrintTitle(title) {
        var w = window.open('', '_blank');
        if (!w) return;
        var safe = String(title).replace(/</g, '');
        w.document.write(
            '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' +
                safe +
                '</title></head><body style="font-family:Segoe UI,Arial,sans-serif;padding:24px;">' +
                '<h1 style="color:#0F2535;">' +
                safe +
                '</h1>' +
                '<p>Demo PDF — replace with server-generated report.</p>' +
                '<p style="color:#666;font-size:12px;">MALFB Business Plan Performance Management System</p>' +
                '</body></html>'
        );
        w.document.close();
        w.focus();
        w.print();
    }

    function init() {
        var main = document.getElementById('main');
        if (!main) return;

        main.addEventListener('click', function (ev) {
            var btn = ev.target.closest('[data-abp-export]');
            if (!btn || !main.contains(btn)) return;
            ev.preventDefault();
            var key = btn.getAttribute('data-abp-export');
            var fmt = (btn.getAttribute('data-export-fmt') || 'csv').toLowerCase();
            var rows = REPORT_ROWS[key];
            if (!rows) return;
            if (fmt === 'csv') {
                downloadCsv('malfb-abp-' + key + '.csv', rows);
            } else {
                openPrintTitle(rows[0] ? rows[0][1] : 'ABP Report');
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
