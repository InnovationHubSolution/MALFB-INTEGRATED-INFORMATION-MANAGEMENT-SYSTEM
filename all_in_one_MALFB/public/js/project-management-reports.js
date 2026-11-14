/**
 * PMIS — Portfolio report buttons (print / CSV demo export).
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
        'portfolio-overview': [
            ['Report', 'Portfolio overview — all categories (demo)'],
            ['Metric', 'Value'],
            ['Total projects', '71'],
            ['Completed', '22'],
            ['Ongoing', '46'],
            ['Delayed', '3']
        ],
        'budget-utilisation': [
            ['Report', 'Budget utilisation — SmartStream vs allocation (demo)'],
            ['Category', 'Allocated VT M', 'Spent VT M', 'Utilisation %'],
            ['MALFB GIP', '420', '231', '55%'],
            ['External Ministry', '180', '98', '54%'],
            ['SOE', '95', '52', '55%']
        ],
        'project-summary': [
            ['Report', 'Project summary — codes and status (demo)'],
            ['GIP Code', 'Title', 'Partner', 'Status'],
            ['22A572', 'ERSLMTI Tongoa', 'GEF6/FAO', 'Ongoing'],
            ['EXT-2024-001', 'Rural water supply', 'MOI', 'Ongoing']
        ],
        'location-gis': [
            ['Report', 'Location / GIS — by province (demo)'],
            ['Province', 'Projects'],
            ['Shefa', '18'],
            ['Sanma', '15'],
            ['Tafea', '16'],
            ['Penama', '12']
        ],
        'delayed-projects': [
            ['Report', 'Delayed projects register (demo)'],
            ['Code', 'Title', 'Root cause', 'Mitigation'],
            ['EXT-2023-007', 'Renewable pilot Malekula', 'Supply chain', 'Alternate vendor'],
            ['24B112', 'Kava market linkages', 'Weather', 'Rephase milestones']
        ],
        'donor-package': [
            ['Report', 'Donor reporting package — draft (demo)'],
            ['Section', 'Summary'],
            ['Overall progress', '65% physical; 55% financial'],
            ['Risks', '3 delayed; mitigation plans active'],
            ['Next period', 'M&E field visits Q2']
        ]
    };

    function openPrintTitle(title) {
        var w = window.open('', '_blank');
        if (!w) return;
        w.document.write(
            '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' +
                String(title).replace(/</g, '') +
                '</title></head><body style="font-family:Segoe UI,Arial,sans-serif;padding:24px;">' +
                '<h1 style="color:#0F2535;">' +
                String(title).replace(/</g, '') +
                '</h1>' +
                '<p>Demo export — replace with generated document from PMIS backend.</p>' +
                '<p style="color:#666;font-size:12px;">MALFB PMIS v1.0</p>' +
                '</body></html>'
        );
        w.document.close();
        w.focus();
        w.print();
    }

    function init() {
        var root = document.querySelector('.main');
        if (!root) return;

        root.addEventListener('click', function (ev) {
            var btn = ev.target.closest('[data-pmis-export]');
            if (!btn || !root.contains(btn)) return;
            ev.preventDefault();
            var key = btn.getAttribute('data-pmis-export');
            var fmt = (btn.getAttribute('data-export-fmt') || 'csv').toLowerCase();
            var rows = REPORT_ROWS[key];
            if (!rows) return;

            if (fmt === 'csv') {
                downloadCsv('pmis-' + key + '.csv', rows);
            } else {
                openPrintTitle(rows[0] ? rows[0][1] : 'PMIS Report');
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
