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
    // revisi klien: tanggal di dalam judul, dalam kurung, setelah "Kementerian Perindustrian"
    var EVENT_SUBTITLE = 'Pameran dan Penghargaan Penggunaan Produk Dalam Negeri Kementerian Perindustrian (Jakarta, 14 Desember Tahun 2026)';
    var EVENT_DATE = ''; // label tanggal terpisah; kosong = tidak ditampilkan
    var JABATAN_FIELD = '3721'; // custom form Jabatan, tampil di kartu QR (halaman ?c=)

    // id = category_id di portal (0 = belum diisi -> tombol nonaktif)
    // name = nama kategori di portal (dipakai mencocokkan kategori di halaman ?c=)
    // instansi = kelompok daftar Instansi yang tampil paling atas untuk kartu ini (lainnya tetap bisa dicari)
    var CATS = [
        {
            id: 9001, color: '#3b82f6', badge: 'PESERTA',
            title: 'Peserta (Kementerian/Lembaga)',
            instansi: ['kementerian', 'lembaga'],
            icon: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4z"/>'
        },
        {
            id: 9002, color: '#22c55e', btnText: '#052e16', badge: 'PESERTA',
            title: 'Peserta (Pemerintah Daerah)',
            instansi: ['pemprov', 'pemkab'],
            icon: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'
        },
        {
            id: 9003, color: '#0ea5e9', badge: 'PESERTA',
            title: 'Peserta (Badan Usaha)',
            instansi: ['bumn'],
            icon: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'
        },
        {
            id: 9004, color: '#14b8a6', badge: 'PESERTA',
            title: 'Peserta (Asosiasi/Perusahaan)',
            instansi: ['asosiasi', 'bumn'],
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
        }
    ];
    /* ========================== */

    /* INSTANSI:START (dibuat gen-instansi.py dari instansi.txt, jangan edit manual) */
    var INSTANSI = [
        {"g": "kementerian", "label": "Kementerian", "items": ["Kementerian Koordinator Bidang Politik dan Keamanan", "Kementerian Koordinator Bidang Hukum, HAM, Imigrasi, dan Pemasyarakatan", "Kementerian Koordinator Bidang Perekonomian", "Kementerian Koordinator Bidang Pembangunan Manusia dan Kebudayaan", "Kementerian Koordinator Bidang Infrastruktur dan Pembangunan Kewilayahan", "Kementerian Koordinator Bidang Pemberdayaan Masyarakat", "Kementerian Koordinator Bidang Pangan", "Kementerian Koordinator Bidang Hilirisasi dan Transisi Energi", "Kementerian Sekretariat Negara", "Kementerian Dalam Negeri", "Kementerian Luar Negeri", "Kementerian Pertahanan", "Kementerian Agama", "Kementerian Hukum", "Kementerian Hak Asasi Manusia", "Kementerian Imigrasi dan Pemasyarakatan", "Kementerian Keuangan", "Kementerian Pendidikan Dasar dan Menengah", "Kementerian Pendidikan Tinggi, Sains, dan Teknologi", "Kementerian Kebudayaan", "Kementerian Kesehatan", "Kementerian Sosial", "Kementerian Ketenagakerjaan", "Kementerian Pelindungan Pekerja Migran Indonesia/Kepala BP2MI", "Kementerian Perdagangan", "Kementerian Energi dan Sumber Daya Mineral", "Kementerian Pekerjaan Umum", "Kementerian Perumahan dan Kawasan Permukiman", "Kementerian Desa dan Pembangunan Daerah Tertinggal", "Kementerian Transmigrasi", "Kementerian Perhubungan", "Kementerian Komunikasi dan Digital", "Kementerian Pertanian", "Kementerian Kehutanan", "Kementerian Kelautan dan Perikanan", "Kementerian Agraria dan Tata Ruang/Kepala BPN", "Kementerian Perencanaan Pembangunan Nasional/Kepala Bappenas", "Kementerian Pendayagunaan Aparatur Negara dan Reformasi Birokrasi", "Kementerian Badan Usaha Milik Negara", "Kementerian Kependudukan dan Pembangunan Keluarga/Kepala BKKBN", "Kementerian Lingkungan Hidup/Kepala BPLH", "Kementerian Investasi dan Hilirisasi/Kepala BKPM", "Kementerian Koperasi", "Kementerian Usaha Mikro, Kecil, dan Menengah", "Kementerian Pariwisata", "Kementerian Ekonomi Kreatif/Kepala Badan Ekonomi Kreatif", "Kementerian Pemberdayaan Perempuan dan Perlindungan Anak", "Kementerian Pemuda dan Olahraga", "Kementerian Haji dan Umrah", "Kementerian Perindustrian"]},
        {"g": "asosiasi", "label": "Asosiasi", "items": ["Gabungan Usaha Penunjang Energi dan Migas (GUSPENMIGAS)", "Asosiasi Produsen Bahan Kimia Pemboran Migas (APROKIP)", "Asosiasi Valve Indonesia (AVINDO)", "Asosiasi Industri Pompa Indonesia (AIPSI)", "Asosiasi Gas Industri Indonesia (AGII)", "Asosiasi Pengusaha Konstruksi Baja Indonesia (APKOBI)", "Asosiasi Perusahaan Pracetak dan Prategang Indonesia (AP3I)", "Asosiasi Semen Indonesia (ASI)", "Asosiasi Produsen Tiang Beton Indonesia (APTI)", "Perkumpulan Produsen Beton Ringan Indonesia (PROBERINDO)", "Perkumpulan Produsen Mortar Industri Indonesia (Promindo)", "Asosiasi Papan Gypsum Indonesia (APGINDO)", "Asosiasi Kaca Lembaran dan Pengaman (AKLP)", "Fiber Cement Manufacture Association (FICMA)", "Asosiasi Aspal Buton Indonesia (ASPABI)", "Asosiasi Produsen Peralatan Listrik Indonesia (APPI)", "Asosiasi Pabrikan Modul Surya Indonesia (APAMSI)", "Indonesia Boiler and Turbine Association (IBTA)", "Asosiasi Produsen Alat Kesehatan Indonesia (ASPAKI)", "Asosiasi Peneliti dan Manufaktur Alat Kesehatan Indonesia (APMAKI)", "Gabungan Pengusaha Farmasi (GP Farmasi)", "Indonesia Pharmaceutical Manufacturer Group (IPMG)", "Asosiasi Biofarmasi dan Bahan Baku Obat (AB3O)", "Asosiasi Industri Perhimpunan Pengusaha Perbekalan Kesehatan Rumah Tangga (PEKERTI)"]},
        {"g": "lembaga", "label": "Lembaga", "items": ["Markas Besar TNI", "Markas Besar TNI Angkatan Darat", "Markas Besar TNI Angkatan Laut", "Markas Besar TNI Angkatan Udara", "Kepolisian Negara RI", "Sekretariat Kabinet RI", "Mahkamah Agung RI", "Mahkamah Konstitusi RI", "Komisi Yudisial RI", "Kejaksaan Agung RI", "Majelis Permusyawaratan Rakyat RI", "Dewan Perwakilan Rakyat RI", "Dewan Perwakilan Daerah RI", "Dewan Ketahanan Nasional", "Ombudsman RI", "Badan Pemeriksa Keuangan (BPK)", "Komisi Nasional Hak Asasi Manusia (Komnas HAM)", "Komisi Pemberantasan Korupsi (KPK)", "Komisi Pengawas Persaingan Usaha (KPPU)", "Komisi Pemilihan Umum (KPU)", "Badan Pengawas Pemilihan Umum (BAWASLU)", "Arsip Nasional Republik Indonesia (ANRI)", "Badan Informasi Geospasial (BIG)", "Badan Keamanan Laut Republik Indonesia (BAKAMLA)", "Badan Kepegawaian Negara (BKN)", "Badan Meteorologi, Klimatologi, dan Geofisika (BMKG)", "Badan Narkotika Nasional (BNN)", "Badan Nasional Penanggulangan Bencana (BNPB)", "Badan Nasional Penanggulangan Terorisme (BNPT)", "Badan Pelindungan Pekerja Migran Indonesia (BP2Ml)", "Badan Pengawas Keuangan dan Pembangunan (BPKP)", "Badan Pengawas Tenaga Nuklir (BAPETEN)", "Badan Pengawasan Obat dan Makanan (BPOM)", "Badan Pusat Statistik (BPS)", "Badan Nasional Pencarian dan Pertolongan (BNPP)", "Badan Siber dan Sandi Negara (BSSN)", "Badan Standardisasi Nasional (BSN)", "Lembaga Administrasi Negara (LAN)", "Lembaga Kebijakan Pengadaan Barang/Jasa Pemerintah (LKPP)", "Lembaga Ketahanan Nasional (Lemhanas)", "Perpustakaan Nasional (PERPUSNAS)", "Badan Riset dan Inovasi Nasional (BRIN)", "Lembaga Perlindungan Saksi dan Korban (LPSK)", "Badan Intelijen Negara (BIN)", "Badan Pangan Nasional", "Badan Nasional Pengelola Perbatasan", "Lembaga Penyiaran Publik Televisi Republik Indonesia", "Lembaga Penyiaran Radio Republik Indonesia", "Otorita Ibu Kota Nusantara (OIKN)", "Pusat Pelaporan Dan Analisis Transaksi Keuangan (PPATK)", "Badan Pembinaan Ideologi Pancasila (BPIP)", "Badan Pengusahaan Kawasan Perdagangan Bebas Dan Pelabuhan Bebas Batam", "Badan Pengusahaan Kawasan Perdagangan Bebas Dan Pelabuhan Bebas Sabang", "Badan Gizi Nasional", "Bank Indonesia"]},
        {"g": "bumn", "label": "Badan Usaha", "items": ["PT Perusahaan Listrik Negara (Persero)", "PT Pertamina (Persero)", "PT Pupuk Indonesia (Persero)", "PT Semen Indonesia (Persero) Tbk", "PT Waskita Karya (Persero) Tbk", "PT Hutama Karya (Persero)", "PT Bank Mandiri (Persero) Tbk", "PT Bank Rakyat Indonesia (Persero) Tbk", "PT Kereta Api Indonesia (Persero)", "PT Telkom Indonesia (Persero) Tbk", "Perum BULOG", "PT Jasa Marga (Persero) Tbk", "PT Aviasi Pariwisata Indonesia (Persero)", "PT Bank Negara Indonesia (Persero) Tbk", "PT Bank Tabungan Negara (Persero) Tbk", "PT Mineral Industri Indonesia (Persero)", "PT Danareksa (Persero)", "PT Perkebunan Nusantara III (Persero)", "PT Bio Farma (Persero) dan Sub Holding", "PT Len Industri (Persero) dan Sub Holding", "PT Industri Kereta Api (Persero)", "PT Krakatau Steel (Persero) Tbk", "PT Biro Klasifikasi Indonesia (Persero)", "PT Surveyor Indonesia", "PT Sucofindo (Persero)", "PT Anindya Wiraputra Konsult"]},
        {"g": "pemprov", "label": "Pemerintah Provinsi", "items": ["Gubernur Aceh", "Gubernur Sumatera Utara", "Gubernur Sumatera Barat", "Gubernur Riau", "Gubernur Jambi", "Gubernur Sumatera Selatan", "Gubernur Bengkulu", "Gubernur Bangka Belitung", "Gubernur Kepulauan Riau", "Gubernur Lampung", "Gubernur Banten", "Gubernur Daerah Khusus Ibukota Jakarta", "Gubernur Jawa Barat", "Gubernur Jawa Tengah", "Gubernur Daerah Istimewa Yogyakarta", "Gubernur Jawa Timur", "Gubernur Bali", "Gubernur Nusa Tenggara Barat", "Gubernur Nusa Tenggara Timur", "Gubernur Kalimantan Barat", "Gubernur Kalimantan Tengah", "Gubernur Kalimantan Selatan", "Gubernur Kalimantan Timur", "Gubernur Kalimantan Utara", "Gubernur Sulawesi Utara", "Gubernur Sulawesi Tengah", "Gubernur Sulawesi Selatan", "Gubernur Sulawesi Tenggara", "Gubernur Gorontalo", "Gubernur Sulawesi Barat", "Gubernur Maluku", "Gubernur Maluku Utara", "Gubernur Papua", "Gubernur Papua Barat", "Gubernur Papua Selatan", "Gubernur Papua Tengah", "Gubernur Papua Pegunungan", "Gubernur Papua Barat Daya"]},
        {"g": "pemkab", "label": "Kabupaten/Kota - Banten", "items": ["Bupati Lebak", "Bupati Pandeglang", "Bupati Serang", "Bupati Tangerang", "Walikota Cilegon", "Walikota Serang", "Walikota Tangerang", "Walikota Tangerang Selatan"]},
        {"g": "pemkab", "label": "Kabupaten/Kota - DKI Jakarta", "items": ["Bupati Administrasi Kepulauan Seribu", "Walikota Administrasi Jakarta Barat", "Walikota Administrasi Jakarta Pusat", "Walikota Administrasi Jakarta Selatan", "Walikota Administrasi Jakarta Timur", "Walikota Administrasi Jakarta Utara"]},
        {"g": "pemkab", "label": "Kabupaten/Kota - Jawa Barat", "items": ["Bupati Bandung", "Bupati Bandung Barat", "Bupati Bekasi", "Bupati Bogor", "Bupati Ciamis", "Bupati Cianjur", "Bupati Cirebon", "Bupati Garut", "Bupati Indramayu", "Bupati Karawang", "Bupati Kuningan", "Bupati Majalengka", "Bupati Pangandaran", "Bupati Purwakarta", "Bupati Subang", "Bupati Sukabumi", "Bupati Sumedang", "Bupati Tasikmalaya", "Walikota Bandung", "Walikota Banjar", "Walikota Bekasi", "Walikota Bogor", "Walikota Cimahi", "Walikota Cirebon", "Walikota Depok", "Walikota Sukabumi", "Walikota Tasikmalaya"]},
        {"g": "pemkab", "label": "Kabupaten/Kota - Jawa Tengah", "items": ["Bupati Banjarnegara", "Bupati Banyumas", "Bupati Batang", "Bupati Blora", "Bupati Boyolali", "Bupati Brebes", "Bupati Cilacap", "Bupati Demak", "Bupati Grobogan", "Bupati Jepara", "Bupati Karanganyar", "Bupati Kebumen", "Bupati Kendal", "Bupati Klaten", "Bupati Kudus", "Bupati Magelang", "Bupati Pati", "Bupati Pekalongan", "Bupati Pemalang", "Bupati Purbalingga", "Bupati Purworejo", "Bupati Rembang", "Bupati Semarang", "Bupati Sragen", "Bupati Sukoharjo", "Bupati Tegal", "Bupati Temanggung", "Bupati Wonogiri", "Bupati Wonosobo", "Walikota Magelang", "Walikota Pekalongan", "Walikota Salatiga", "Walikota Semarang", "Walikota Surakarta", "Walikota Tegal"]},
        {"g": "pemkab", "label": "Kabupaten/Kota - DI Yogyakarta", "items": ["Bupati Bantul", "Bupati Gunungkidul", "Bupati Kulon Progo", "Bupati Sleman", "Walikota Yogyakarta"]},
        {"g": "pemkab", "label": "Kabupaten/Kota - Jawa Timur", "items": ["Bupati Bangkalan", "Bupati Banyuwangi", "Bupati Blitar", "Bupati Bojonegoro", "Bupati Bondowoso", "Bupati Gresik", "Bupati Jember", "Bupati Jombang", "Bupati Kediri", "Bupati Lamongan", "Bupati Lumajang", "Bupati Madiun", "Bupati Magetan", "Bupati Malang", "Bupati Mojokerto", "Bupati Nganjuk", "Bupati Ngawi", "Bupati Pacitan", "Bupati Pamekasan", "Bupati Pasuruan", "Bupati Ponorogo", "Bupati Probolinggo", "Bupati Sampang", "Bupati Sidoarjo", "Bupati Situbondo", "Bupati Sumenep", "Bupati Trenggalek", "Bupati Tuban", "Bupati Tulungagung", "Walikota Batu", "Walikota Blitar", "Walikota Kediri", "Walikota Madiun", "Walikota Malang", "Walikota Mojokerto", "Walikota Pasuruan", "Walikota Probolinggo", "Walikota Surabaya"]}
    ];
    /* INSTANSI:END */

    // label field bawaan (fullname/telephone/email/address) tidak bisa diganti dari setting
    var LABELS = {
        fullname: { text: 'Nama', ph: 'Nama lengkap beserta gelar' },
        telephone: { text: 'Nomor Kontak', ph: 'Contoh: 081234567890' },
        email: { text: 'Email', ph: 'nama@email.com' },
        address: { text: 'Instansi/Perusahaan', ph: 'Ketik nama instansi, mis. Kementerian ...' },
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

        setupInstansi(form, cat);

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

    /* ------------------------ INSTANSI (autocomplete) ------------------------ */
    function normText(v) {
        var t = String(v || '').toLowerCase();
        if (t.normalize) t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
        t = t.replace(/[^a-z0-9]+/g, ' ').trim();
        // salah ketik umum
        return t.replace(/\bkementrian\b/g, 'kementerian').replace(/\bwalkot\b/g, 'walikota');
    }

    function escRe(v) {
        return v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    // field address (Instansi/Perusahaan): daftar saran dari INSTANSI, tetap boleh diketik bebas
    function setupInstansi(form, cat) {
        if (typeof INSTANSI === 'undefined' || !INSTANSI.length) return;
        var wrap = form.querySelector('[data-field-id="address"]');
        var input = wrap && wrap.querySelector('textarea, input:not([type=hidden])');
        if (!input) return;

        // kelompok prioritas kartu ini di atas, sisanya urutan asli
        var prio = cat.instansi || [];
        var groups = INSTANSI.map(function (g, i) {
            var p = prio.indexOf(g.g);
            return { g: g, rank: p > -1 ? p : prio.length + i };
        }).sort(function (a, b) { return a.rank - b.rank; }).map(function (x) {
            return {
                label: x.g.label,
                items: x.g.items.map(function (t) { return { text: t, key: normText(t) }; })
            };
        });

        var host = input.parentNode;
        host.classList.add('p3dn-ac-host');
        var list = document.createElement('div');
        list.className = 'p3dn-ac';
        list.id = 'p3dn-ac-list';
        list.setAttribute('role', 'listbox');
        list.hidden = true;
        // SETELAH input asli (page builder memasang required ke kontrol PERTAMA di blok field)
        host.appendChild(list);

        var hint = document.createElement('div');
        hint.className = 'p3dn-ac-hint';
        hint.textContent = 'Pilih dari daftar, atau ketik manual bila instansi tidak ada di daftar.';
        host.appendChild(hint);

        input.setAttribute('autocomplete', 'off');
        input.setAttribute('role', 'combobox');
        input.setAttribute('aria-autocomplete', 'list');
        input.setAttribute('aria-controls', list.id);
        input.setAttribute('aria-expanded', 'false');

        var shown = [];
        var active = -1;

        function render() {
            var q = normText(input.value);
            var tokens = q ? q.split(' ') : [];
            var re = tokens.length
                ? new RegExp('(' + tokens.map(escRe).sort(function (a, b) { return b.length - a.length; }).join('|') + ')', 'ig')
                : null;
            var html = '';
            shown = [];
            groups.forEach(function (g) {
                var hits = g.items.filter(function (it) {
                    for (var i = 0; i < tokens.length; i++) if (it.key.indexOf(tokens[i]) === -1) return false;
                    return true;
                });
                if (!hits.length) return;
                html += '<div class="p3dn-ac-group">' + esc(g.label) + '</div>';
                hits.forEach(function (it) {
                    var label = esc(it.text);
                    if (re) label = label.replace(re, '<mark>$1</mark>');
                    html += '<div class="p3dn-ac-opt" role="option" id="p3dn-ac-' + shown.length + '" data-i="' + shown.length + '">' + label + '</div>';
                    shown.push(it.text);
                });
            });
            if (!shown.length) {
                html = '<div class="p3dn-ac-empty">Tidak ada di daftar. Lanjutkan mengetik untuk mengisi manual.</div>';
            }
            list.innerHTML = html;
            active = -1;
            input.removeAttribute('aria-activedescendant');
        }

        function open() {
            render();
            list.hidden = false;
            input.setAttribute('aria-expanded', 'true');
        }

        function close() {
            list.hidden = true;
            active = -1;
            input.setAttribute('aria-expanded', 'false');
            input.removeAttribute('aria-activedescendant');
        }

        function setActive(i) {
            var opts = list.querySelectorAll('.p3dn-ac-opt');
            if (!opts.length) return;
            active = (i + opts.length) % opts.length;
            opts.forEach(function (o, k) { o.classList.toggle('is-active', k === active); });
            opts[active].scrollIntoView({ block: 'nearest' });
            input.setAttribute('aria-activedescendant', opts[active].id);
        }

        function choose(i) {
            if (shown[i] == null) return;
            input.value = shown[i];
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            close();
        }

        input.addEventListener('focus', open);
        input.addEventListener('click', function () { if (list.hidden) open(); });
        input.addEventListener('input', function () {
            // field satu baris: buang baris baru hasil tempel
            if (/[\r\n]/.test(input.value)) input.value = input.value.replace(/[\r\n]+/g, ' ');
            if (list.hidden) open(); else render();
        });
        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (list.hidden) open();
                setActive(active + 1);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (list.hidden) open();
                setActive(active - 1);
            } else if (e.key === 'Enter') {
                // jangan buat baris baru / submit dari field ini
                e.preventDefault();
                if (!list.hidden && active > -1) choose(active);
                else close();
            } else if (e.key === 'Escape' || e.key === 'Tab') {
                close();
            }
        });
        // mousedown (bukan click) supaya input belum blur saat opsi dipilih
        list.addEventListener('mousedown', function (e) {
            var opt = e.target.closest ? e.target.closest('.p3dn-ac-opt') : null;
            e.preventDefault();
            if (opt) choose(parseInt(opt.getAttribute('data-i'), 10));
        });
        input.addEventListener('blur', function () {
            setTimeout(close, 120);
        });
    }

    /* ---------------------------- PERSONAL ----------------------------- */
    // Jabatan tidak ada di getGuestData() event ini. Nilainya diambil dari form personal
    // bawaan (#form-rsvp, disembunyikan) yang sudah terisi additional_data tamu.
    // Syarat: field Jabatan aktif di custom form RSVP personal.
    function guestCustomValue(fid) {
        var add = getGuestData('additional_data');
        if (add && typeof add === 'object' && add[fid] != null && add[fid] !== '') {
            return Array.isArray(add[fid]) ? add[fid].join(', ') : String(add[fid]);
        }
        var wrap = document.querySelector('.input-rsvp-' + fid);
        if (!wrap) return '';
        var el = wrap.querySelector('[name="additional_data[' + fid + ']"]:checked')
            || wrap.querySelector('[name^="additional_data[' + fid + ']"]:not([type="radio"]):not([type="checkbox"])');
        if (!el) return '';
        if (el.tagName === 'SELECT' && el.multiple) {
            return Array.prototype.filter.call(el.options, function (o) { return o.selected; })
                .map(function (o) { return o.value; }).join(', ');
        }
        return String(el.value || '').trim();
    }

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
            ['Jabatan', guestCustomValue(JABATAN_FIELD), 'p3dn-data-hl'],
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
            html += '<div' + (r[2] ? ' class="' + r[2] + '"' : '') + '><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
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
