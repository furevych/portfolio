// Simplified, self-contained demo of the Astra Supplies workflow. Sample data only.
(function () {
    var root = document.getElementById('demo');
    if (!root) return;
    var items = [
        { id: 1, name: 'Hydrophilic guide wire', params: '0.035" · 260 cm · angled', cat: 'Guidewires', loc: 'A1', qty: 42 },
        { id: 2, name: 'Hydrophilic guide wire', params: '0.035" · 180 cm · straight', cat: 'Guidewires', loc: 'A1', qty: 18 },
        { id: 3, name: 'Microcatheter', params: '2.4F · 150 cm', cat: 'Microcatheters', loc: 'B3', qty: 6 },
        { id: 4, name: 'Venous stent system', params: '20 x 160 mm · 80 cm', cat: 'Stents', loc: 'C2', qty: 4 },
        { id: 5, name: 'Introducer sheath', params: '6F · 11 cm', cat: 'Sheaths', loc: 'A4', qty: 25 }
    ];
    var requests = [{ id: 1, itemId: 3, qty: 10, status: 'requested' }];
    var log = ['Demo started with sample stock'];
    var tab = 'stock', query = '', lastReceive = null, nextReq = 2;
    var hints = {
        stock: 'Every supply has an exact name and its own parameters, so look-alike items are never mixed up. Try the search.',
        request: 'An office asks the warehouse for an item, then marks it received when it arrives. Only two stages.',
        receive: 'A delivery is checked into stock. A wrong entry can be undone straight away.',
        count: 'Stock is verified on site with quick plus and minus buttons.'
    };
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function item(id) { return items.filter(function (i) { return i.id === id; })[0]; }
    function label(i) { return i.name + ' (' + i.params + ')'; }
    function note(t) { log.unshift(t); log = log.slice(0, 4); }
    function options() { return items.map(function (i) { return '<option value="' + i.id + '">' + esc(label(i)) + '</option>'; }).join(''); }
    function row(i, extra) {
        return '<tr><td><b>' + esc(i.name) + '</b><small>' + esc(i.params) + '</small></td>' +
            '<td class="hide-sm">' + esc(i.cat) + '</td><td class="hide-sm">' + esc(i.loc) + '</td>' + extra + '</tr>';
    }
    function view() {
        if (tab === 'stock') {
            var q = query.toLowerCase();
            var rows = items.filter(function (i) { return (i.name + ' ' + i.params + ' ' + i.cat).toLowerCase().indexOf(q) !== -1; });
            return '<div class="demo-form"><label>Search items<input id="dq" value="' + esc(query) + '" placeholder="e.g. guide wire, 2.4F"></label></div>' +
                '<table class="demo-table"><thead><tr><th>Item</th><th class="hide-sm">Category</th><th class="hide-sm">Location</th><th class="num">On hand</th></tr></thead><tbody>' +
                (rows.map(function (i) { return row(i, '<td class="num">' + i.qty + '</td>'); }).join('') || '<tr><td colspan="4">No items match.</td></tr>') + '</tbody></table>';
        }
        if (tab === 'request') {
            return '<div class="demo-form"><label>Item<select id="ri">' + options() + '</select></label>' +
                '<label class="narrow">Quantity<input id="rq" type="number" min="1" value="5"></label>' +
                '<button class="dbtn" data-act="request">Request from warehouse</button></div>' +
                '<table class="demo-table"><thead><tr><th>Item</th><th class="num">Qty</th><th>Status</th><th></th></tr></thead><tbody>' +
                requests.map(function (r) {
                    var i = item(r.itemId);
                    return '<tr><td><b>' + esc(i.name) + '</b><small>' + esc(i.params) + '</small></td><td class="num">' + r.qty + '</td>' +
                        '<td><span class="pill ' + r.status + '">' + (r.status === 'requested' ? 'Requested' : 'Received') + '</span></td>' +
                        '<td>' + (r.status === 'requested' ? '<button class="dbtn ghost small" data-act="got" data-id="' + r.id + '">Mark received</button>' : '') + '</td></tr>';
                }).join('') + '</tbody></table>';
        }
        if (tab === 'receive') {
            return '<div class="demo-form"><label>Item<select id="ci">' + options() + '</select></label>' +
                '<label class="narrow">Quantity<input id="cq" type="number" min="1" value="10"></label>' +
                '<button class="dbtn" data-act="receive">Submit into stock</button>' +
                (lastReceive ? '<button class="dbtn ghost" data-act="undo">Undo last</button>' : '') + '</div>' +
                (lastReceive ? '<p>Added <b>' + lastReceive.qty + '</b> of ' + esc(label(item(lastReceive.itemId))) + '. On hand now: <b>' + item(lastReceive.itemId).qty + '</b>.</p>' : '<p class="muted">Pick an item and a quantity, then submit.</p>');
        }
        return '<table class="demo-table"><thead><tr><th>Item</th><th class="hide-sm">Category</th><th class="hide-sm">Location</th><th class="num">Count</th></tr></thead><tbody>' +
            items.map(function (i) {
                return row(i, '<td class="num"><button class="dbtn ghost small" data-act="minus" data-id="' + i.id + '" aria-label="One less">&minus;</button> ' + i.qty +
                    ' <button class="dbtn ghost small" data-act="plus" data-id="' + i.id + '" aria-label="One more">+</button></td>');
            }).join('') + '</tbody></table>';
    }
    function render() {
        var tabs = [['stock', 'Stock'], ['request', 'Request'], ['receive', 'Receive'], ['count', 'Count']];
        root.innerHTML = '<div class="demo-bar"><strong>Supplies &middot; demo</strong><span>Simplified demo &middot; sample data only</span></div>' +
            '<div class="demo-tabs" role="tablist">' + tabs.map(function (t) {
                return '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (tab === t[0]) + '">' + t[1] + '</button>';
            }).join('') + '</div>' +
            '<div class="demo-body"><div class="demo-hint">' + hints[tab] + '</div>' + view() + '</div>' +
            '<div class="demo-log"><b>Activity</b> (each change is also written to the shared sheet)<ul>' +
            log.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
        var dq = document.getElementById('dq');
        if (dq) dq.addEventListener('input', function () {
            query = dq.value; render();
            var n = document.getElementById('dq'); n.focus(); n.setSelectionRange(query.length, query.length);
        });
    }
    function num(id) { return Math.max(1, Math.min(999, parseInt(document.getElementById(id).value, 10) || 1)); }
    root.addEventListener('click', function (e) {
        var t = e.target.closest('button'); if (!t) return;
        if (t.dataset.tab) { tab = t.dataset.tab; render(); return; }
        var act = t.dataset.act, id = parseInt(t.dataset.id, 10), i;
        if (act === 'request') {
            i = item(parseInt(document.getElementById('ri').value, 10));
            requests.unshift({ id: nextReq++, itemId: i.id, qty: num('rq'), status: 'requested' });
            note('Requested ' + requests[0].qty + ' x ' + label(i));
        } else if (act === 'got') {
            var r = requests.filter(function (x) { return x.id === id; })[0];
            r.status = 'received'; item(r.itemId).qty += r.qty;
            note('Received ' + r.qty + ' x ' + label(item(r.itemId)) + ' from the warehouse');
        } else if (act === 'receive') {
            i = item(parseInt(document.getElementById('ci').value, 10));
            lastReceive = { itemId: i.id, qty: num('cq') }; i.qty += lastReceive.qty;
            note('Received ' + lastReceive.qty + ' x ' + label(i) + ' into stock');
        } else if (act === 'undo' && lastReceive) {
            i = item(lastReceive.itemId); i.qty -= lastReceive.qty;
            note('Undid receiving ' + lastReceive.qty + ' x ' + label(i)); lastReceive = null;
        } else if (act === 'plus' || act === 'minus') {
            i = item(id); i.qty = Math.max(0, i.qty + (act === 'plus' ? 1 : -1));
            note('Count for ' + label(i) + ' set to ' + i.qty);
        }
        render();
    });
    render();
})();
