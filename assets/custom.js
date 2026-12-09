/* =====================================================================
 * P3DN 2026 - event 3781
 * Pilih kategori (kartu) -> form RSVP general -> halaman personal ?c=code
 * berisi QR code + tombol download + keterangan wajib screenshot.
 *
 * Mode halaman:
 *   - kartu   : tamu belum ada & tidak ada ?cat= yang valid
 *   - form    : ?cat=<base64 category_id> salah satu kategori di CATS
 *   - personal: halaman ?c=code (getGuestData('code') terisi)
 *
 * Tempel di Webinv > Setting > Theme > Custom JS.
 * ===================================================================== */
(function () {
    /* ====== ISI DI SINI ====== */
    var EVENT_TITLE = 'Konfirmasi Kehadiran';
    var EVENT_SUBTITLE = 'Pameran dan Penghargaan Penggunaan Produk Dalam Negeri Kementerian Perindustrian';
    var EVENT_DATE = 'Jakarta, 14 Desember 2026'; // kosong = tidak ditampilkan

    // id = category_id di portal (0 = belum diisi -> tombol nonaktif)
    // name = nama kategori di portal (dipakai mencocokkan kategori di halaman ?c=)
    var CATS = [
        {
            id: 9001, color: '#3b82f6', badge: 'PESERTA',
            title: 'Peserta (Kementerian/Lembaga)',
            icon: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4z"/>'
        },
        {
            id: 9002, color: '#22c55e', btnText: '#052e16', badge: 'PESERTA',
            title: 'Peserta (Pemerintah Daerah)',
            icon: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'
        },
        {
            id: 9003, color: '#0ea5e9', badge: 'PESERTA',
            title: 'Peserta (Badan Usaha)',
            icon: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'
        },
        {
            id: 9004, color: '#14b8a6', badge: 'PESERTA',
            title: 'Peserta (Asosiasi/Perusahaan)',
            icon: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>'
        },
        {
            id: 9005, color: '#a855f7', badge: 'NARASUMBER',
            title: 'Narasumber',
            icon: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>'
        },
        {
            id: 9006, color: '#f59e0b', btnText: '#1f1300', badge: 'PENGHARGAAN',
            title: 'Penerima Penghargaan',
            icon: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>'
        },
        {
            id: 9007, color: '#e11d48', badge: 'EXHIBITOR',
            title: 'Exhibitor (Booth Pameran)',
            icon: '<path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>'
        },
        {
            id: 9008, color: '#f97316', btnText: '#1f0a00', badge: 'COACHING CLINIC',
            title: 'Peserta Coaching Clinic',
            icon: '<path d="M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5"/>'
        }
    ];
    /* ========================== */

    // label field bawaan (fullname/telephone/email/address) tidak bisa diganti dari setting
    var LABELS = {
        fullname: { text: 'Nama', ph: 'Nama lengkap beserta gelar' },
        telephone: { text: 'Nomor Kontak', ph: 'Contoh: 081234567890' },
        email: { text: 'Email', ph: 'nama@email.com' },
        address: { text: 'Instansi/Perusahaan', ph: 'Nama instansi / perusahaan' },
        '3721': { ph: 'Jabatan' },
        '3722': { ph: 'Satuan kerja / unit kerja' }
    };

    var ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
    var BACK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
    var DOWNLOAD = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/></svg>';
    var CAMERA = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/></svg>';

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function icon(paths, size) {
        size = size || 24;
        return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
    }

    function catById(id) {
        if (!id) return null;
        for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
        return null;
    }

    function norm(v) {
        return String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    }

    function catByName(name) {
        var n = norm(name);
        if (!n) return null;
        for (var i = 0; i < CATS.length; i++) {
            if (norm(CATS[i].name || CATS[i].title) === n) return CATS[i];
        }
        return null;
    }

    function selectedCatFromUrl() {
        var raw = new URLSearchParams(window.location.search).get('cat');
        if (!raw) return null;
        try {
            return catById(parseInt(atob(raw), 10));
        } catch (e) {
            return null;
        }
    }

    // URL halaman ini dengan query baru (path event tetap)
    function urlWith(params) {
        var u = new URL(window.location.href);
        var keep = new URLSearchParams(u.search);
        var q = new URLSearchParams();
        if (keep.get('lang')) q.set('lang', keep.get('lang'));
        Object.keys(params).forEach(function (k) { q.set(k, params[k]); });
        var s = q.toString();
        return u.pathname + (s ? '?' + s : '');
    }

    function guestCode() {
        if (typeof getGuestData !== 'function') return '';
        return getGuestData('code') || '';
    }

    function anchorEl() {
        // wrapper block "Form RSVP" page builder tetap punya class migun-form-rsvp
        return document.querySelector('.migun-form-rsvp')
            || (document.getElementById('form-rsvp-general_custom') || document.getElementById('form-rsvp') || {}).parentNode
            || null;
    }

    function setMode(mode) {
        document.body.classList.add('p3dn-body', 'p3dn-mode-' + mode);
    }

    function eventHeadHtml() {
        return '<h2 class="p3dn-h1">' + esc(EVENT_TITLE) + '</h2>'
            + '<div class="p3dn-event">' + esc(EVENT_SUBTITLE) + '</div>'
            + (EVENT_DATE ? '<div class="p3dn-date">' + esc(EVENT_DATE) + '</div>' : '');
    }

    /* ------------------------------ KARTU ------------------------------ */
    function renderCards(anchor) {
        var html = '<div class="p3dn-app p3dn-cards-wrap">'
            + '<div class="p3dn-cards-head">'
            + eventHeadHtml()
            + '<p class="p3dn-lead">Pilih kategori yang sesuai untuk membuka formulir.</p>'
            + '</div>'
            + '<div class="p3dn-grid">';

        CATS.forEach(function (c) {
            var btn = c.id
                ? '<a class="p3dn-btn" href="' + esc(urlWith({ cat: btoa(String(c.id)) })) + '#p3dn-form">Isi Formulir ' + ARROW + '</a>'
                : '<span class="p3dn-btn p3dn-btn-off">Belum dibuka</span>';
            html += '<div class="p3dn-card" style="--c:' + c.color + ';--ct:' + (c.btnText || '#ffffff') + '">'
                + '<div class="p3dn-card-top">'
                + '<span class="p3dn-icon">' + icon(c.icon) + '</span>'
                + '<span class="p3dn-badge">' + esc(c.badge) + '</span>'
                + '</div>'
                + '<h3 class="p3dn-card-title">' + esc(c.title) + '</h3>'
                + (c.sub ? '<div class="p3dn-card-sub">' + esc(c.sub) + '</div>' : '')
                + (c.desc ? '<p class="p3dn-card-desc">' + esc(c.desc) + '</p>' : '<div class="p3dn-card-desc"></div>')
                + btn
                + '</div>';
        });

        html += '</div></div>';
        anchor.insertAdjacentHTML('afterbegin', html);
    }

    /* ------------------------------ FORM ------------------------------- */
    function decorateForm(anchor, cat) {
        var head = '<div class="p3dn-app p3dn-form-head" id="p3dn-form" style="--c:' + cat.color + '">'
            + '<a class="p3dn-back" href="' + esc(urlWith({})) + '">' + BACK + ' Ganti kategori</a>'
            + '<div class="p3dn-form-title">'
            + '<span class="p3dn-icon">' + icon(cat.icon) + '</span>'
            + '<div><span class="p3dn-badge">' + esc(cat.badge) + '</span>'
            + '<h2 class="p3dn-h2">' + esc(cat.title) + '</h2>'
            + '<div class="p3dn-card-sub">' + esc(EVENT_SUBTITLE) + (EVENT_DATE ? ' · ' + esc(EVENT_DATE) : '') + '</div></div>'
            + '</div>'
            + '<p class="p3dn-lead">Lengkapi data di bawah ini. Setelah dikirim, QR Code akses Anda langsung tampil.</p>'
            + '</div>';
        anchor.insertAdjacentHTML('afterbegin', head);
        anchor.style.setProperty('--c', cat.color);

        var form = document.getElementById('form-rsvp-general_custom');
        if (!form) return;

        Object.keys(LABELS).forEach(function (id) {
            var wrap = form.querySelector('[data-field-id="' + id + '"]');
            if (!wrap) return;
            var conf = LABELS[id];
            if (conf.text) {
                var span = wrap.querySelector('.uk-form-label span') || wrap.querySelector('.uk-form-label');
                if (span) {
                    span.textContent = conf.text;
                    span.setAttribute('data-en', conf.text);
                }
            }
            var input = wrap.querySelector('input:not([type=hidden]), textarea');
            if (input && conf.ph && !input.getAttribute('placeholder')) input.setAttribute('placeholder', conf.ph);
            if (input && input.tagName === 'TEXTAREA') input.setAttribute('rows', '1');
        });

        // tanda * untuk field wajib
        form.querySelectorAll('[data-field-id]').forEach(function (wrap) {
            if (wrap.querySelector('[required]')) wrap.classList.add('p3dn-req');
        });

        var tel = form.querySelector('input[name="telephone"]');
        if (tel) tel.setAttribute('inputmode', 'tel');

        var btn = document.getElementById('submit_rsvp_general_custom');
        if (btn) {
            var btnHtml = 'Kirim Konfirmasi ' + ARROW;
            btn.innerHTML = btnHtml;
            // cegah klik dobel; tombol dimatikan SETELAH data form terkirim (setTimeout)
            form.addEventListener('submit', function (e) {
                setTimeout(function () {
                    if (e.defaultPrevented) return;
                    btn.disabled = true;
                    btn.innerHTML = 'Mengirim...';
                }, 0);
            });
            // kembali lewat tombol Back browser (bfcache): aktifkan lagi
            window.addEventListener('pageshow', function () {
                btn.disabled = false;
                btn.innerHTML = btnHtml;
            });
        }

        var target = document.getElementById('p3dn-form');
        if (target && (window.location.hash === '#p3dn-form' || document.querySelector('.error-msg-form-general'))) {
            setTimeout(function () { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
        }
    }

    /* ---------------------------- PERSONAL ----------------------------- */
    function renderTicket(anchor) {
        var code = guestCode();
        var cat = catByName(getGuestData('category_name'));
        var color = cat ? cat.color : '#d4a72c';

        var qrImg = anchor.querySelector('.qrcode img')
            || document.querySelector('.qrcode img')
            || document.querySelector('img[attr="QR Code Check-in"]');
        var qrSrc = qrImg ? qrImg.getAttribute('src') : '';
        var downloadUrl = urlWith({ c: code, download_qrcode: 1 });

        var rows = [
            ['Nama', getGuestData('fullname')],
            ['Instansi/Perusahaan', getGuestData('address')],
            ['Kategori', cat ? cat.title : getGuestData('category_name')]
        ].filter(function (r) { return r[1]; });

        var html = '<div class="p3dn-app p3dn-ticket-wrap">'
            + '<div class="p3dn-ticket" style="--c:' + color + '">'
            + '<div class="p3dn-ticket-head">'
            + '<div class="p3dn-check">' + icon('<path d="M20 6 9 17l-5-5"/>', 26) + '</div>'
            + '<h2 class="p3dn-h2">Konfirmasi Kehadiran Berhasil</h2>'
            + '<div class="p3dn-card-sub">' + esc(EVENT_SUBTITLE) + (EVENT_DATE ? '<br>' + esc(EVENT_DATE) : '') + '</div>'
            + (cat ? '<span class="p3dn-badge">' + esc(cat.badge) + '</span>' : '')
            + '</div>'
            + '<div class="p3dn-qr">'
            + (qrSrc
                ? '<img src="' + esc(qrSrc) + '" alt="QR Code ' + esc(code) + '">'
                : '<div class="p3dn-qr-empty">QR Code belum tersedia. Muat ulang halaman ini.</div>')
            + '</div>'
            + '<div class="p3dn-code">' + esc(code) + '</div>'
            + '<dl class="p3dn-data">';

        rows.forEach(function (r) {
            html += '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
        });

        html += '</dl>'
            + '<div class="p3dn-ss">'
            + '<span class="p3dn-ss-icon">' + CAMERA + '</span>'
            + '<div><b>WAJIB SCREENSHOT HALAMAN INI</b>'
            + '<span>Simpan screenshot / QR Code ini sebagai bukti konfirmasi kehadiran dan tunjukkan kepada petugas registrasi saat hari acara.</span></div>'
            + '</div>'
            + (qrSrc ? '<a class="p3dn-btn p3dn-btn-block" href="' + esc(downloadUrl) + '">' + DOWNLOAD + ' Download QR Code</a>' : '')
            + '<p class="p3dn-note">Halaman ini dapat dibuka kembali melalui link:<br><span class="p3dn-link">' + esc(window.location.origin + urlWith({ c: code })) + '</span></p>'
            + '</div></div>';

        anchor.insertAdjacentHTML('afterbegin', html);
    }

    // tema microsite-01: modal "Kepada YTH / Buka Undangan" tidak relevan untuk registrasi.
    // Dibuang supaya halaman tidak terkunci (UIkit memasang class uk-modal-page di <html>).
    function removeWelcomeModal() {
        var m = document.getElementById('modal-welcome');
        if (m && m.parentNode) m.parentNode.removeChild(m);
        document.documentElement.classList.remove('uk-modal-page');
    }

    function init() {
        removeWelcomeModal();
        window.addEventListener('load', removeWelcomeModal);

        var anchor = anchorEl();
        if (!anchor) return;

        if (guestCode()) {
            setMode('personal');
            renderTicket(anchor);
            return;
        }

        var cat = selectedCatFromUrl();
        if (cat) {
            setMode('form');
            decorateForm(anchor, cat);
        } else {
            setMode('cards');
            renderCards(anchor);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
