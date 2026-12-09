(function (root) {
    'use strict';

    function add(sum, n) { return sum + n; }

    function zeros(n) {
        var out = [];
        for (var i = 0; i < n; i++) out.push(0);
        return out;
    }

    function allocate(rowTargets, colTargets) {
        var rows = rowTargets.length;
        var cols = colTargets.length;
        var total = rowTargets.reduce(add, 0);
        var seed = [];
        for (var r = 0; r < rows; r++) {
            seed[r] = [];
            for (var c = 0; c < cols; c++) {
                seed[r][c] = total ? (rowTargets[r] * colTargets[c]) / total : 0;
            }
        }
        for (var iter = 0; iter < 30; iter++) {
            for (var r = 0; r < rows; r++) {
                var rowSum = seed[r].reduce(add, 0);
                var factor = rowSum ? rowTargets[r] / rowSum : 0;
                for (var c = 0; c < cols; c++) seed[r][c] *= factor;
            }
            for (var c = 0; c < cols; c++) {
                var colSum = 0;
                for (var r = 0; r < rows; r++) colSum += seed[r][c];
                var factor = colSum ? colTargets[c] / colSum : 0;
                for (var r = 0; r < rows; r++) seed[r][c] *= factor;
            }
        }
        var matrix = [];
        var got = zeros(cols);
        for (var r = 0; r < rows; r++) {
            var floors = seed[r].map(function (value) { return Math.floor(value); });
            var need = rowTargets[r] - floors.reduce(add, 0);
            var rank = seed[r].map(function (value, index) {
                return { index: index, frac: value - Math.floor(value) };
            }).sort(function (a, b) { return b.frac - a.frac; });
            for (var n = 0; n < need; n++) floors[rank[n % cols].index] += 1;
            matrix.push(floors);
            for (var c = 0; c < cols; c++) got[c] += floors[c];
        }
        var guard = 0;
        while (guard++ < 20000) {
            var high = -1;
            var low = -1;
            for (var c = 0; c < cols; c++) {
                if (got[c] > colTargets[c] && (high < 0 || got[c] - colTargets[c] > got[high] - colTargets[high])) high = c;
                if (got[c] < colTargets[c] && (low < 0 || colTargets[c] - got[c] > colTargets[low] - got[low])) low = c;
            }
            if (high < 0 || low < 0) break;
            var moved = false;
            for (var r = 0; r < rows; r++) {
                if (matrix[r][high] > 0) {
                    matrix[r][high] -= 1;
                    matrix[r][low] += 1;
                    got[high] -= 1;
                    got[low] += 1;
                    moved = true;
                    break;
                }
            }
            if (!moved) break;
        }
        return matrix;
    }

    function allocateWithMins(rowTargets, colTargets, mins) {
        var rowsLeft = rowTargets.slice();
        var colsLeft = colTargets.slice();
        mins.forEach(function (row, r) {
            row.forEach(function (value, c) {
                rowsLeft[r] -= value;
                colsLeft[c] -= value;
            });
        });
        var extra = allocate(rowsLeft, colsLeft);
        return extra.map(function (row, r) {
            return row.map(function (value, c) { return value + mins[r][c]; });
        });
    }

    function spread(total, weights) {
        var sum = weights.reduce(add, 0);
        if (!total || !sum) return weights.map(function () { return 0; });
        var raw = weights.map(function (weight) { return total * weight / sum; });
        var floors = raw.map(function (value) { return Math.floor(value); });
        var left = total - floors.reduce(add, 0);
        var rank = raw.map(function (value, index) {
            return { index: index, frac: value - Math.floor(value) };
        }).sort(function (a, b) { return b.frac - a.frac; });
        for (var n = 0; n < left; n++) floors[rank[n].index] += 1;
        return floors;
    }

    function ensureMin(values, index, minimum) {
        if (index < 0 || values[index] >= minimum) return;
        var need = minimum - values[index];
        values[index] = minimum;
        while (need > 0) {
            var donor = -1;
            var best = 0;
            for (var i = 0; i < values.length; i++) {
                if (i !== index && values[i] > best) {
                    best = values[i];
                    donor = i;
                }
            }
            if (donor < 0) return;
            var take = Math.min(need, values[donor]);
            values[donor] -= take;
            need -= take;
        }
    }

    var ISLANDS = [
        { province: 'Shefa', island: 'Efate', received: 12400, grown: 9613, institutions: 32, reported: 28, zero: 2, missing: 2, farmers: 48, supplied: 24 },
        { province: 'Shefa', island: 'Emae', received: 480, grown: 432, institutions: 3, reported: 2, zero: 0, missing: 1, farmers: 4, supplied: 2 },
        { province: 'Sanma', island: 'Santo', received: 6200, grown: 5270, institutions: 18, reported: 15, zero: 1, missing: 2, farmers: 28, supplied: 14 },
        { province: 'Sanma', island: 'Malo', received: 350, grown: 315, institutions: 2, reported: 2, zero: 0, missing: 0, farmers: 4, supplied: 2 },
        { province: 'Tafea', island: 'Tanna', received: 2800, grown: 2464, institutions: 10, reported: 8, zero: 1, missing: 1, farmers: 16, supplied: 8 },
        { province: 'Tafea', island: 'Erromango', received: 220, grown: 176, institutions: 2, reported: 1, zero: 1, missing: 0, farmers: 4, supplied: 1 },
        { province: 'Malampa', island: 'Malekula', received: 2100, grown: 1785, institutions: 8, reported: 7, zero: 0, missing: 1, farmers: 14, supplied: 7 },
        { province: 'Malampa', island: 'Ambrym', received: 420, grown: 378, institutions: 2, reported: 2, zero: 0, missing: 0, farmers: 4, supplied: 2 },
        { province: 'Penama', island: 'Pentecost', received: 980, grown: 784, institutions: 4, reported: 3, zero: 1, missing: 0, farmers: 8, supplied: 4 },
        { province: 'Penama', island: 'Ambae', received: 450, grown: 405, institutions: 2, reported: 2, zero: 0, missing: 0, farmers: 4, supplied: 2 },
        { province: 'Torba', island: 'Vanua Lava', received: 600, grown: 518, institutions: 1, reported: 1, zero: 0, missing: 0, farmers: 4, supplied: 2 },
        { province: 'Torba', island: 'Gaua', received: 0, grown: 0, institutions: 1, reported: 0, zero: 0, missing: 1, farmers: 4, supplied: 0 }
    ];

    var TYPES = [
        { id: 'uncoded', label: 'Not coded to a type', received: 15880, institutions: 27, color: 'linear-gradient(90deg,#64748b,#94a3b8)' },
        { id: 'schools', label: 'Schools', received: 4500, institutions: 28, color: 'linear-gradient(90deg,#1e40af,#3b82f6)' },
        { id: 'hospitals', label: 'Hospitals', received: 2400, institutions: 12, color: 'linear-gradient(90deg,#0369a1,#0ea5e9)' },
        { id: 'correctional', label: 'Correctional', received: 2100, institutions: 6, color: 'linear-gradient(90deg,#4c1d95,#7c3aed)' },
        { id: 'boarding', label: 'Boarding', received: 1500, institutions: 8, color: 'linear-gradient(90deg,#b45309,#f59e0b)' },
        { id: 'disaster', label: 'Disaster relief', received: 620, institutions: 4, color: 'linear-gradient(90deg,#0f766e,#14b8a6)' }
    ];

    var GROUPS = [
        { id: 'protein', label: 'Protein foods', received: 12450 },
        { id: 'vegetables', label: 'Vegetables', received: 8300 },
        { id: 'fruit', label: 'Fruit', received: 6200 },
        { id: 'staples', label: 'Staples and other foods', received: 50 }
    ];

    var ITEMS = [
        { name: 'Chicken', group: 'protein', kg: 4500, color: 'linear-gradient(90deg,#15803d,#22c55e)' },
        { name: 'Fish', group: 'protein', kg: 3200, color: 'linear-gradient(90deg,#0369a1,#38bdf8)' },
        { name: 'Cabbage', group: 'vegetables', kg: 2800, color: 'linear-gradient(90deg,#65a30d,#84cc16)' },
        { name: 'Beef', group: 'protein', kg: 2400, color: 'linear-gradient(90deg,#b91c1c,#ef4444)' },
        { name: 'Banana', group: 'fruit', kg: 1700, color: 'linear-gradient(90deg,#ca8a04,#eab308)' },
        { name: 'Eggs', group: 'protein', kg: 1300, color: 'linear-gradient(90deg,#78716c,#a8a29e)' },
        { name: 'Tomato', group: 'vegetables', kg: 1100, color: 'linear-gradient(90deg,#c2410c,#f97316)' }
    ];

    var MONTHS = [
        { id: '2025-04', label: 'Apr 2025', factor: 0.86, grownShift: -0.03 },
        { id: '2025-05', label: 'May 2025', factor: 0.88, grownShift: -0.02 },
        { id: '2025-06', label: 'Jun 2025', factor: 0.90, grownShift: -0.01 },
        { id: '2025-07', label: 'Jul 2025', factor: 0.92, grownShift: 0.01 },
        { id: '2025-08', label: 'Aug 2025', factor: 0.94, grownShift: 0.02 },
        { id: '2025-09', label: 'Sep 2025', factor: 0.91, grownShift: 0.04 },
        { id: '2025-10', label: 'Oct 2025', factor: 0.95, grownShift: 0.02 },
        { id: '2025-11', label: 'Nov 2025', factor: 0.97, grownShift: 0.01 },
        { id: '2025-12', label: 'Dec 2025', factor: 0.93, grownShift: -0.01 },
        { id: '2026-01', label: 'Jan 2026', factor: 0.84, grownShift: -0.02 },
        { id: '2026-02', label: 'Feb 2026', factor: 0.96, grownShift: 0.01 },
        { id: '2026-03', label: 'Mar 2026', factor: 1, grownShift: 0 }
    ];

    var OUTSTANDING = { protein: 550, vegetables: 600, fruit: 400, staples: 100 };
    var SPEND_TOTAL = 18400000;
    var FARMER_VALUE_TOTAL = 15100000;
    var AWAITING_TOTAL = 3200000;
    var NATIONAL_RECEIVED = 27000;
    var NATIONAL_GROWN = 22140;

    var NAMED_ORDERS = [
        {
            id: 'ord-pvcs-veg',
            province: 'Shefa', island: 'Efate', type: 'schools', group: 'vegetables',
            institution: 'Port Vila Central School',
            ordered: 100, received: 70, outstanding: 30,
            expected: '20 Mar 2026', officer: 'Marie Kalotiti', status: 'Late',
            detail: 'The school ordered 100 kg of vegetables and 70 kg was received. 30 kg is still outstanding.'
        },
        {
            id: 'ord-lug-fish',
            province: 'Sanma', island: 'Santo', type: 'schools', group: 'protein',
            institution: 'Luganville Secondary School',
            ordered: 80, received: 50, outstanding: 30,
            expected: '18 Mar 2026', officer: 'Thomas Bani', status: 'Late',
            detail: 'The school ordered 80 kg of fish and 50 kg was received. 30 kg is still outstanding.'
        }
    ];

    var OVERDUE = [
        { institution: 'Mele School', province: 'Shefa', island: 'Efate', type: 'schools', officer: 'Alice Ialu' },
        { institution: 'Port Vila Boarding Centre', province: 'Shefa', island: 'Efate', type: 'boarding', officer: 'Jean Tasso' },
        { institution: 'Emae Primary School', province: 'Shefa', island: 'Emae', type: 'schools', officer: 'Ruth Mael' },
        { institution: 'Luganville Hospital', province: 'Sanma', island: 'Santo', type: 'hospitals', officer: 'Peter Vira' },
        { institution: 'Santo Boarding School', province: 'Sanma', island: 'Santo', type: 'boarding', officer: 'Mary Nalau' },
        { institution: 'Isangel School', province: 'Tafea', island: 'Tanna', type: 'schools', officer: 'David Iau' },
        { institution: 'Lakatoro Health Centre', province: 'Malampa', island: 'Malekula', type: 'hospitals', officer: 'Susan Kalsakau' },
        { institution: 'Gaua School', province: 'Torba', island: 'Gaua', type: 'schools', officer: 'Paul Wogale' }
    ];

    var FOOD_FLAGS = [
        { institution: 'Port Vila Correctional Centre', province: 'Shefa', island: 'Efate', type: 'correctional', group: 'Protein foods', officer: 'Sgt. Peter Kai', flagged: '10 Mar 2026', due: '17 Mar 2026', issue: '0.28 kg of protein foods received per person, below the 0.5 kg target.' },
        { institution: 'Vila Central Hospital', province: 'Shefa', island: 'Efate', type: 'hospitals', group: 'Protein foods', officer: 'Dr. Helen Bule', flagged: '8 Mar 2026', due: '15 Mar 2026', issue: '0.41 kg of protein foods received per person, below the 0.5 kg target.' },
        { institution: 'Luganville Secondary School', province: 'Sanma', island: 'Santo', type: 'schools', group: 'Protein foods', officer: 'Thomas Bani', flagged: '11 Mar 2026', due: '18 Mar 2026', issue: '0.44 kg of protein foods received per person, below the 0.5 kg target.' },
        { institution: 'Lenakel Hospital', province: 'Tafea', island: 'Tanna', type: 'hospitals', group: 'Vegetables', officer: 'Susan Kalsakau', flagged: '12 Mar 2026', due: '19 Mar 2026', issue: 'Vegetable receipts cover fewer food types than the diversity target.' },
        { institution: 'Port Vila Correctional Centre', province: 'Shefa', island: 'Efate', type: 'correctional', group: 'Vegetables', officer: 'Sgt. Peter Kai', flagged: '18 Mar 2026', due: '25 Mar 2026', issue: 'Vegetable weight received per person is below the comparison institutions this month.' },
        { institution: 'Luganville Secondary School', province: 'Sanma', island: 'Santo', type: 'schools', group: 'Fruit', officer: 'Thomas Bani', flagged: '14 Mar 2026', due: '21 Mar 2026', issue: 'Fruit weight received is below this institution’s monthly target.' },
        { institution: 'Lenakel Hospital', province: 'Tafea', island: 'Tanna', type: 'hospitals', group: 'Fruit', officer: 'Susan Kalsakau', flagged: '21 Mar 2026', due: '28 Mar 2026', issue: 'Fruit weight received per person is below the monthly target.' }
    ];

    function typeIndex(id) {
        for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return i;
        return -1;
    }

    function islandIndex(name) {
        for (var i = 0; i < ISLANDS.length; i++) if (ISLANDS[i].island === name) return i;
        return -1;
    }

    function buildCells() {
        var instMins = ISLANDS.map(function () { return zeros(TYPES.length); });
        function pin(island, type) {
            instMins[islandIndex(island)][typeIndex(type)] = 1;
        }
        pin('Efate', 'schools');
        pin('Efate', 'hospitals');
        pin('Efate', 'correctional');
        pin('Efate', 'boarding');
        pin('Emae', 'schools');
        pin('Santo', 'schools');
        pin('Santo', 'hospitals');
        pin('Santo', 'boarding');
        pin('Tanna', 'schools');
        pin('Tanna', 'hospitals');
        pin('Malekula', 'hospitals');
        pin('Gaua', 'schools');

        var instMatrix = allocateWithMins(
            ISLANDS.map(function (row) { return row.institutions; }),
            TYPES.map(function (row) { return row.institutions; }),
            instMins
        );
        var kgMatrix = allocate(
            ISLANDS.map(function (row) { return row.received; }),
            TYPES.map(function (row) { return row.received; })
        );

        var cells = [];
        ISLANDS.forEach(function (island, r) {
            var statusMins = TYPES.map(function () { return [0, 0, 0]; });
            OVERDUE.forEach(function (row) {
                if (row.island === island.island) statusMins[typeIndex(row.type)][2] = 1;
            });
            var status = allocateWithMins(
                instMatrix[r],
                [island.reported, island.zero, island.missing],
                statusMins
            );
            TYPES.forEach(function (type, c) {
                cells.push({
                    province: island.province,
                    island: island.island,
                    type: type.id,
                    typeLabel: type.label,
                    color: type.color,
                    institutions: instMatrix[r][c],
                    reported: status[c][0],
                    zero: status[c][1],
                    missing: status[c][2],
                    received: kgMatrix[r][c],
                    grownShare: island.received ? island.grown / island.received : 0,
                    farmers: c === 0 ? island.farmers : 0,
                    supplied: c === 0 ? island.supplied : 0
                });
            });
        });

        var groupMatrix = allocate(
            cells.map(function (cell) { return cell.received; }),
            GROUPS.map(function (group) { return group.received; })
        );
        cells.forEach(function (cell, index) {
            cell.groups = {};
            GROUPS.forEach(function (group, g) {
                var kg = groupMatrix[index][g];
                var grown = Math.round(kg * cell.grownShare);
                if (grown > kg) grown = kg;
                cell.groups[group.id] = { grown: grown, imported: kg - grown };
            });
        });

        var grownNow = 0;
        cells.forEach(function (cell) {
            GROUPS.forEach(function (group) { grownNow += cell.groups[group.id].grown; });
        });
        var guard = 0;
        while (grownNow !== NATIONAL_GROWN && guard++ < 5000) {
            var step = grownNow > NATIONAL_GROWN ? -1 : 1;
            var pick = null;
            cells.forEach(function (cell) {
                GROUPS.forEach(function (group) {
                    var bucket = cell.groups[group.id];
                    if (step < 0 && bucket.grown > 0) pick = bucket;
                    if (step > 0 && bucket.imported > 0) pick = bucket;
                });
            });
            if (!pick) break;
            pick.grown += step;
            pick.imported -= step;
            grownNow += step;
        }

        GROUPS.forEach(function (group) {
            var weights = cells.map(function (cell) {
                return cell.groups[group.id].grown + cell.groups[group.id].imported;
            });
            var shares = spread(OUTSTANDING[group.id], weights);
            if (group.id === 'vegetables') {
                ensureMin(shares, cells.findIndex(function (cell) {
                    return cell.island === 'Efate' && cell.type === 'schools';
                }), 30);
            }
            if (group.id === 'protein') {
                ensureMin(shares, cells.findIndex(function (cell) {
                    return cell.island === 'Santo' && cell.type === 'schools';
                }), 30);
            }
            cells.forEach(function (cell, index) {
                if (!cell.outstanding) cell.outstanding = {};
                cell.outstanding[group.id] = shares[index];
            });
        });
        return cells;
    }

    var CELLS = buildCells();

    function monthById(id) {
        for (var i = 0; i < MONTHS.length; i++) if (MONTHS[i].id === id) return MONTHS[i];
        return MONTHS[MONTHS.length - 1];
    }

    function reportingFor(cell, monthId) {
        var reported = cell.reported;
        var zero = cell.zero;
        var missing = cell.missing;
        if (monthId !== '2026-03') {
            if (monthId === '2026-01') {
                if (cell.island === 'Efate' && cell.type === 'schools') {
                    var take = Math.min(4, reported);
                    reported -= take;
                    missing += take;
                }
            } else {
                reported += missing;
                missing = 0;
            }
        }
        return { reported: reported, zero: zero, missing: missing };
    }

    function kgFor(cell, groupId, month) {
        var base = cell.groups[groupId];
        var received = base.grown + base.imported;
        if (month.id === '2026-03') return { grown: base.grown, imported: base.imported, received: received };
        var nextReceived = Math.round(received * month.factor);
        var share = received ? base.grown / received : 0;
        var nextShare = Math.min(0.98, Math.max(0.05, share + month.grownShift));
        var grown = Math.round(nextReceived * nextShare);
        if (grown > nextReceived) grown = nextReceived;
        return { grown: grown, imported: nextReceived - grown, received: nextReceived };
    }

    function matches(cell, filters) {
        if (filters.province && cell.province !== filters.province) return false;
        if (filters.island && cell.island !== filters.island) return false;
        if (filters.type && cell.type !== filters.type) return false;
        return true;
    }

    function placeMatches(row, filters) {
        if (filters.province && row.province !== filters.province) return false;
        if (filters.island && row.island !== filters.island) return false;
        if (filters.type && row.type !== filters.type) return false;
        return true;
    }

    function targetPct() {
        if (!root.document) return 85;
        var input = document.getElementById('fpi-set-sourcing');
        var value = input ? Number(input.value) : 85;
        return value > 0 ? value : 85;
    }

    function liveFarmerExtra() {
        if (!root.document) return 0;
        var nav = document.getElementById('fpi-nav-farmers');
        var live = nav ? parseInt(nav.textContent, 10) : 142;
        if (!live || live < 142) return 0;
        return live - 142;
    }

    function summarize(filters) {
        var month = monthById(filters.month || '2026-03');
        var selected = CELLS.filter(function (cell) { return matches(cell, filters); });
        var groups = {};
        GROUPS.forEach(function (group) { groups[group.id] = { grown: 0, imported: 0, received: 0, outstanding: 0 }; });
        var types = {};
        TYPES.forEach(function (type) { types[type.id] = { label: type.label, color: type.color, received: 0, grown: 0 }; });
        var provinces = {};
        var institutions = 0;
        var reported = 0;
        var zero = 0;
        var missing = 0;

        selected.forEach(function (cell) {
            var counts = reportingFor(cell, month.id);
            institutions += cell.institutions;
            reported += counts.reported;
            zero += counts.zero;
            missing += counts.missing;
            if (!provinces[cell.province]) {
                provinces[cell.province] = { province: cell.province, institutions: 0, reported: 0, zero: 0, missing: 0, received: 0, grown: 0 };
            }
            var province = provinces[cell.province];
            province.institutions += cell.institutions;
            province.reported += counts.reported;
            province.zero += counts.zero;
            province.missing += counts.missing;
            GROUPS.forEach(function (group) {
                var kg = kgFor(cell, group.id, month);
                groups[group.id].grown += kg.grown;
                groups[group.id].imported += kg.imported;
                groups[group.id].received += kg.received;
                var outstanding = month.id === '2026-03' ? cell.outstanding[group.id] : Math.round(cell.outstanding[group.id] * month.factor);
                groups[group.id].outstanding += outstanding;
                types[cell.type].received += kg.received;
                types[cell.type].grown += kg.grown;
                province.received += kg.received;
                province.grown += kg.grown;
            });
        });

        var received = 0;
        var grown = 0;
        var outstanding = 0;
        GROUPS.forEach(function (group) {
            received += groups[group.id].received;
            grown += groups[group.id].grown;
            outstanding += groups[group.id].outstanding;
        });

        var farmers = 0;
        var supplied = 0;
        ISLANDS.forEach(function (island) {
            if (filters.province && island.province !== filters.province) return;
            if (filters.island && island.island !== filters.island) return;
            farmers += island.farmers;
            var suppliedCount = month.id === '2026-03' ? island.supplied : Math.min(island.farmers, Math.round(island.supplied * month.factor));
            supplied += suppliedCount;
        });
        if (!filters.type && !filters.province && !filters.island) farmers += liveFarmerExtra();

        var items = ITEMS.map(function (item) {
            var national = GROUPS.filter(function (group) { return group.id === item.group; })[0].received;
            var kg = national ? Math.round(item.kg * groups[item.group].received / national) : 0;
            return { name: item.name, kg: kg, color: item.color };
        });

        return {
            month: month,
            filters: filters,
            received: received,
            grown: grown,
            imported: received - grown,
            ordered: received + outstanding,
            outstanding: outstanding,
            groups: groups,
            types: types,
            items: items,
            provinces: provinces,
            institutions: institutions,
            reported: reported,
            zero: zero,
            missing: missing,
            farmers: farmers,
            supplied: supplied,
            spend: Math.round(received * SPEND_TOTAL / NATIONAL_RECEIVED),
            farmerValue: Math.round(grown * FARMER_VALUE_TOTAL / NATIONAL_GROWN),
            awaiting: Math.round(grown * AWAITING_TOTAL / NATIONAL_GROWN),
            typeFilterNote: !!filters.type
        };
    }

    function dueLabel(month) {
        var names = { '2026-03': '5 Mar 2026', '2026-01': '5 Jan 2026' };
        return names[month.id] || '5 ' + month.label;
    }

    function issuesFor(filters) {
        var month = monthById(filters.month || '2026-03');
        var rows = [];
        if (month.id === '2026-03' || month.id === '2026-01') {
            OVERDUE.forEach(function (row) {
                if (!placeMatches(row, filters)) return;
                rows.push({
                    kind: 'overdue',
                    institution: row.institution,
                    issue: 'Monthly report not submitted. No zero-purchase report was filed either.',
                    officer: row.officer,
                    due: dueLabel(month),
                    status: 'Overdue',
                    route: 'institutions',
                    routeLabel: 'Open institution register',
                    fields: [
                        ['Institution', row.institution],
                        ['Issue', 'Overdue report'],
                        ['Province', row.province],
                        ['Island', row.island],
                        ['Institution type', TYPES[typeIndex(row.type)].label],
                        ['Responsible officer', row.officer],
                        ['Due date', dueLabel(month)],
                        ['Status', 'Overdue'],
                        ['What was received', 'No report. This institution is not counted in food received.']
                    ]
                });
            });
        }
        if (month.id === '2026-01' && (!filters.island || filters.island === 'Efate') && (!filters.province || filters.province === 'Shefa') && (!filters.type || filters.type === 'schools')) {
            rows.push({
                kind: 'overdue',
                institution: 'Four further Efate schools',
                issue: 'January reports are still outstanding for four Efate schools.',
                officer: 'Shefa provincial officer',
                due: '5 Jan 2026',
                status: 'Overdue',
                route: 'institutions',
                routeLabel: 'Open institution register',
                fields: [
                    ['Institution', 'Four further Efate schools'],
                    ['Issue', 'Overdue reports'],
                    ['Province', 'Shefa'],
                    ['Island', 'Efate'],
                    ['Institution type', 'Schools'],
                    ['Responsible officer', 'Shefa provincial officer'],
                    ['Due date', '5 Jan 2026'],
                    ['Status', 'Overdue'],
                    ['Count', '4 institutions have not submitted a report']
                ]
            });
        }
        if (month.id === '2026-03') {
            NAMED_ORDERS.forEach(function (row) {
                if (!placeMatches(row, filters)) return;
                rows.push({
                    kind: 'late',
                    institution: row.institution,
                    issue: row.detail,
                    officer: row.officer,
                    due: row.expected,
                    status: 'Late',
                    route: 'issues',
                    routeLabel: 'Show issues requiring action',
                    fields: [
                        ['Institution', row.institution],
                        ['Issue', 'Late delivery'],
                        ['Food group', GROUPS.filter(function (group) { return group.id === row.group; })[0].label],
                        ['Quantity ordered', row.ordered + ' kg'],
                        ['Quantity received', row.received + ' kg'],
                        ['Outstanding', row.outstanding + ' kg'],
                        ['Expected delivery date', row.expected],
                        ['Responsible officer', row.officer],
                        ['Status', 'Late'],
                        ['Counted in Food received', row.received + ' kg. The outstanding quantity is not counted.']
                    ]
                });
            });
            FOOD_FLAGS.forEach(function (row) {
                if (!placeMatches(row, filters)) return;
                rows.push({
                    kind: 'flag',
                    institution: row.institution,
                    issue: row.issue,
                    officer: row.officer,
                    due: row.due,
                    status: 'Open',
                    route: 'purchase-history',
                    routeLabel: 'Open purchase history',
                    fields: [
                        ['Institution', row.institution],
                        ['Issue', 'Food-group flag'],
                        ['Food group', row.group],
                        ['Reason', row.issue],
                        ['Flagged', row.flagged],
                        ['Responsible officer', row.officer],
                        ['Due date', row.due],
                        ['Status', 'Open'],
                        ['Basis', 'Purchase and delivery records. This is not a measure of meals eaten.']
                    ]
                });
            });
        }
        return rows;
    }

    function ordersFor(view) {
        var rows = [];
        var namedOrdered = 0;
        var namedReceived = 0;
        var namedOutstanding = 0;
        if (view.month.id === '2026-03') {
            NAMED_ORDERS.forEach(function (row) {
                if (!placeMatches(row, view.filters)) return;
                namedOrdered += row.ordered;
                namedReceived += row.received;
                namedOutstanding += row.outstanding;
                rows.push(row);
            });
        }
        var otherOutstanding = view.outstanding - namedOutstanding;
        var otherReceived = view.received - namedReceived;
        var otherOrdered = view.ordered - namedOrdered;
        if (otherOutstanding > 0 || otherReceived > 0) {
            rows.push({
                id: 'ord-other',
                institution: 'Other orders in this view',
                ordered: otherOrdered,
                received: otherReceived,
                outstanding: otherOutstanding,
                expected: 'Various dates in ' + view.month.label,
                officer: 'Institution officers',
                status: otherOutstanding > 0 ? 'Part received' : 'Received',
                detail: 'Remaining orders after the named deliveries. Received quantity is included in Food received. Outstanding quantity is not.',
                group: ''
            });
        }
        return rows;
    }

    function fmtKg(n) { return Math.round(n).toLocaleString() + ' kg'; }

    function fmtVt(n) {
        var value = Math.round(n);
        if (Math.abs(value) >= 1000000) {
            var millions = Math.round(value / 100000) / 10;
            var text = millions.toFixed(1).replace(/\.0$/, '');
            return 'VT ' + text + 'M';
        }
        return 'VT ' + value.toLocaleString();
    }

    function fmtPct(grown, received) {
        if (!received) return '—';
        var pct = grown / received * 100;
        var rounded = Math.round(pct * 10) / 10;
        return (rounded % 1 === 0 ? String(rounded.toFixed(0)) : rounded.toFixed(1)) + '%';
    }

    function variancePhrase(grown, received, target) {
        if (!received) return 'No food received in this view';
        var points = Math.round((grown / received * 100 - target) * 10) / 10;
        var abs = Math.abs(points);
        var unit = abs === 1 ? 'percentage point' : 'percentage points';
        var number = abs % 1 === 0 ? String(abs.toFixed(0)) : abs.toFixed(1);
        if (points < 0) return number + ' ' + unit + ' below the ' + target + '% target';
        if (points > 0) return number + ' ' + unit + ' above the ' + target + '% target';
        return 'at the ' + target + '% target';
    }

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function setText(id, text) {
        var el = document.getElementById(id);
        if (el) el.textContent = text;
    }

    function scrollToEl(el) {
        if (!el) return;
        var top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 16);
        var scroller = document.scrollingElement || document.documentElement;
        scroller.scrollTop = top;
        window.requestAnimationFrame(function () { scroller.scrollTop = top; });
    }

    function openRecord(record) {
        var title = document.getElementById('fpi-detail-title');
        var body = document.getElementById('fpi-detail-body');
        var dialog = document.getElementById('fpi-detail');
        var openBtn = document.getElementById('fpi-detail-open');
        if (!dialog || !body) return;
        if (title) title.textContent = record.institution || 'Record';
        body.innerHTML = '';
        (record.fields || []).forEach(function (field) {
            var dt = document.createElement('dt');
            dt.textContent = field[0];
            var dd = document.createElement('dd');
            dd.textContent = field[1];
            body.appendChild(dt);
            body.appendChild(dd);
        });
        if (openBtn) {
            openBtn.hidden = !record.route;
            openBtn.textContent = record.routeLabel || 'Open record';
            openBtn.onclick = function () {
                dialog.hidden = true;
                if (record.route === 'orders' || record.route === 'issues') scrollToEl(document.getElementById('fpi-action-issues'));
                else if (record.route) location.hash = record.route;
            };
        }
        dialog.hidden = false;
    }

    var BAR = '#1e40af';
    var BAR_ALERT = '#b91c1c';

    function bar(label, valueText, max, value, color, note) {
        var width = max > 0 ? Math.max(value ? 8 : 0, Math.round(value / max * 100)) : 0;
        return '<div class="fpi-hbar"><div class="fpi-hbar-top"><span>' + esc(label) + '</span><span>' +
            esc(valueText) + '</span></div><div class="fpi-hbar-track"><div class="fpi-hbar-fill" style="width:' +
            width + '%;background:' + color + '"></div></div>' +
            (note ? '<div class="fpi-hbar-note">' + esc(note) + '</div>' : '') + '</div>';
    }

    function renderTrend(filters, target) {
        var host = document.getElementById('fpi-trend');
        if (!host) return;
        var points = MONTHS.map(function (month) {
            var view = summarize({ month: month.id, province: filters.province, island: filters.island, type: filters.type });
            var rate = view.received ? view.grown / view.received * 100 : null;
            return { label: month.label, rate: rate, missing: view.missing, received: view.received };
        });
        var width = 640;
        var height = 220;
        var left = 36;
        var right = 12;
        var top = 16;
        var bottom = 36;
        var minY = 70;
        var maxY = 100;
        function x(index) { return left + (width - left - right) * (points.length === 1 ? 0 : index / (points.length - 1)); }
        function y(rate) { return top + (height - top - bottom) * (1 - (rate - minY) / (maxY - minY)); }
        var targetY = y(target);
        var line = points.map(function (point, index) {
            return (index ? 'L' : 'M') + x(index).toFixed(1) + ' ' + y(point.rate == null ? minY : point.rate).toFixed(1);
        }).join(' ');
        var dots = points.map(function (point, index) {
            var incomplete = point.missing > 0;
            var title = point.label + ': ' + (point.rate == null ? 'no food received' : (Math.round(point.rate * 10) / 10) + '%');
            if (incomplete) title += ' · incomplete, ' + point.missing + ' report' + (point.missing === 1 ? '' : 's') + ' not submitted';
            return '<circle cx="' + x(index).toFixed(1) + '" cy="' + y(point.rate == null ? minY : point.rate).toFixed(1) +
                '" r="4.5" fill="' + (incomplete ? BAR_ALERT : '#1e3a5f') + '"><title>' + esc(title) + '</title></circle>';
        }).join('');
        var labels = points.map(function (point, index) {
            return '<text x="' + x(index).toFixed(1) + '" y="' + (height - 12) + '" text-anchor="middle" font-size="9" fill="#64748b">' +
                esc(point.label.slice(0, 3)) + '</text>';
        }).join('');
        host.innerHTML = '<svg class="fpi-trend-svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Vanuatu-grown share of food received over 12 months">' +
            '<line x1="' + left + '" y1="' + targetY.toFixed(1) + '" x2="' + (width - right) + '" y2="' + targetY.toFixed(1) + '" stroke="#64748b" stroke-dasharray="5 4" stroke-width="1.5"></line>' +
            '<text x="' + (width - right) + '" y="' + (targetY - 6).toFixed(1) + '" text-anchor="end" font-size="11" fill="#64748b">' + target + '% target</text>' +
            '<path d="' + line + '" fill="none" stroke="#1e3a5f" stroke-width="2.5"></path>' + dots + labels + '</svg>' +
            '<p class="fpi-trend-key"><span class="fpi-key-dot"></span> Complete month <span class="fpi-key-dot is-incomplete"></span> Incomplete — reports still coming in <span class="fpi-key-line"></span> ' + target + '% target</p>';
        var note = document.getElementById('fpi-trend-note');
        if (note) {
            var incomplete = points.filter(function (point) { return point.missing > 0; }).map(function (point) { return point.label; });
            note.textContent = incomplete.length
                ? 'Red points are incomplete: ' + incomplete.join(', ') + '. Their rate uses food received so far, so a lower point can mean reports are still coming in.'
                : 'Every month in this view has a report from each expected institution.';
        }
    }

    var latest = null;
    var chartToken = 0;
    var PROVINCE_ORDER = ['Shefa', 'Sanma', 'Tafea', 'Malampa', 'Penama', 'Torba'];

    function markAlert(id, on) {
        var el = document.getElementById(id);
        if (el) el.classList.toggle('is-alert', !!on);
    }

    function readFieldDashboard() {
        if (!root.localStorage) return null;
        try {
            var raw = localStorage.getItem('fpifsts_field_dashboard');
            return raw ? JSON.parse(raw) : null;
        } catch (err) {
            return null;
        }
    }

    function formatWhen(iso) {
        if (!iso) return '';
        var date = new Date(iso);
        if (isNaN(date.getTime())) return '';
        var names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        var hours = date.getHours();
        var minutes = date.getMinutes();
        return date.getDate() + ' ' + names[date.getMonth()] + ' ' + date.getFullYear() + ', ' +
            (hours < 10 ? '0' : '') + hours + ':' + (minutes < 10 ? '0' : '') + minutes;
    }

    function fieldRows(filters) {
        var snap = readFieldDashboard();
        if (!snap || !snap.purchases) return [];
        return snap.purchases.filter(function (row) {
            if (!row || row.status === 'saved') return false;
            if (filters && filters.province && row.province !== filters.province) return false;
            if (filters && filters.island && row.island !== filters.island) return false;
            return true;
        });
    }

    function stampField(filters) {
        var snap = readFieldDashboard();
        var when = snap && snap.syncedAt ? formatWhen(snap.syncedAt) : '';
        var el = document.getElementById('fpi-dash-synced');
        if (el) {
            el.textContent = when || 'No field sync yet';
            if (snap && snap.syncedAt) el.setAttribute('datetime', snap.syncedAt);
            else el.removeAttribute('datetime');
        }
        var note = document.getElementById('fpi-field-sync');
        if (!note) return;
        var rows = fieldRows(filters);
        var reports = (snap && snap.reports ? snap.reports : []).filter(function (row) {
            if (filters && filters.province && row.province && row.province !== filters.province) return false;
            if (filters && filters.island && row.island && row.island !== filters.island) return false;
            return true;
        });
        var reported = reports.filter(function (row) { return row.submitted; }).length;
        var expected = snap && snap.fieldExpected ? snap.fieldExpected : 0;
        if (!when) {
            note.textContent = 'No field entries synced yet. A phone delivery appears here after sync, with quantity received and quantity outstanding kept apart.';
            return;
        }
        var text = 'Last synced ' + when + '. Field reporting institutions / expected: ' + reported + ' / ' + expected + '.';
        if (!rows.length) {
            note.textContent = text + ' No synced purchase in this view.';
            return;
        }
        text += ' ' + rows.map(function (row) {
            if (row.weightPending) {
                return row.institution + ' · ' + row.food + ' · ' + row.orderedText + ' · weight not recorded, so it is not in the national kilogram total';
            }
            return row.institution + ' · ' + row.food + ' · ' + row.receivedKg.toLocaleString() + ' kg received · ' +
                row.outstandingKg.toLocaleString() + ' kg outstanding';
        }).join('. ') + '. These phone receipts stay beside the compiled national total.';
        note.textContent = text;
    }

    function stampUpdated(month) {
        var parts = String(month.id || '2026-03').split('-');
        var year = Number(parts[0]);
        var mon = Number(parts[1]);
        var date = new Date(year, mon, 0);
        var names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        var day = date.getDate();
        var el = document.getElementById('fpi-dash-updated');
        if (!el) return;
        el.textContent = day + ' ' + names[date.getMonth()] + ' ' + date.getFullYear();
        el.setAttribute('datetime', year + '-' + (mon < 10 ? '0' : '') + mon + '-' + (day < 10 ? '0' : '') + day);
    }

    function paintIssues(issues) {
        var issueHost = document.getElementById('fpi-issue-list');
        if (!issueHost) return;
        var rank = { flag: 0, overdue: 1, late: 2 };
        var rows = issues.slice().sort(function (a, b) {
            var left = rank[a.kind] == null ? 9 : rank[a.kind];
            var right = rank[b.kind] == null ? 9 : rank[b.kind];
            return left - right;
        });
        issueHost.innerHTML = rows.length ? rows.map(function (row, index) {
            var statusClass = row.status === 'Overdue' || row.status === 'Late' ? 'fpi-status-alert' : 'fpi-status-risk';
            return '<button type="button" class="fpi-issue" data-issue="' + index + '"><span class="fpi-issue-inst">' +
                esc(row.institution) + '</span><span>' + esc(row.issue) + '</span><span>' + esc(row.officer) +
                '</span><span>' + esc(row.due) + '</span><span class="fpi-status ' + statusClass + '">' + esc(row.status) + '</span></button>';
        }).join('') : '<p class="fpi-panel-note">No overdue reports, late deliveries, or food-group flags in this view.</p>';
        Array.prototype.forEach.call(issueHost.querySelectorAll('.fpi-issue'), function (button) {
            button.addEventListener('click', function () {
                openRecord(rows[Number(button.getAttribute('data-issue'))]);
            });
        });
        latest.issues = rows;
    }

    function paintCharts(token, filters, view, target) {
        if (token !== chartToken) return;
        renderTrend(filters, target);
        var provinceHost = document.getElementById('fpi-province-chart');
        if (provinceHost) {
            var rows = PROVINCE_ORDER.filter(function (name) { return view.provinces[name]; }).map(function (name) {
                return { name: name, row: view.provinces[name] };
            });
            var max = rows.reduce(function (highest, item) { return Math.max(highest, item.row.received); }, 0);
            provinceHost.innerHTML = rows.length ? rows.map(function (item) {
                var row = item.row;
                var submitted = row.reported + row.zero;
                var below = row.received && (row.grown / row.received * 100) < target;
                var attention = row.missing > 0 || below;
                var note = fmtPct(row.grown, row.received) + ' local · ' + variancePhrase(row.grown, row.received, target);
                if (row.missing) note += ' · ' + row.missing + (row.missing === 1 ? ' has' : ' have') + ' not submitted';
                return bar(
                    item.name + ' · ' + submitted + '/' + row.institutions + ' reporting',
                    fmtKg(row.received),
                    max,
                    row.received,
                    attention ? BAR_ALERT : BAR,
                    note
                );
            }).join('') : '<p class="fpi-panel-note">No institutions match these filters.</p>';
        }
        var itemHost = document.getElementById('fpi-item-chart');
        if (itemHost) {
            var itemMax = view.items.reduce(function (highest, item) { return Math.max(highest, item.kg); }, 0);
            itemHost.innerHTML = view.items.map(function (item) {
                return bar(item.name, fmtKg(item.kg), itemMax, item.kg, BAR);
            }).join('');
        }
    }

    function scheduleCharts(filters, view, target) {
        chartToken += 1;
        var token = chartToken;
        var run = function () { paintCharts(token, filters, view, target); };
        var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        var slow = !!(window.matchMedia && window.matchMedia('(max-width: 720px)').matches);
        if (connection && (connection.saveData || connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g')) slow = true;
        if (slow && window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 800 });
        else window.requestAnimationFrame(run);
    }

    function render(filters) {
        if (!root.document || !document.getElementById('view-national-dashboard')) return null;
        var target = targetPct();
        var view = summarize(filters);
        var issues = issuesFor(filters);
        var orders = ordersFor(view);
        var submitted = view.reported + view.zero;
        var flags = issues.filter(function (row) { return row.kind === 'flag'; });
        var groups = view.groups;
        latest = { view: view, issues: issues, orders: orders, target: target, filters: filters };

        stampUpdated(view.month);
        stampField(filters);
        setText('fpi-dash-reporting', submitted + ' of ' + view.institutions);
        setText('fpi-dash-reporting-sub', view.reported + ' with food received · ' + view.zero + ' reported zero · ' + view.missing + (view.missing === 1 ? ' has' : ' have') + ' not submitted');
        setText('fpi-dash-received', fmtKg(view.received));
        setText('fpi-dash-received-sub', [groups.protein.received, groups.vegetables.received, groups.fruit.received, groups.staples.received].map(function (n) {
            return n.toLocaleString();
        }).join(' + ') + ' kg');
        setText('fpi-dash-spend', fmtVt(view.spend));
        setText('fpi-dash-spend-sub', fmtVt(view.farmerValue) + ' to Vanuatu suppliers · ' + fmtVt(view.awaiting) + ' awaiting payment');
        setText('fpi-dash-rate', fmtPct(view.grown, view.received));
        setText('fpi-dash-rate-sub', variancePhrase(view.grown, view.received, target).replace(/^./, function (ch) { return ch.toUpperCase(); }));
        setText('fpi-dash-alerts', String(flags.length));
        setText('fpi-dash-alerts-sub', flags.length
            ? 'Food-group flags. Each row below opens the institution, food group, date and reason.'
            : 'No food-group flags in this view.');
        markAlert('fpi-card-reporting', view.missing > 0);
        markAlert('fpi-card-sourcing', !!(view.received && (view.grown / view.received * 100) < target));
        markAlert('fpi-card-alerts', flags.length > 0);

        var scope = document.getElementById('fpi-dash-scope');
        if (scope) {
            var province = filters.province || 'All provinces';
            var island = filters.island || 'All islands';
            var type = filters.type ? TYPES[typeIndex(filters.type)].label : 'All institution types';
            var text = view.month.label + ' · ' + province + ' · ' + island + ' · ' + type + '.';
            if (view.missing > 0) {
                text += ' This view is incomplete: ' + view.missing + (view.missing === 1 ? ' institution has' : ' institutions have') + ' not submitted a report.';
            }
            if (view.typeFilterNote) text += ' Farmer counts follow province and island. They are not split by institution type.';
            scope.textContent = text;
        }

        setText('fpi-food-note', 'Largest items by weight received. They are part of the ' + fmtKg(view.received) + ' food-received total.');
        paintIssues(issues);
        scheduleCharts(filters, view, target);
        return latest;
    }

    function openReporting() {
        if (!latest) return;
        var view = latest.view;
        var submitted = view.reported + view.zero;
        var fields = [
            ['Submitted a report', submitted + ' of ' + view.institutions],
            ['With food received', String(view.reported)],
            ['Reported zero receipts', String(view.zero)],
            ['Have not submitted', String(view.missing)],
            ['How to read this', 'A zero receipt is a submitted report. An institution that has not submitted is missing from the food total.']
        ];
        PROVINCE_ORDER.forEach(function (name) {
            var row = view.provinces[name];
            if (!row) return;
            fields.push([name, (row.reported + row.zero) + ' of ' + row.institutions + ' submitted · ' + row.reported + ' with food · ' + row.zero + ' zero · ' + row.missing + ' not submitted']);
        });
        latest.issues.filter(function (row) { return row.kind === 'overdue'; }).forEach(function (row) {
            fields.push([row.institution, row.officer + ' · due ' + row.due + ' · ' + row.status]);
        });
        openRecord({
            institution: 'Institutions reporting',
            fields: fields,
            route: 'issues',
            routeLabel: 'Show issues requiring action'
        });
    }

    function openReceived() {
        if (!latest) return;
        var view = latest.view;
        var groups = view.groups;
        var sum = [groups.protein.received, groups.vegetables.received, groups.fruit.received, groups.staples.received];
        var fields = [
            ['Food received', fmtKg(view.received)],
            ['Protein foods', fmtKg(groups.protein.received)],
            ['Vegetables', fmtKg(groups.vegetables.received)],
            ['Fruit', fmtKg(groups.fruit.received)],
            ['Staples and other foods', fmtKg(groups.staples.received)],
            ['Adds up', sum.map(function (n) { return n.toLocaleString(); }).join(' + ') + ' = ' + view.received.toLocaleString() + ' kg'],
            ['Quantity ordered', fmtKg(view.ordered)],
            ['Outstanding, not in the total', fmtKg(view.outstanding)],
            ['Not coded to an institution type', fmtKg(view.types.uncoded.received)]
        ];
        TYPES.forEach(function (type) {
            if (type.id === 'uncoded') return;
            fields.push([type.label, fmtKg(view.types[type.id].received)]);
        });
        latest.orders.forEach(function (row) {
            if (row.institution === 'Other orders in this view') return;
            fields.push([row.institution, 'Ordered ' + row.ordered.toLocaleString() + ' kg · received ' + row.received.toLocaleString() + ' kg · outstanding ' + row.outstanding.toLocaleString() + ' kg · expected ' + row.expected]);
        });
        fieldRows(latest.filters).forEach(function (row) {
            if (row.weightPending) {
                fields.push(['Field app · ' + row.institution, row.food + ' · ' + row.orderedText + ' · weight not recorded, excluded from the kilogram total']);
                return;
            }
            fields.push(['Field app · ' + row.institution, row.food + ' from ' + row.supplier + ' · ordered ' + row.orderedKg.toLocaleString() + ' kg · received ' + row.receivedKg.toLocaleString() + ' kg · outstanding ' + row.outstandingKg.toLocaleString() + ' kg · VT ' + row.totalVt.toLocaleString()]);
        });
        openRecord({ institution: 'Food received', fields: fields });
    }

    function openSpend() {
        if (!latest) return;
        var view = latest.view;
        openRecord({
            institution: 'Total spend',
            fields: [
                ['Total spend', fmtVt(view.spend)],
                ['To suppliers based in Vanuatu', fmtVt(view.farmerValue)],
                ['Awaiting payment', fmtVt(view.awaiting)],
                ['Remainder of this month’s spend', fmtVt(Math.max(0, view.spend - view.farmerValue))],
                ['Farmers who supplied', view.supplied + ' of ' + view.farmers + ' registered farmers'],
                ['How to read this', 'Total spend is not the local sourcing rate. A supplier based in Vanuatu can sell imported food.']
            ]
        });
    }

    function openSourcing() {
        if (!latest) return;
        var view = latest.view;
        var fields = [
            ['Vanuatu-grown share of food received', fmtPct(view.grown, view.received)],
            ['Grown in Vanuatu', fmtKg(view.grown)],
            ['Imported or unrecorded origin', fmtKg(view.imported)],
            ['Food received', fmtKg(view.received)],
            ['Target', latest.target + '%'],
            ['Variance', variancePhrase(view.grown, view.received, latest.target)],
            ['How to read this', 'This rate is the share of purchased weight grown in Vanuatu. It is not spending, and it is not the supplier’s location.']
        ];
        if (view.missing) fields.push(['Reporting', view.missing + (view.missing === 1 ? ' institution has' : ' institutions have') + ' not submitted, so this rate uses food received so far.']);
        openRecord({ institution: 'Local sourcing vs target', fields: fields });
    }

    function currentFilters() {
        function value(id) {
            var el = document.getElementById(id);
            return el ? el.value : '';
        }
        return {
            month: value('fpi-dash-month') || '2026-03',
            province: value('fpi-dash-province'),
            island: value('fpi-dash-island'),
            type: value('fpi-dash-type')
        };
    }

    function fillIslands() {
        var province = document.getElementById('fpi-dash-province');
        var island = document.getElementById('fpi-dash-island');
        if (!province || !island) return;
        var selected = island.value;
        var names = ISLANDS.filter(function (row) { return !province.value || row.province === province.value; });
        island.innerHTML = '<option value="">All islands</option>' + names.map(function (row) {
            return '<option value="' + esc(row.island) + '">' + esc(row.island) + '</option>';
        }).join('');
        island.value = names.some(function (row) { return row.island === selected; }) ? selected : '';
    }

    function exportView() {
        var filters = currentFilters();
        var view = summarize(filters);
        var issues = issuesFor(filters);
        var orders = ordersFor(view);
        var target = targetPct();
        var lines = [];
        function csv(cells) {
            return cells.map(function (cell) {
                var text = String(cell == null ? '' : cell);
                return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
            }).join(',');
        }
        lines.push(csv(['Section', 'Field', 'Value']));
        lines.push(csv(['Filters', 'Month', view.month.label]));
        lines.push(csv(['Filters', 'Province', filters.province || 'All']));
        lines.push(csv(['Filters', 'Island', filters.island || 'All']));
        lines.push(csv(['Filters', 'Institution type', filters.type ? TYPES[typeIndex(filters.type)].label : 'All']));
        lines.push(csv(['Summary', 'Registered institutions', view.institutions]));
        lines.push(csv(['Summary', 'Institutions reporting', (view.reported + view.zero) + ' of ' + view.institutions]));
        lines.push(csv(['Summary', 'Reported zero receipts', view.zero]));
        lines.push(csv(['Summary', 'Not submitted', view.missing]));
        lines.push(csv(['Summary', 'Food received (kg)', view.received]));
        lines.push(csv(['Summary', 'Quantity ordered (kg)', view.ordered]));
        lines.push(csv(['Summary', 'Outstanding (kg)', view.outstanding]));
        lines.push(csv(['Summary', 'Vanuatu-grown weight (kg)', view.grown]));
        lines.push(csv(['Summary', 'Vanuatu-grown share', fmtPct(view.grown, view.received)]));
        lines.push(csv(['Summary', 'Variance from target', variancePhrase(view.grown, view.received, target)]));
        lines.push(csv(['Summary', 'Registered farmers', view.farmers]));
        lines.push(csv(['Summary', 'Farmers who supplied', view.supplied]));
        lines.push(csv(['Summary', 'Value delivered (VT)', view.farmerValue]));
        lines.push(csv(['Summary', 'Awaiting payment (VT)', view.awaiting]));
        lines.push(csv(['Summary', 'Monthly spend (VT)', view.spend]));
        lines.push(csv(['Provincial comparison', 'Province', 'Reported / expected', 'Food received (kg)', 'Local sourcing %', 'Variance from target']));
        ['Shefa', 'Sanma', 'Tafea', 'Malampa', 'Penama', 'Torba'].forEach(function (name) {
            var row = view.provinces[name];
            if (!row) return;
            lines.push(csv(['Provincial comparison', name, (row.reported + row.zero) + ' / ' + row.institutions, row.received, fmtPct(row.grown, row.received), variancePhrase(row.grown, row.received, target)]));
        });
        lines.push(csv(['Orders', 'Institution', 'Ordered (kg)', 'Received (kg)', 'Outstanding (kg)', 'Expected delivery', 'Officer', 'Status']));
        orders.forEach(function (row) {
            lines.push(csv(['Orders', row.institution, row.ordered, row.received, row.outstanding, row.expected, row.officer, row.status]));
        });
        lines.push(csv(['Issues', 'Institution', 'Issue', 'Officer', 'Due date', 'Status']));
        issues.forEach(function (row) {
            lines.push(csv(['Issues', row.institution, row.issue, row.officer, row.due, row.status]));
        });
        MONTHS.forEach(function (month) {
            var point = summarize({ month: month.id, province: filters.province, island: filters.island, type: filters.type });
            lines.push(csv(['Monthly trend', month.label, fmtPct(point.grown, point.received), point.missing > 0 ? 'Incomplete' : 'Complete', point.received]));
        });
        var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
        var link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'fpifsts-' + view.month.id + '-view.csv';
        link.click();
        URL.revokeObjectURL(link.href);
    }

    function mount() {
        var month = document.getElementById('fpi-dash-month');
        var province = document.getElementById('fpi-dash-province');
        var type = document.getElementById('fpi-dash-type');
        var form = document.getElementById('fpi-dash-filters');
        if (!month || !province || !type) return;
        if (form) form.addEventListener('submit', function (ev) { ev.preventDefault(); });
        month.innerHTML = MONTHS.map(function (row) {
            return '<option value="' + row.id + '"' + (row.id === '2026-03' ? ' selected' : '') + '>' + row.label + '</option>';
        }).join('');
        var provinces = [];
        ISLANDS.forEach(function (row) { if (provinces.indexOf(row.province) < 0) provinces.push(row.province); });
        province.innerHTML = '<option value="">All provinces</option>' + provinces.map(function (name) {
            return '<option value="' + esc(name) + '">' + esc(name) + '</option>';
        }).join('');
        type.innerHTML = '<option value="">All institution types</option>' + TYPES.map(function (row) {
            return '<option value="' + row.id + '">' + esc(row.label) + '</option>';
        }).join('');
        fillIslands();
        function redraw() {
            fillIslands();
            render(currentFilters());
        }
        [month, province, type, document.getElementById('fpi-dash-island')].forEach(function (el) {
            if (el) el.addEventListener('change', redraw);
        });
        var exportBtn = document.getElementById('fpi-dash-export');
        if (exportBtn) exportBtn.addEventListener('click', exportView);
        [
            ['fpi-card-reporting', openReporting],
            ['fpi-card-received', openReceived],
            ['fpi-card-spend', openSpend],
            ['fpi-card-sourcing', openSourcing],
            ['fpi-card-alerts', function () { scrollToEl(document.getElementById('fpi-action-issues')); }]
        ].forEach(function (pair) {
            var button = document.getElementById(pair[0]);
            if (button) button.addEventListener('click', pair[1]);
        });
        var settings = document.getElementById('fpi-set-form');
        if (settings) settings.addEventListener('submit', function () { window.setTimeout(function () { render(currentFilters()); }, 0); });
        window.addEventListener('storage', function (event) {
            if (event.key === 'fpifsts_field_dashboard') render(currentFilters());
        });
        window.addEventListener('fpifsts-field-sync', function () { render(currentFilters()); });
        render(currentFilters());
        if (window.fetch) {
            fetch('/api/field/sync').then(function (res) { return res.ok ? res.json() : null; }).then(function (body) {
                if (!body || !body.entries || !body.entries.length || !root.FPIFSTS_FIELD) return;
                root.FPIFSTS_FIELD.adoptServer(body.entries);
                render(currentFilters());
            }).catch(function () { return null; });
        }
    }

    function audit() {
        var errors = [];
        var view = summarize({ month: '2026-03', province: '', island: '', type: '' });
        function check(name, actual, expected) {
            if (actual !== expected) errors.push(name + ' is ' + actual + ', expected ' + expected);
        }
        check('received', view.received, 27000);
        check('grown', view.grown, 22140);
        check('protein', view.groups.protein.received, 12450);
        check('vegetables', view.groups.vegetables.received, 8300);
        check('fruit', view.groups.fruit.received, 6200);
        check('staples', view.groups.staples.received, 50);
        check('schools kg', view.types.schools.received, 4500);
        check('hospitals kg', view.types.hospitals.received, 2400);
        check('correctional kg', view.types.correctional.received, 2100);
        check('boarding kg', view.types.boarding.received, 1500);
        check('disaster kg', view.types.disaster.received, 620);
        check('uncoded kg', view.types.uncoded.received, 15880);
        check('institutions', view.institutions, 85);
        check('reported', view.reported, 71);
        check('zero', view.zero, 6);
        check('missing', view.missing, 8);
        check('farmers', view.farmers, 142);
        check('supplied', view.supplied, 68);
        check('outstanding', view.outstanding, 1650);
        check('ordered', view.ordered, 28650);
        check('spend', view.spend, 18400000);
        check('farmer value', view.farmerValue, 15100000);
        check('awaiting', view.awaiting, 3200000);
        var issues = issuesFor({ month: '2026-03', province: '', island: '', type: '' });
        check('issues', issues.length, 17);
        var efateSchoolsVeg = 0;
        var santoSchoolsProtein = 0;
        CELLS.forEach(function (cell) {
            if (cell.island === 'Efate' && cell.type === 'schools') efateSchoolsVeg = cell.groups.vegetables.grown + cell.groups.vegetables.imported;
            if (cell.island === 'Santo' && cell.type === 'schools') santoSchoolsProtein = cell.groups.protein.grown + cell.groups.protein.imported;
            if (cell.institutions !== cell.reported + cell.zero + cell.missing) errors.push(cell.island + ' ' + cell.type + ' status does not add up');
        });
        if (efateSchoolsVeg < 70) errors.push('Efate schools vegetables are ' + efateSchoolsVeg);
        if (santoSchoolsProtein < 50) errors.push('Santo schools protein is ' + santoSchoolsProtein);
        var torba = summarize({ month: '2026-03', province: 'Torba', island: '', type: '' });
        check('torba received', torba.received, 600);
        var gaua = summarize({ month: '2026-03', province: 'Torba', island: 'Gaua', type: '' });
        check('gaua received', gaua.received, 0);
        check('gaua missing', gaua.missing, 1);
        var january = summarize({ month: '2026-01', province: '', island: '', type: '' });
        check('january missing', january.missing, 12);
        return errors;
    }

    var api = { summarize: summarize, issuesFor: issuesFor, audit: audit, refresh: function () { if (root.document) render(currentFilters()); }, mount: mount };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    root.FPIFSTS_DASHBOARD = api;
    if (root.document) {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
        else mount();
    }
})(typeof window !== 'undefined' ? window : global);
