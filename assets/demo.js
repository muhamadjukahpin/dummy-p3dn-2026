/* =====================================================================
 * DUMMY P3DN 2026 - meniru bagian server webinv supaya custom.js
 * (file yang sama dengan production) bisa jalan di hosting statis.
 *
 *   - halaman umum / ?cat=  : form tiruan dengan markup sama seperti webinv
 *   - submit                : data disimpan di localStorage, lalu ke ?c=KODE
 *   - ?c=KODE               : getGuestData() + gambar QR (dibuat di browser)
 *   - Download QR           : PNG dibuat di browser (production: dari server)
 * ===================================================================== */
(function () {
    // diisi build-dummy.py dari CATS di custom-js.js (id dummy -> nama kategori)
    var DEMO_CATS = {
        "9001": "Peserta (Kementerian/Lembaga)",
        "9002": "Peserta (Pemerintah Daerah)",
        "9003": "Peserta (Badan Usaha)",
        "9004": "Peserta (Asosiasi/Perusahaan)",
        "9005": "Narasumber",
        "9006": "Penerima Penghargaan",
        "9007": "Exhibitor (Booth Pameran)"
};

    var STORE = 'p3dn_demo_guests';
    var params = new URLSearchParams(window.location.search);
    var anchor = document.getElementById('demo-anchor');

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function loadGuests() {
        try {
            return JSON.parse(localStorage.getItem(STORE) || '{}');
        } catch (e) {
            return {};
        }
    }

    function saveGuest(g) {
        var all = loadGuests();
        all[g.code] = g;
        try {
            localStorage.setItem(STORE, JSON.stringify(all));
        } catch (e) { /* mode private: abaikan */ }
    }

    function randomCode() {
        var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        var out = 'P3DN';
        for (var i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
        return out;
    }

    function makeQr(text) {
        if (typeof qrcode !== 'function') return null;
        var qr = qrcode(0, 'M');
        qr.addData(text);
        qr.make();
        return qr;
    }

    function qrPngDataUrl(text, size) {
        var qr = makeQr(text);
        if (!qr) return '';
        var n = qr.getModuleCount();
        var quiet = 4;
        var cell = Math.max(4, Math.floor(size / (n + quiet * 2)));
        var px = cell * (n + quiet * 2);
        var canvas = document.createElement('canvas');
        canvas.width = px;
        canvas.height = px;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, px, px);
        ctx.fillStyle = '#000000';
        for (var r = 0; r < n; r++) {
            for (var c = 0; c < n; c++) {
                if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
            }
        }
        return canvas.toDataURL('image/png');
    }

    /* ------------------------- halaman personal ------------------------- */
    var code = params.get('c');
    var guest = null;

    if (code) {
        guest = loadGuests()[code] || {
            // link dibuka di perangkat lain: tampilkan contoh data
            code: code,
            fullname: 'Contoh Nama Peserta',
            address: 'Contoh Instansi / Perusahaan',
            jabatan: 'Contoh Jabatan',
            telephone: '081234567890',
            email: 'contoh@email.com',
            category_name: DEMO_CATS[Object.keys(DEMO_CATS)[0]] || '',
            status_on_website: 'Going'
        };
    }

    window.getGuestData = function (idx) {
        if (!guest) return '';
        return guest[idx] != null ? guest[idx] : '';
    };

    if (guest) {
        var qrSrc = qrPngDataUrl(guest.code, 600);
        anchor.innerHTML = '<form id="form-rsvp">'
            + '<div class="custom-elmidxhitler01" style="display:none">'
            + '<div class="qrcode">' + (qrSrc ? '<img src="' + qrSrc + '" alt="">' : '') + '</div>'
            + '</div>'
            // seperti webinv: form personal terisi additional_data tamu (Jabatan dibaca custom.js dari sini)
            + '<div class="uk-margin input-rsvp-3721" data-field-id="3721" style="display:none">'
            + '<input type="text" class="uk-input" name="additional_data[3721]" value="' + esc(guest.jabatan || '') + '">'
            + '</div></form>';

        // tombol Download dari custom.js mengarah ke ?c=..&download_qrcode=1 (server);
        // di dummy, PNG dibuat langsung di browser
        document.addEventListener('click', function (e) {
            var a = e.target.closest ? e.target.closest('a[href*="download_qrcode"]') : null;
            if (!a) return;
            e.preventDefault();
            var link = document.createElement('a');
            link.href = qrPngDataUrl(guest.code, 1000);
            link.download = guest.code + '.png';
            document.body.appendChild(link);
            link.click();
            link.remove();
        }, true);
        return;
    }

    /* ------------------------- form (tiruan webinv) ------------------------- */
    var catId = 0;
    try {
        catId = params.get('cat') ? parseInt(atob(params.get('cat')), 10) : 0;
    } catch (e) {
        catId = 0;
    }

    function field(id, label, control) {
        return '<div class="input-rsvp-general-' + id + '" data-field-id="' + id + '">'
            + '<div class="uk-margin input-rsvp-section input-rsvp-yes" data-field-id="' + id + '" data-required="Y">'
            + '<label class="uk-form-label" for="f-' + id + '"><span>' + esc(label) + '</span></label>'
            + '<div class="uk-form-controls">' + control + '</div>'
            + '<div class="uk-text-meta"></div>'
            + '</div></div>';
    }

    // label bawaan webinv (custom.js yang mengganti teksnya, sama seperti production)
    anchor.innerHTML = '<form action="" id="form-rsvp-general_custom" method="POST">'
        + (DEMO_CATS[catId]
            ? '<div class="uk-margin input-rsvp-section input-rsvp-yes input-guest-category"><label class="uk-form-label">Category</label>'
              + '<div class="uk-form-controls"><input class="uk-input" value="' + esc(String(DEMO_CATS[catId]).toUpperCase()) + '" readonly></div></div>'
            : '')
        + '<div class="rsvp-section" data-section-id="sec_1">'
        + field('fullname', 'Nama Lengkap', '<input class="uk-input" id="f-fullname" name="fullname" required>')
        + field('3721', 'Jabatan', '<input class="uk-input" id="f-3721" name="custom_3721" required>')
        + field('3722', 'Satuan Kerja', '<input class="uk-input" id="f-3722" name="custom_3722" required>')
        + field('address', 'Alamat', '<textarea class="uk-input" id="f-address" name="address" required></textarea>')
        + field('telephone', 'No Whatsapp', '<input class="uk-input" id="f-telephone" name="telephone" type="number" required>')
        + field('email', 'Alamat Email', '<input class="uk-input" id="f-email" name="email" type="email" required>')
        + '</div>'
        + '<div class="uk-margin input-rsvp-general-submit">'
        + '<button class="uk-button uk-button-theme" type="submit" id="submit_rsvp_general_custom">Submit</button>'
        + '</div></form>';

    var form = document.getElementById('form-rsvp-general_custom');
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var g = {
            code: randomCode(),
            fullname: form.fullname.value.trim(),
            address: form.address.value.trim(),
            telephone: form.telephone.value.trim(),
            email: form.email.value.trim(),
            jabatan: form.custom_3721.value.trim(),
            satuan_kerja: form.custom_3722.value.trim(),
            category_name: DEMO_CATS[catId] || '',
            status_on_website: 'Going'
        };
        saveGuest(g);
        var btn = document.getElementById('submit_rsvp_general_custom');
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Mengirim...';
        }
        // jeda singkat supaya terasa seperti kirim ke server
        setTimeout(function () {
            window.location.href = window.location.pathname + '?c=' + encodeURIComponent(g.code);
        }, 500);
    });
})();
