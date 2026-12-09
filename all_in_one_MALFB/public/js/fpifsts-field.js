/**
 * FPIFSTS field app. Entries are saved on the phone first.
 * Sync sends each entry by its id, so a retry replaces that record and cannot add the same delivery twice.
 */
(function (root) {
    var STORE_KEY = 'fpifsts_field_v1';
    var DASH_KEY = 'fpifsts_field_dashboard';
    var PLACES = {
        Shefa: ['Efate', 'Emae'],
        Sanma: ['Santo', 'Malo'],
        Tafea: ['Tanna', 'Erromango'],
        Malampa: ['Malekula', 'Ambrym'],
        Penama: ['Pentecost', 'Ambae'],
        Torba: ['Vanua Lava', 'Gaua']
    };
    var FOODS = ['Kumala', 'Island cabbage', 'Banana', 'Pawpaw', 'Fish', 'Chicken', 'Beef', 'Eggs'];
    var COPY = {
        en: {
            app: 'MALFB field',
            sub: 'Works on the phone. Sync when a signal comes back.',
            lang: 'Bislama',
            register: 'Register',
            purchase: 'New purchase',
            delivery: 'Receive delivery',
            records: 'My records',
            report: 'Monthly report',
            sync: 'Sync now',
            waiting: '{n} entries waiting to sync',
            waiting1: '1 entry waiting to sync',
            clear: 'All entries synced',
            saved: 'Saved on phone',
            synced: 'Synced',
            review: 'Needs review',
            role: 'This phone is signed in as',
            field: 'Field officer',
            provincial: 'Provincial officer',
            purchasing: 'Purchasing officer',
            store: 'Storekeeper',
            admin: 'Administrator',
            back: 'Back',
            farmerTitle: 'Register a farmer or supplier',
            instTitle: 'Register an institution',
            name: 'Name',
            phone: 'Contact number if available',
            province: 'Province',
            island: 'Island',
            village: 'Village',
            foods: 'Foods supplied',
            instName: 'Institution name',
            instType: 'Type',
            contact: 'Contact person',
            school: 'School',
            hospital: 'Hospital',
            correctional: 'Correctional',
            boarding: 'Boarding',
            supplier: 'Supplier',
            food: 'Food',
            origin: 'Origin',
            grown: 'Grown in Vanuatu',
            imported: 'Imported',
            qty: 'Quantity',
            unit: 'Unit',
            kgEach: 'Weight of one unit (kg)',
            price: 'Price (VT)',
            total: 'Total',
            photo: 'Receipt photo',
            save: 'Save on phone',
            date: 'Delivery date',
            received: 'Quantity received',
            shortfall: 'Shortfall or rejected items',
            outstanding: 'outstanding',
            ordered: 'ordered',
            got: 'received',
            zero: 'This institution made no purchases',
            submitReport: 'Submit monthly report',
            correct: 'Correct the quantity',
            why: 'Why is this changing?',
            apply: 'Save correction',
            approve: 'Approve registration',
            reviewTitle: 'Flagged entries',
            wrongRole: 'This action belongs to another role. Change who this phone is signed in as.',
            queueNote: 'The count includes every entry saved on this phone. Sending an entry again uses the same ID and does not count it twice.',
            kgUnknown: 'The weight is unknown, so this quantity stays out of the national kilogram total until someone records it.',
            duplicate: 'A farmer with this name, island and village is already on file. The registration needs review.',
            instReview: 'An administrator reviews this registration before staff access is assigned.',
            offline: 'Still saved on phone. The signal did not confirm these IDs.',
            homeHint: 'Whitegrass School ordered 100 kg of kumala. 70 kg is already recorded on this phone.'
        },
        bi: {
            app: 'MALFB fil',
            sub: 'I save long fon fastaem. Sink taem signal i kam bak.',
            lang: 'English',
            register: 'Rejista',
            purchase: 'Niu pem',
            delivery: 'Risivim deliveri',
            records: 'Rekots blong mi',
            report: 'Ripot blong manis',
            sync: 'Sink nao',
            waiting: '{n} entri i stap wet blong sink',
            waiting1: '1 entri i stap wet blong sink',
            clear: 'Olgeta entri i sink finis',
            saved: 'Sev long fon',
            synced: 'Sink finis',
            review: 'Nid blong lukluk',
            role: 'Fon ia i saen in olsem',
            field: 'Ofisa blong fil',
            provincial: 'Ofisa blong provins',
            purchasing: 'Ofisa blong pem',
            store: 'Stokipa',
            admin: 'Administreta',
            back: 'Go bak',
            farmerTitle: 'Rejistarem farma o saplaea',
            instTitle: 'Rejistarem institusen',
            name: 'Nem',
            phone: 'Namba blong telefon sipos i gat',
            province: 'Provins',
            island: 'Aelan',
            village: 'Vilej',
            foods: 'Kakae we oli saplaem',
            instName: 'Nem blong institusen',
            instType: 'Kaen',
            contact: 'Man blong kontak',
            school: 'Skul',
            hospital: 'Hospitel',
            correctional: 'Koreksenal',
            boarding: 'Bodeng',
            supplier: 'Saplaea',
            food: 'Kakae',
            origin: 'Ples we kakae i kam long hem',
            grown: 'Gro long Vanuatu',
            imported: 'Kam long aotsaed',
            qty: 'Kwantiti',
            unit: 'Unit',
            kgEach: 'Wet blong wan unit (kg)',
            price: 'Praes (VT)',
            total: 'Total',
            photo: 'Foto blong risit',
            save: 'Sev long fon',
            date: 'Dei blong deliveri',
            received: 'Kwantiti we i kam',
            shortfall: 'Samting we i no kam o we oli rifiusem',
            outstanding: 'i stap yet',
            ordered: 'oli odarem',
            got: 'i kam',
            zero: 'Institusen ia i no pem nating',
            submitReport: 'Salem ripot blong manis',
            correct: 'Korektim kwantiti',
            why: 'From wanem i jenis?',
            apply: 'Sev jenis',
            approve: 'Apruvum rejista',
            reviewTitle: 'Entri we i nid blong lukluk',
            wrongRole: 'Wok ia hemi blong nara rol. Jenis hu ia i saen in long fon.',
            queueNote: 'Namba ia hemi kaontem evri entri we i sev long fon. Sipos yu sendem bakegen, sem ID i no kaontem deliveri tu taem.',
            kgUnknown: 'Wet i no klia yet, olsem nao kwantiti ia i no go insaed long total kilogram blong nesen.',
            duplicate: 'I gat wan farma finis wetem sem nem, aelan mo vilej. Rejista ia i nid blong lukluk.',
            instReview: 'Administreta i mas lukluk long rejista ia bifo staf i save go insaed.',
            offline: 'I stap sev long fon yet. Signal i no konfem ol ID.',
            homeHint: 'Waetgras Skul i odarem 100 kg kumala. 70 kg i rekot finis long fon ia.'
        }
    };

    function norm(value) {
        return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
    }

    function roundKg(value) {
        return Math.round(Number(value) * 1000) / 1000;
    }

    function measure(qty, unit, unitKg) {
        var amount = Number(qty);
        if (!isFinite(amount) || amount < 0) amount = 0;
        if (unit === 'kg') return { kg: amount, pending: false, text: amount + ' kg' };
        var each = Number(unitKg);
        if (!each) return { kg: 0, pending: true, text: amount + ' ' + (unit || 'units') };
        var kg = roundKg(amount * each);
        return { kg: kg, pending: false, text: amount + ' ' + unit + ' (' + kg + ' kg)' };
    }

    function defaultProfile() {
        return {
            lang: 'en',
            role: 'store',
            officer: 'Storekeeper',
            institution: 'Whitegrass School',
            province: 'Tafea',
            island: 'Tanna',
            village: 'Whitegrass'
        };
    }

    function seedState() {
        return {
            profile: defaultProfile(),
            entries: [
                {
                    id: 'fld-jonah-iaruel',
                    type: 'farmer',
                    status: 'saved',
                    name: 'Jonah Iaruel',
                    phone: '5412345',
                    province: 'Tafea',
                    island: 'Tanna',
                    village: 'Whitegrass',
                    foods: 'Kumala',
                    officer: 'Field officer',
                    createdAt: '2026-03-18T08:00:00.000Z',
                    history: []
                },
                {
                    id: 'fld-wg-kumala',
                    type: 'purchase',
                    status: 'saved',
                    institution: 'Whitegrass School',
                    province: 'Tafea',
                    island: 'Tanna',
                    village: 'Whitegrass',
                    supplierId: 'fld-jonah-iaruel',
                    supplier: 'Jonah Iaruel',
                    lines: [{ food: 'Kumala', origin: 'vanuatu', qty: 100, unit: 'kg', unitKg: '', price: 150 }],
                    officer: 'Purchasing officer',
                    createdAt: '2026-03-18T09:00:00.000Z',
                    history: []
                },
                {
                    id: 'fld-wg-kumala-d1',
                    type: 'delivery',
                    status: 'saved',
                    purchaseId: 'fld-wg-kumala',
                    institution: 'Whitegrass School',
                    province: 'Tafea',
                    island: 'Tanna',
                    qty: 70,
                    unit: 'kg',
                    unitKg: '',
                    date: '2026-03-18',
                    note: '30 kg still to come',
                    officer: 'Storekeeper',
                    createdAt: '2026-03-18T16:00:00.000Z',
                    history: []
                }
            ]
        };
    }

    function purchaseView(state, purchase) {
        var ordered = 0;
        var pending = false;
        var texts = [];
        var foods = [];
        var totalVt = 0;
        var lines = purchase.status === 'saved' && purchase.confirmedLines ? purchase.confirmedLines : (purchase.lines || []);
        lines.forEach(function (line) {
            var measured = measure(line.qty, line.unit, line.unitKg);
            ordered += measured.kg;
            pending = pending || measured.pending;
            texts.push(measured.text);
            if (foods.indexOf(line.food) < 0) foods.push(line.food);
            totalVt += (Number(line.qty) || 0) * (Number(line.price) || 0);
        });
        var received = 0;
        state.entries.forEach(function (entry) {
            if (entry.type !== 'delivery' || entry.purchaseId !== purchase.id) return;
            var qty = entry.qty;
            var unit = entry.unit;
            var unitKg = entry.unitKg;
            if (entry.status === 'saved') {
                if (entry.confirmedQty == null) return;
                qty = entry.confirmedQty;
                unit = entry.confirmedUnit || entry.unit;
                unitKg = entry.confirmedUnitKg;
            } else if (entry.status !== 'synced' && entry.status !== 'needs-review') return;
            var measured = measure(qty, unit, unitKg);
            if (measured.pending) pending = true;
            else received += measured.kg;
        });
        ordered = roundKg(ordered);
        received = roundKg(received);
        return {
            id: purchase.id,
            institution: purchase.institution,
            province: purchase.province,
            island: purchase.island,
            supplier: purchase.supplier,
            food: foods.join(', ') || 'Food',
            orderedKg: pending ? 0 : ordered,
            receivedKg: pending ? 0 : received,
            outstandingKg: pending ? 0 : roundKg(Math.max(0, ordered - received)),
            totalVt: Math.round(totalVt),
            orderedText: texts.join(', '),
            weightPending: pending,
            status: purchase.status
        };
    }

    function localBalance(state, purchase) {
        var view = purchaseView(state, purchase);
        var received = 0;
        var pending = view.weightPending;
        state.entries.forEach(function (entry) {
            if (entry.type !== 'delivery' || entry.purchaseId !== purchase.id) return;
            var measured = measure(entry.qty, entry.unit, entry.unitKg);
            if (measured.pending) pending = true;
            else received += measured.kg;
        });
        var ordered = 0;
        (purchase.lines || []).forEach(function (line) {
            var measured = measure(line.qty, line.unit, line.unitKg);
            if (measured.pending) pending = true;
            else ordered += measured.kg;
        });
        return {
            orderedKg: roundKg(ordered),
            receivedKg: roundKg(received),
            outstandingKg: roundKg(Math.max(0, ordered - received)),
            weightPending: pending,
            totalVt: view.totalVt
        };
    }

    function createFieldStore(storage) {
        function load() {
            var raw = storage.getItem(STORE_KEY);
            if (!raw) return { profile: defaultProfile(), entries: [] };
            try {
                return JSON.parse(raw);
            } catch (err) {
                return { profile: defaultProfile(), entries: [] };
            }
        }

        function save(state) {
            storage.setItem(STORE_KEY, JSON.stringify(state));
            publish(state);
        }

        function publish(state) {
            var purchases = [];
            var institutions = {};
            var reports = [];
            state.entries.forEach(function (entry) {
                if (entry.institution) institutions[entry.institution] = true;
                if (entry.type === 'purchase' && entry.status !== 'saved') purchases.push(purchaseView(state, entry));
                if (entry.type === 'report' && entry.status !== 'saved') {
                    reports.push({
                        institution: entry.institution,
                        province: entry.province,
                        island: entry.island,
                        month: entry.month,
                        zero: !!entry.zero,
                        submitted: true
                    });
                }
            });
            var syncedAt = '';
            state.entries.forEach(function (entry) {
                if (entry.syncedAt && entry.syncedAt > syncedAt) syncedAt = entry.syncedAt;
            });
            storage.setItem(DASH_KEY, JSON.stringify({
                syncedAt: syncedAt,
                purchases: purchases,
                reports: reports,
                fieldExpected: Object.keys(institutions).length,
                waiting: state.entries.filter(function (entry) { return entry.status === 'saved'; }).length
            }));
        }

        function ensureSeed() {
            if (storage.getItem(STORE_KEY)) return load();
            var state = seedState();
            save(state);
            return state;
        }

        function upsert(entry) {
            var state = load();
            var index = -1;
            state.entries.forEach(function (row, i) { if (row.id === entry.id) index = i; });
            if (index >= 0) state.entries[index] = Object.assign({}, state.entries[index], entry);
            else state.entries.push(entry);
            save(state);
            return entry;
        }

        function farmerDuplicate(entry, entries) {
            var key = norm(entry.name) + '|' + norm(entry.island) + '|' + norm(entry.village);
            return entries.some(function (other) {
                return other.type === 'farmer' && other.id !== entry.id &&
                    norm(other.name) + '|' + norm(other.island) + '|' + norm(other.village) === key;
            });
        }

        return {
            load: load,
            ensureSeed: ensureSeed,
            save: save,
            upsert: upsert,
            localBalance: localBalance,
            purchaseView: purchaseView,
            farmerDuplicate: farmerDuplicate,
            publish: publish
        };
    }

    function uid(prefix) {
        return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
    }

    root.FPIFSTS_FIELD = {
        createFieldStore: createFieldStore,
        measure: measure,
        seedState: seedState,
        adoptServer: function (entries) {
            if (!root.localStorage || !entries || !entries.length) return;
            var store = createFieldStore(root.localStorage);
            var state = store.load();
            entries.forEach(function (entry) {
                var index = -1;
                state.entries.forEach(function (row, i) { if (row.id === entry.id) index = i; });
                if (index >= 0 && state.entries[index].status === 'saved') return;
                if (index >= 0) state.entries[index] = Object.assign({}, state.entries[index], entry);
                else state.entries.push(entry);
            });
            store.save(state);
        }
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = root.FPIFSTS_FIELD;
    if (!root.document || !document.getElementById('field-app')) return;

    var store = createFieldStore(root.localStorage);
    var state = store.ensureSeed();
    var screen = 'home';
    var selectedId = '';
    var message = '';

    function t(key) {
        var lang = state.profile.lang === 'bi' ? 'bi' : 'en';
        return COPY[lang][key] || COPY.en[key] || key;
    }

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function statusLabel(status) {
        if (status === 'synced') return t('synced');
        if (status === 'needs-review') return t('review');
        return t('saved');
    }

    function liveHint() {
        var purchase = null;
        state.entries.forEach(function (entry) {
            if (entry.id === 'fld-wg-kumala') purchase = entry;
        });
        if (!purchase) return t('homeHint');
        var balance = store.localBalance(state, purchase);
        if (state.profile.lang === 'bi') {
            return 'Waetgras Skul · kumala · ' + balance.receivedKg + ' kg i kam · ' + balance.outstandingKg + ' kg i stap yet · VT ' + balance.totalVt.toLocaleString();
        }
        return 'Whitegrass School · kumala · ' + balance.receivedKg + ' kg received · ' + balance.outstandingKg + ' kg outstanding · VT ' + balance.totalVt.toLocaleString();
    }

    function waitingText() {
        var count = state.entries.filter(function (entry) { return entry.status === 'saved'; }).length;
        if (count === 0) return t('clear');
        if (count === 1) return t('waiting1');
        return t('waiting').replace('{n}', String(count));
    }

    function options(list, selected) {
        return list.map(function (item) {
            var value = item.id || item;
            var label = item.label || item;
            return '<option value="' + esc(value) + '"' + (value === selected ? ' selected' : '') + '>' + esc(label) + '</option>';
        }).join('');
    }

    function placeFields(province, island) {
        var islands = PLACES[province] || [];
        return '<div class="field-row"><label>' + esc(t('province')) + '<select name="province">' +
            options(Object.keys(PLACES), province) + '</select></label><label>' + esc(t('island')) +
            '<select name="island">' + options(islands, island) + '</select></label></div>';
    }

    function visibleEntries() {
        var role = state.profile.role;
        return state.entries.filter(function (entry) {
            if (role === 'admin') return true;
            if (role === 'provincial') return !entry.province || entry.province === state.profile.province;
            if (role === 'field') return entry.type === 'farmer';
            return entry.institution === state.profile.institution;
        });
    }

    function findEntry(id) {
        var found = null;
        state.entries.forEach(function (entry) { if (entry.id === id) found = entry; });
        return found;
    }

    function suppliers() {
        var rows = [];
        state.entries.forEach(function (entry) {
            if (entry.type === 'farmer') rows.push(entry);
        });
        return rows;
    }

    function openPurchases() {
        return state.entries.filter(function (entry) {
            if (entry.type !== 'purchase') return false;
            if (state.profile.role !== 'admin' && entry.institution !== state.profile.institution) return false;
            var balance = store.localBalance(state, entry);
            return balance.weightPending || balance.outstandingKg > 0;
        });
    }

    function renderHome() {
        var roles = ['field', 'provincial', 'purchasing', 'store', 'admin'].map(function (id) {
            return { id: id, label: t(id) };
        });
        return '<p class="field-wait">' + esc(waitingText()) + '</p>' +
            '<div class="field-actions">' +
            '<button type="button" data-go="register">' + esc(t('register')) + '</button>' +
            '<button type="button" data-go="purchase">' + esc(t('purchase')) + '</button>' +
            '<button type="button" data-go="delivery">' + esc(t('delivery')) + '</button>' +
            '<button type="button" data-go="records">' + esc(t('records')) + '</button>' +
            '</div>' +
            '<p class="field-note">' + esc(liveHint()) + '</p>' +
            '<p class="field-note">' + esc(t('queueNote')) + '</p>' +
            '<button type="button" class="field-primary" data-act="sync">' + esc(t('sync')) + '</button>' +
            (message ? '<p class="field-note">' + esc(message) + '</p>' : '') +
            '<label class="field-role">' + esc(t('role')) + '<select id="field-role">' + options(roles, state.profile.role) + '</select></label>';
    }

    function renderRegister() {
        if (state.profile.role === 'field') return renderFarmer();
        if (state.profile.role === 'provincial') return renderInstitution();
        return shell(t('register'), '<p class="field-note">' + esc(t('wrongRole')) + '</p>');
    }

    function shell(title, body) {
        return '<button type="button" class="field-back" data-go="home">' + esc(t('back')) + '</button>' +
            '<section class="field-card"><h2>' + esc(title) + '</h2>' + body + '</section>';
    }

    function renderFarmer() {
        return shell(t('farmerTitle'),
            '<form class="field-form" data-form="farmer">' +
            '<label>' + esc(t('name')) + '<input name="name" required maxlength="80"></label>' +
            '<label>' + esc(t('phone')) + '<input name="phone" inputmode="tel" maxlength="20"></label>' +
            placeFields(state.profile.province, state.profile.island) +
            '<label>' + esc(t('village')) + '<input name="village" required maxlength="80"></label>' +
            '<label>' + esc(t('foods')) + '<input name="foods" required maxlength="120" placeholder="' + esc(FOODS.slice(0, 3).join(', ')) + '"></label>' +
            '<button class="field-primary" type="submit">' + esc(t('save')) + '</button></form>');
    }

    function renderInstitution() {
        var types = [
            { id: 'school', label: t('school') },
            { id: 'hospital', label: t('hospital') },
            { id: 'correctional', label: t('correctional') },
            { id: 'boarding', label: t('boarding') }
        ];
        return shell(t('instTitle'),
            '<form class="field-form" data-form="institution">' +
            '<label>' + esc(t('instName')) + '<input name="name" required maxlength="80"></label>' +
            '<label>' + esc(t('instType')) + '<select name="institutionType">' + options(types, 'school') + '</select></label>' +
            placeFields(state.profile.province, state.profile.island) +
            '<label>' + esc(t('village')) + '<input name="village" required maxlength="80"></label>' +
            '<label>' + esc(t('contact')) + '<input name="contact" required maxlength="80"></label>' +
            '<button class="field-primary" type="submit">' + esc(t('save')) + '</button></form>');
    }

    function renderPurchase() {
        if (state.profile.role !== 'purchasing' && state.profile.role !== 'admin') {
            return shell(t('purchase'), '<p class="field-note">' + esc(t('wrongRole')) + '</p>');
        }
        var people = suppliers();
        if (!people.length) return shell(t('purchase'), '<p class="field-note">' + esc(t('wrongRole')) + '</p>');
        return shell(t('purchase'),
            '<form class="field-form" data-form="purchase">' +
            '<p class="field-note">' + esc(state.profile.institution) + '</p>' +
            '<label>' + esc(t('supplier')) + '<select name="supplierId">' + people.map(function (person) {
                return '<option value="' + esc(person.id) + '">' + esc(person.name + ' · ' + person.island) + '</option>';
            }).join('') + '</select></label>' +
            '<label>' + esc(t('food')) + '<input name="food" list="field-foods" required value="Kumala"></label>' +
            '<datalist id="field-foods">' + FOODS.map(function (food) { return '<option value="' + esc(food) + '">'; }).join('') + '</datalist>' +
            '<label>' + esc(t('origin')) + '<select name="origin"><option value="vanuatu">' + esc(t('grown')) + '</option><option value="imported">' + esc(t('imported')) + '</option></select></label>' +
            '<div class="field-row"><label>' + esc(t('qty')) + '<input name="qty" type="number" min="0" step="any" required value="100"></label>' +
            '<label>' + esc(t('unit')) + '<select name="unit"><option value="kg">kg</option><option value="bag">bag</option><option value="bunch">bunch</option><option value="crate">crate</option></select></label></div>' +
            '<label>' + esc(t('kgEach')) + '<input name="unitKg" type="number" min="0" step="any" placeholder="kg"></label>' +
            '<label>' + esc(t('price')) + '<input name="price" type="number" min="0" step="1" required value="150"></label>' +
            '<p class="field-total" id="field-total">' + esc(t('total')) + ' VT 15,000</p>' +
            '<label>' + esc(t('photo')) + '<input name="photo" type="file" accept="image/*"></label>' +
            '<button class="field-primary" type="submit">' + esc(t('save')) + '</button></form>');
    }

    function renderDeliveryList() {
        if (state.profile.role !== 'store' && state.profile.role !== 'admin') {
            return shell(t('delivery'), '<p class="field-note">' + esc(t('wrongRole')) + '</p>');
        }
        var rows = openPurchases();
        if (!rows.length) return shell(t('delivery'), '<p class="field-note">' + esc(t('clear')) + '</p>');
        return '<button type="button" class="field-back" data-go="home">' + esc(t('back')) + '</button><div class="field-list">' +
            rows.map(function (entry) {
                var balance = store.localBalance(state, entry);
                var text = balance.weightPending
                    ? balance.orderedKg + ' · ' + t('kgUnknown')
                    : balance.orderedKg + ' kg ' + t('ordered') + ' · ' + balance.receivedKg + ' kg ' + t('got') + ' · ' + balance.outstandingKg + ' kg ' + t('outstanding');
                return '<button type="button" data-go="delivery-form" data-id="' + esc(entry.id) + '"><strong>' + esc(entry.institution) + '</strong><br>' +
                    esc(entry.lines[0].food + ' · ' + entry.supplier) + '<br><span class="field-note">' + esc(text) + '</span></button>';
            }).join('') + '</div>';
    }

    function renderDeliveryForm() {
        var purchase = findEntry(selectedId);
        if (!purchase) return renderDeliveryList();
        var balance = store.localBalance(state, purchase);
        return shell(t('delivery'),
            '<p><strong>' + esc(purchase.lines[0].food) + '</strong> · ' + esc(purchase.supplier) + '</p>' +
            '<p class="field-note">' + esc(balance.orderedKg + ' kg ' + t('ordered') + ' · ' + balance.receivedKg + ' kg ' + t('got') + ' · ' + balance.outstandingKg + ' kg ' + t('outstanding') + ' · VT ' + balance.totalVt.toLocaleString()) + '</p>' +
            '<form class="field-form" data-form="delivery">' +
            '<input type="hidden" name="purchaseId" value="' + esc(purchase.id) + '">' +
            '<label>' + esc(t('received')) + '<input name="qty" type="number" min="0" step="any" required value="' + esc(balance.outstandingKg || '') + '"></label>' +
            '<label>' + esc(t('unit')) + '<select name="unit"><option value="kg">kg</option><option value="bag">bag</option><option value="bunch">bunch</option><option value="crate">crate</option></select></label>' +
            '<label>' + esc(t('kgEach')) + '<input name="unitKg" type="number" min="0" step="any"></label>' +
            '<label>' + esc(t('date')) + '<input name="date" type="date" required value="2026-03-25"></label>' +
            '<label>' + esc(t('shortfall')) + '<textarea name="note" maxlength="240"></textarea></label>' +
            '<button class="field-primary" type="submit">' + esc(t('save')) + '</button></form>');
    }

    function renderRecords() {
        var rows = visibleEntries();
        var reportBtn = (state.profile.role === 'purchasing' || state.profile.role === 'store' || state.profile.role === 'admin')
            ? '<button type="button" class="field-secondary" data-go="report">' + esc(t('report')) + '</button>' : '';
        var reviewBtn = (state.profile.role === 'provincial' || state.profile.role === 'admin')
            ? '<button type="button" class="field-secondary" data-go="review">' + esc(t('reviewTitle')) + '</button>' : '';
        return '<button type="button" class="field-back" data-go="home">' + esc(t('back')) + '</button>' + reportBtn + reviewBtn +
            '<div class="field-list">' + rows.map(function (entry) {
                return '<button type="button" data-go="record" data-id="' + esc(entry.id) + '"><strong>' + esc(entryTitle(entry)) + '</strong><br>' +
                    '<span class="field-status ' + esc(entry.status) + '">' + esc(statusLabel(entry.status)) + '</span> <span class="field-note">' + esc(entry.id) + '</span></button>';
            }).join('') + '</div>';
    }

    function entryTitle(entry) {
        if (entry.type === 'farmer') return entry.name;
        if (entry.type === 'institution') return entry.name;
        if (entry.type === 'purchase') return entry.institution + ' · ' + (entry.lines[0] && entry.lines[0].food);
        if (entry.type === 'delivery') return 'Delivery · ' + entry.qty + ' ' + entry.unit;
        if (entry.type === 'report') return entry.institution + ' · ' + entry.month + (entry.zero ? ' · zero' : '');
        return entry.id;
    }

    function renderRecord() {
        var entry = findEntry(selectedId);
        if (!entry) return renderRecords();
        var history = (entry.history || []).map(function (row) {
            return '<li>' + esc(row.at.slice(0, 16).replace('T', ' ')) + ' · ' + esc(row.by) + ' · ' + esc(row.from) + ' → ' + esc(row.to) + ' · ' + esc(row.why) + '</li>';
        }).join('');
        var extra = '';
        if (entry.type === 'purchase') {
            var balance = store.localBalance(state, entry);
            extra = '<p>' + esc(balance.orderedKg + ' kg ' + t('ordered') + ' · ' + balance.receivedKg + ' kg ' + t('got') + ' · ' + balance.outstandingKg + ' kg ' + t('outstanding') + ' · VT ' + balance.totalVt.toLocaleString()) + '</p>';
        }
        if (entry.weightPending || (entry.type === 'delivery' && measure(entry.qty, entry.unit, entry.unitKg).pending)) {
            extra += '<p class="field-note">' + esc(t('kgUnknown')) + '</p>';
        }
        if (entry.reviewReason) extra += '<p class="field-note">' + esc(entry.reviewReason) + '</p>';
        var correct = '';
        if (entry.type === 'delivery' || entry.type === 'purchase') {
            correct = '<form class="field-form" data-form="correct"><h2>' + esc(t('correct')) + '</h2>' +
                '<label>' + esc(t('qty')) + '<input name="qty" type="number" min="0" step="any" required></label>' +
                '<label>' + esc(t('why')) + '<input name="why" required maxlength="160"></label>' +
                '<button class="field-primary" type="submit">' + esc(t('apply')) + '</button></form>';
        }
        if (entry.type === 'institution' && state.profile.role === 'admin' && !entry.approved) {
            correct += '<button type="button" class="field-primary" data-act="approve" data-id="' + esc(entry.id) + '">' + esc(t('approve')) + '</button>';
        }
        return shell(entryTitle(entry),
            '<p><span class="field-status ' + esc(entry.status) + '">' + esc(statusLabel(entry.status)) + '</span></p>' +
            '<p class="field-note">ID ' + esc(entry.id) + '</p>' + extra +
            (history ? '<ul class="field-history">' + history + '</ul>' : '') + correct);
    }

    function renderReport() {
        if (state.profile.role === 'field' || state.profile.role === 'provincial') {
            return shell(t('report'), '<p class="field-note">' + esc(t('wrongRole')) + '</p>');
        }
        var received = 0;
        state.entries.forEach(function (entry) {
            if (entry.type !== 'delivery' || entry.institution !== state.profile.institution) return;
            var measured = measure(entry.qty, entry.unit, entry.unitKg);
            if (!measured.pending) received += measured.kg;
        });
        return shell(t('report'),
            '<p>' + esc(state.profile.institution) + '</p>' +
            '<p class="field-total">' + esc(roundKg(received) + ' kg ' + t('got')) + '</p>' +
            '<form class="field-form" data-form="report">' +
            '<label><span><input type="checkbox" name="zero"> ' + esc(t('zero')) + '</span></label>' +
            '<button class="field-primary" type="submit">' + esc(t('submitReport')) + '</button></form>');
    }

    function renderReview() {
        var rows = state.entries.filter(function (entry) {
            if (entry.status !== 'needs-review') return false;
            if (state.profile.role === 'admin') return true;
            return !entry.province || entry.province === state.profile.province;
        });
        return shell(t('reviewTitle'), rows.length ? '<div class="field-list">' + rows.map(function (entry) {
            return '<button type="button" data-go="record" data-id="' + esc(entry.id) + '">' + esc(entryTitle(entry)) + '</button>';
        }).join('') + '</div>' : '<p class="field-note">' + esc(t('clear')) + '</p>');
    }

    function render() {
        var host = document.getElementById('field-app');
        var header = document.getElementById('field-lang');
        if (header) header.textContent = t('lang');
        var title = document.getElementById('field-title');
        if (title) title.textContent = t('app');
        var sub = document.getElementById('field-sub');
        if (sub) sub.textContent = t('sub');
        var html = renderHome();
        if (screen === 'register') html = renderRegister();
        if (screen === 'purchase') html = renderPurchase();
        if (screen === 'delivery') html = renderDeliveryList();
        if (screen === 'delivery-form') html = renderDeliveryForm();
        if (screen === 'records') html = renderRecords();
        if (screen === 'record') html = renderRecord();
        if (screen === 'report') html = renderReport();
        if (screen === 'review') html = renderReview();
        host.innerHTML = html;
        var province = host.querySelector('[name="province"]');
        if (province) {
            province.addEventListener('change', function () {
                var island = host.querySelector('[name="island"]');
                var islands = PLACES[province.value] || [];
                island.innerHTML = options(islands, islands[0]);
            });
        }
        var qty = host.querySelector('form[data-form="purchase"] [name="qty"]');
        var price = host.querySelector('form[data-form="purchase"] [name="price"]');
        function showTotal() {
            var total = (Number(qty.value) || 0) * (Number(price.value) || 0);
            var node = document.getElementById('field-total');
            if (node) node.textContent = t('total') + ' VT ' + Math.round(total).toLocaleString();
        }
        if (qty && price) {
            qty.addEventListener('input', showTotal);
            price.addEventListener('input', showTotal);
        }
    }

    function formData(form) {
        var data = {};
        Array.prototype.forEach.call(form.elements, function (el) {
            if (!el.name) return;
            if (el.type === 'checkbox') data[el.name] = el.checked;
            else if (el.type !== 'file') data[el.name] = el.value;
        });
        return data;
    }

    function saveNew(entry) {
        entry.status = 'saved';
        entry.officer = t(state.profile.role);
        entry.createdAt = new Date().toISOString();
        entry.history = [];
        store.upsert(entry);
        state = store.load();
        message = t('saved');
        screen = 'records';
        selectedId = entry.id;
    }

    function onSubmit(event) {
        var form = event.target;
        if (!form || !form.getAttribute || !form.getAttribute('data-form')) return;
        event.preventDefault();
        var data = formData(form);
        var kind = form.getAttribute('data-form');
        if (kind === 'farmer') {
            var farmer = {
                id: uid('fld-farmer'),
                type: 'farmer',
                name: data.name,
                phone: data.phone,
                province: data.province,
                island: data.island,
                village: data.village,
                foods: data.foods
            };
            if (store.farmerDuplicate(farmer, state.entries)) farmer.reviewReason = t('duplicate');
            saveNew(farmer);
        }
        if (kind === 'institution') {
            saveNew({
                id: uid('fld-inst'),
                type: 'institution',
                name: data.name,
                institution: data.name,
                institutionType: data.institutionType,
                province: data.province,
                island: data.island,
                village: data.village,
                contact: data.contact,
                approved: false
            });
        }
        if (kind === 'purchase') {
            var supplier = findEntry(data.supplierId);
            var measured = measure(data.qty, data.unit, data.unitKg);
            var file = form.photo && form.photo.files ? form.photo.files[0] : null;
            var finishPurchase = function (photo) {
                saveNew({
                    id: uid('fld-purch'),
                    type: 'purchase',
                    institution: state.profile.institution,
                    province: state.profile.province,
                    island: state.profile.island,
                    village: state.profile.village,
                    supplierId: data.supplierId,
                    supplier: supplier ? supplier.name : data.supplierId,
                    lines: [{ food: data.food, origin: data.origin, qty: Number(data.qty), unit: data.unit, unitKg: data.unitKg, price: Number(data.price) }],
                    weightPending: measured.pending,
                    photoName: file ? file.name : '',
                    photo: photo || ''
                });
                render();
            };
            if (!file) finishPurchase('');
            else {
                var reader = new FileReader();
                reader.onload = function () {
                    var img = new Image();
                    img.onload = function () {
                        var canvas = document.createElement('canvas');
                        var scale = Math.min(1, 640 / img.width);
                        canvas.width = Math.max(1, Math.round(img.width * scale));
                        canvas.height = Math.max(1, Math.round(img.height * scale));
                        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                        finishPurchase(canvas.toDataURL('image/jpeg', 0.7));
                    };
                    img.src = reader.result;
                };
                reader.readAsDataURL(file);
            }
            return;
        }
        if (kind === 'delivery') {
            var purchase = findEntry(data.purchaseId);
            var deliveryMeasure = measure(data.qty, data.unit, data.unitKg);
            saveNew({
                id: uid('fld-del'),
                type: 'delivery',
                purchaseId: data.purchaseId,
                institution: purchase.institution,
                province: purchase.province,
                island: purchase.island,
                qty: Number(data.qty),
                unit: data.unit,
                unitKg: data.unitKg,
                date: data.date,
                note: data.note,
                weightPending: deliveryMeasure.pending
            });
        }
        if (kind === 'report') {
            saveNew({
                id: uid('fld-report'),
                type: 'report',
                institution: state.profile.institution,
                province: state.profile.province,
                island: state.profile.island,
                month: '2026-03',
                zero: !!data.zero,
                submitted: true
            });
        }
        if (kind === 'correct') {
            var current = findEntry(selectedId);
            var before = current.type === 'purchase' ? String(current.lines[0].qty) : String(current.qty);
            var next = Number(data.qty);
            var history = (current.history || []).concat([{
                at: new Date().toISOString(),
                by: t(state.profile.role),
                from: before,
                to: String(next),
                why: data.why
            }]);
            if (current.type === 'purchase') {
                var lines = current.lines.slice();
                lines[0] = Object.assign({}, lines[0], { qty: next });
                store.upsert({ id: current.id, lines: lines, history: history, status: 'saved' });
            } else {
                store.upsert({ id: current.id, qty: next, history: history, status: 'saved' });
            }
            state = store.load();
            message = t('saved');
        }
        render();
    }

    function syncNow() {
        var pending = state.entries.filter(function (entry) { return entry.status === 'saved'; });
        if (!pending.length) {
            message = t('clear');
            render();
            return;
        }
        if (root.navigator && root.navigator.onLine === false) {
            message = t('offline');
            render();
            return;
        }
        var body = pending.map(function (entry) {
            var copy = Object.assign({}, entry);
            if (entry.type === 'farmer' && (entry.reviewReason || store.farmerDuplicate(entry, state.entries))) {
                copy.duplicate = true;
            }
            return copy;
        });
        fetch('/api/field/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ entries: body })
        }).then(function (res) {
            if (!res.ok) throw new Error('sync');
            return res.json();
        }).then(function (payload) {
            (payload.accepted || []).forEach(function (row) {
                var current = findEntry(row.id);
                var reason = '';
                if (row.status === 'needs-review' && current && current.type === 'farmer') reason = t('duplicate');
                if (row.status === 'needs-review' && current && current.weightPending) reason = t('kgUnknown');
                if (row.status === 'needs-review' && current && current.type === 'institution' && !current.approved) reason = t('instReview');
                store.upsert({
                    id: row.id,
                    status: row.status,
                    syncedAt: row.syncedAt,
                    reviewReason: reason,
                    confirmedQty: current ? current.qty : undefined,
                    confirmedUnit: current ? current.unit : undefined,
                    confirmedUnitKg: current ? current.unitKg : undefined,
                    confirmedLines: current ? current.lines : undefined
                });
            });
            state = store.load();
            message = t('synced');
            try { root.dispatchEvent(new Event('fpifsts-field-sync')); } catch (err) { /* older browsers */ }
            render();
        }).catch(function () {
            message = t('offline');
            render();
        });
    }

    document.getElementById('field-app').addEventListener('click', function (event) {
        var button = event.target.closest('button');
        if (!button) return;
        if (button.getAttribute('data-go')) {
            screen = button.getAttribute('data-go');
            if (button.getAttribute('data-id')) selectedId = button.getAttribute('data-id');
            message = '';
            render();
        }
        if (button.getAttribute('data-act') === 'sync') syncNow();
        if (button.getAttribute('data-act') === 'approve') {
            store.upsert({ id: button.getAttribute('data-id'), approved: true, status: 'saved', reviewReason: '' });
            state = store.load();
            message = t('saved');
            render();
        }
    });
    document.getElementById('field-app').addEventListener('submit', onSubmit);
    document.getElementById('field-app').addEventListener('change', function (event) {
        if (event.target.id !== 'field-role') return;
        state.profile.role = event.target.value;
        if (event.target.value === 'purchasing' || event.target.value === 'store') {
            state.profile.institution = 'Whitegrass School';
            state.profile.province = 'Tafea';
            state.profile.island = 'Tanna';
        }
        if (event.target.value === 'field' || event.target.value === 'provincial') {
            state.profile.province = state.profile.province || 'Tafea';
        }
        store.save(state);
        state = store.load();
        render();
    });
    document.getElementById('field-lang').addEventListener('click', function () {
        state.profile.lang = state.profile.lang === 'bi' ? 'en' : 'bi';
        store.save(state);
        state = store.load();
        render();
    });

    if (root.navigator && root.navigator.serviceWorker && root.location.protocol !== 'file:') {
        root.navigator.serviceWorker.register('/field-sw.js').catch(function () { return null; });
    }
    render();
})(typeof window !== 'undefined' ? window : global);
