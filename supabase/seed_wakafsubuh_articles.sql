-- ============================================================================
-- 10 Real Kabar Wakaf Articles migrated from old wakafsubuh.com (WordPress)
-- Cover images are hosted locally in /public/images/kabar/ so they never break
-- when wakafsubuh.com DNS moves from WordPress to Vercel.
-- ============================================================================

insert into public.articles (slug, title, excerpt, content_md, cover_image_url, category, status, published_at)
values ('pengadaan-sumur-bor-dan-pompa-air-di-desa-ciambar-sukabumi', 'Pengadaan Sumur Bor dan Pompa Air di Desa Ciambar Sukabumi', 'Desa Ciambar (Sukabumi, Jawa Barat) berada dekat dengan titik mata air yang menjadi sumber sumber industri pengolahan air minum berskala nasional. Meskipun memiliki […]', 'Desa Ciambar (Sukabumi, Jawa Barat) berada dekat dengan titik mata air yang menjadi sumber sumber industri pengolahan air minum berskala nasional. Meskipun memiliki kondisi ini, Desa Ciambar masih merasakan kekurangan air bersih dan sangat bergantung kepada air hujan serta mata air permukaan lain untuk memenuhi kebutuhan sehari – hari. Kondisi ini akan semakin berat apabila musim kemarau tiba.

Program ini menyasar warga masyarakat Desa Ciambar. Sistem ini akan mengaliri 2 RT dengan jumlah Penerima manfaat program ini lebih dari 100 penduduk. Telah dilakukan pengeboran dan pemasangan set pompa, bor, dan pipa sumur. Proses pengerjaan proyek telah sampai pada tahap pembuatan torent air guna sebagai penampungan air dengan kapasitas 4000 Liter.

Update:

Sebelumnya telah dilakukan pengeboran sedalam 75 m. Analisis lanjutan menghasilkan kebutuhan optimasi kebutuhan air warga setempat melalui pengeboran 100 m. Saat ini sedang dilakukan pengeboran tambahan (25 m) setelah sempat terhenti 3 hari akibat rusaknya mesin diesel.', '/images/kabar/pengadaan-sumur-bor-dan-pompa-air-di-desa-ciambar-sukabumi.jpg', 'Berita', 'published', '2022-07-29T10:18:43Z')
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content_md = excluded.content_md,
  cover_image_url = excluded.cover_image_url,
  category = excluded.category,
  status = 'published',
  published_at = excluded.published_at;

insert into public.articles (slug, title, excerpt, content_md, cover_image_url, category, status, published_at)
values ('pembangunan-plts-di-yayasan-al-hidayah-condet', 'Pembangunan PLTS di Yayasan Al Hidayah Condet', 'Masjid Alhidayah adalah salah satu masjid yang sangat produktif dalam menghadirkan dakwah islam di daerah Condet, Jakarta timur. Selain memiliki santri tahfidz quran, […]', 'Masjid Alhidayah adalah salah satu masjid yang sangat produktif dalam menghadirkan dakwah islam di daerah Condet, Jakarta timur. Selain memiliki santri tahfidz quran, masjid ini sangat aktif berdakwah di masyarakat baik secara online melalui berbagai media sosial dan juga secara langsung melalui berbagai kegiatan sosial yang dilakukan. Kegiatan masjid ini berada di bawah naungan Yayasan Hidayatul Islam Jakarta dengan ketua pengurus yayasan Dr. Budhy Kurniawan.

Telah dilakukan pemasangan dan operasional sistem. Pemasangan set PLTS dilakukan melalui perakitan hingga monitoring (Mei – Juni 2022)', '/images/kabar/pembangunan-plts-di-yayasan-al-hidayah-condet.jpg', 'Berita', 'published', '2022-07-29T10:15:48Z')
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content_md = excluded.content_md,
  cover_image_url = excluded.cover_image_url,
  category = excluded.category,
  status = 'published',
  published_at = excluded.published_at;

insert into public.articles (slug, title, excerpt, content_md, cover_image_url, category, status, published_at)
values ('penyaluran-modal-usaha-pengadaan-hewan-qurban-di-bali', 'Penyaluran modal usaha pengadaan Hewan Qurban di Bali', 'Wakaf produktif ini bekerja sama dengan peternak sapi asal Bali, Zulrachmad Lontor. Kerjasama Wakaf Produktif ini bernilai Rp 100.000.000 menggunakan skema murbahah dimana […]', 'Wakaf produktif ini bekerja sama dengan peternak sapi asal Bali, Zulrachmad Lontor. Kerjasama Wakaf Produktif ini bernilai Rp 100.000.000 menggunakan skema murbahah dimana prosentase margin tetap 7%. Pengembalian modal dan margin keuntungan akan diberikan 3 bulan sejak penanaman modal bulan Mei 2022. Melalui Kerjasama hewan qurban menuju Idul Adha, telah tersedia sejumlah 1000 Sapi Qurban.', '/images/kabar/penyaluran-modal-usaha-pengadaan-hewan-qurban-di-bali.jpeg', 'Berita', 'published', '2022-07-29T10:12:24Z')
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content_md = excluded.content_md,
  cover_image_url = excluded.cover_image_url,
  category = excluded.category,
  status = 'published',
  published_at = excluded.published_at;

insert into public.articles (slug, title, excerpt, content_md, cover_image_url, category, status, published_at)
values ('pembukaan-cafe-roastery-berbasis-waqaf-di-waqaf-tower-depok', 'Pembukaan Cafe & Roastery berbasis Waqaf di Waqaf Tower Depok', 'Nazhir Wakaf Yayasan BIMAN mengoptimasi pemanfaatan wakaf produktif melalui penyertaan modal UMKM. UMKM yang mendapat support dari Nazhir Wakaf sebagai bentuk optimasi wakaf […]', 'Nazhir Wakaf Yayasan BIMAN mengoptimasi pemanfaatan wakaf produktif melalui penyertaan modal UMKM. UMKM yang mendapat support dari Nazhir Wakaf sebagai bentuk optimasi wakaf tunai adalah PT Abdi Nusantara Grup (Abdi Nusantara Group Ltd). Bentuk bisnis yang dijalankan dalam Kerjasama ini adalah pembentukan coffee shop dan coffee roastery di Waqaf Tower.

Pada proses pembiayaan coffee shop dan coffee roastery , akad antara Nazhir Wakaf BIMAN Foundation dengan Ohana Dental Care adalah Akad Musyarakah. Terdapat perjanjian lnvestasi Nazhir Wakaf Yayasan BIMAN sebagai pemilik modal sebesar 33,3% dengan pembagian keuntungan melalui deviden yang manfaatnya akan disalurkan kepada Mauquf’alaih. Waqaf Tower telah menerima seperangkat peralatan café Kerjasama PT Abdi Nusantara Grup dan melakukan renovasi Lt. 1 Gedung Waqaf Tower menjadi Café operasional, dan membuka lapangan pekerjaan baru untuk 5 pegawai.

Senin, 20 Juni 2022 – Café Abdi ft. Waqaf Tower resmi beroperasi melalui “Soft Opening”. Café dibuka Bersama dengan jam operasional Waqaf Tower, Hari senin – sabtu pukul 08:00 – 20:00. Café sedang meninjau pembukaan operasional di jam ramai akhir pekan dan hari ahad.', '/images/kabar/pembukaan-cafe-roastery-berbasis-waqaf-di-waqaf-tower-depok.jpg', 'Berita', 'published', '2022-07-29T10:09:30Z')
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content_md = excluded.content_md,
  cover_image_url = excluded.cover_image_url,
  category = excluded.category,
  status = 'published',
  published_at = excluded.published_at;

insert into public.articles (slug, title, excerpt, content_md, cover_image_url, category, status, published_at)
values ('investasi-wakaf-pada-klinik-gigi-ohana', 'Investasi Wakaf pada Klinik Gigi Ohana', 'Nazhir Wakaf Yayasan BIMAN mengoptimasi pemanfaatan wakaf produktif melalui pembiayaan UMKM. UMKM yang mendapat support dari Nazhir Wakaf sebagai bentuk optimasi wakaf tunai […]', 'Nazhir Wakaf Yayasan BIMAN mengoptimasi pemanfaatan wakaf produktif melalui pembiayaan UMKM. UMKM yang mendapat support dari Nazhir Wakaf sebagai bentuk optimasi wakaf tunai adalah Ohana Dental Care. Ohana Dental Care adalah klinik gigi professional bertemakan keluarga dan estetik. Klinik ini memiliki spesialisasi pada perawatan estetik gigi.

Pada proses pembiayaan Ohana Dental Care, akad antara Nazhir Wakaf BIMAN Foundation dengan Ohana Dental Care adalah Akad Musyarakah. Terdapat perjanjian Investasi Nazhir Wakaf BIMAN Foundation sebagai pemilik modal sebesar 23,8% dengan pembagian keuntungan melalui deviden yang manfaatnya akan disalurkan kepada Mauquf’alaih.', '/images/kabar/investasi-wakaf-pada-klinik-gigi-ohana.png', 'Berita', 'published', '2022-07-29T09:44:50Z')
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content_md = excluded.content_md,
  cover_image_url = excluded.cover_image_url,
  category = excluded.category,
  status = 'published',
  published_at = excluded.published_at;

insert into public.articles (slug, title, excerpt, content_md, cover_image_url, category, status, published_at)
values ('pembiayaan-modal-usaha-mitra-noble-care-pt-bumi-natura-mulia', 'Pembiayaan Modal Usaha Mitra, Noble Care PT Bumi Natura Mulia', 'Nazhir Wakaf Yayasan BIMAN mengoptimasi pemanfaatan wakaf produktif melalui pembiayaan UMKM. UMKM di bidang produksi medis yang mendapat support dari Nazhir Wakaf sebagai […]', 'Produk Noble Care

Nazhir Wakaf Yayasan BIMAN mengoptimasi pemanfaatan wakaf produktif melalui pembiayaan UMKM. UMKM di bidang produksi medis yang mendapat support dari Nazhir Wakaf sebagai bentuk optimasi wakaf tunai adalah Noble Care. Noble Care adalah usaha merek dagang PT Bumi Natura Mulia yang bergerak dalam usaha produksi alat rumah tangga seperti Sabun Cuci hingga Hand Sanitizer.

Pada proses pembiayaan Noble Care, akad antara Nazhir Wakaf BIMAN Foundation dengan Noble Care adalah Akad Qardhul Hasan. Mekanisme pengembalian dana kepada Nazhir Wakaf adalah dengan angsuran. Noble Care telah melakukan proses produksi dan edar kepada beberapa konsumen di sekitar Jabodetabek. Saat ini, Noble Care sedang melalui proses untuk mendapatkan izin resmi dari pemerintah.', '/images/kabar/pembiayaan-modal-usaha-mitra-noble-care-pt-bumi-natura-mulia.jpg', 'Berita', 'published', '2022-07-29T07:55:05Z')
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content_md = excluded.content_md,
  cover_image_url = excluded.cover_image_url,
  category = excluded.category,
  status = 'published',
  published_at = excluded.published_at;

insert into public.articles (slug, title, excerpt, content_md, cover_image_url, category, status, published_at)
values ('penyaluran-science-kit-pada-agenda-science-for-kids-di-pesantren-fath-darut-tafsir-2021', 'Penyaluran Science Kit pada agenda Science for Kids di Pesantren Fath Darut Tafsir 2021', 'Nazhir Wakaf Yayasan BIMAN mengoptimasi pemanfaatan dana wakaf dalam bidang edukasi sains. Nazhir Wakaf Yayasan BIMAN bekerja sama dengan Rumah Sains Indonesia, sebuah […]', 'Nazhir Wakaf Yayasan BIMAN mengoptimasi pemanfaatan dana wakaf dalam bidang edukasi sains. Nazhir Wakaf Yayasan BIMAN bekerja sama dengan Rumah Sains Indonesia, sebuah Yayasan edukasi sains untuk pelajar dan anak – anak. Selama Ramadhan 1442 H, Nazhir Wakaf dan Rumah Sains Indonesia mengadakan 2 agenda, salah satunya adalah Penyaluran Science Kit pada agenda Science for Kids edisi Hari Santri Nasional bersama Pesantren Fath Darut Tafsir.

Dalam memperingati hari santri nasional, Nazhir Wakaf Bersama Rumah Sains Indonesia membuat kegiatan “Science For Kids Goes To Pesantren Fath Darut Tafsir”. Kegiatan ini dimulai dengan seminar Sains dan Al-Qur’an yang disampaikan oleh bapak Dr. rer. nat. Agustino Zulys selaku founder dari Rumah Sains Indonesia, dan dilanjutkan dengan Fun Science Experiment kepada para peserta yang merupakan santri di Pesantren Fath Darut Tafsir asuhan Ust. Amir Faisol Fath sekaligus ditutup dengan simpulan dan pendalaman ayat – ayat kauniyah Al Qur’an dan peningkatan semangat santri untuk turut serta berkontribusi dalam perkembangan dunia sains.

Kegiatan Science for Kids edisi Pesantren Fath Darut Tafsirini dilaksanakan pada tanggal 22 Oktober 2021, bertepatan dengan Hari Santri. Fasilitator melakukan 3 demonstrasi sains sederhana kemudian disaksikan oleh seluruh santri dan pengunjung yang hadir. Kegiatan ini menyasar 100 lebih Santri dengan 3 Tema Eksperimen.', '/images/kabar/penyaluran-science-kit-pada-agenda-science-for-kids-di-pesantren-fath-darut-tafs.jpg', 'Berita', 'published', '2022-07-29T06:52:25Z')
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content_md = excluded.content_md,
  cover_image_url = excluded.cover_image_url,
  category = excluded.category,
  status = 'published',
  published_at = excluded.published_at;

insert into public.articles (slug, title, excerpt, content_md, cover_image_url, category, status, published_at)
values ('penyaluran-science-kit-pada-agenda-fun-science-ramadhan-1442-h-rumah-sains-indonesia-2021', 'Penyaluran Science Kit pada agenda Fun Science Ramadhan 1442 H Rumah Sains Indonesia 2021', 'Nazhir Wakaf Yayasan BIMAN mengoptimasi pemanfaatan dana wakaf dalam bidang edukasi sains. Nazhir Wakaf Yayasan BIMAN bekerja sama dengan Rumah Sains Indonesia, sebuah […]', 'Nazhir Wakaf Yayasan BIMAN mengoptimasi pemanfaatan dana wakaf dalam bidang edukasi sains. Nazhir Wakaf Yayasan BIMAN bekerja sama dengan Rumah Sains Indonesia, sebuah Yayasan edukasi sains untuk pelajar dan anak – anak. Selama Ramadhan 1442 H, Nazhir Wakaf dan Rumah Sains Indonesia mengadakan 2 agenda, salah satunya adalah Penyaluran Science Kit pada agenda Fun Science Ramadhan 1442 H.

Dalam rangka memeriahkan bulan Ramadhan di tengah pandemi covid-19, Nazhir Wakaf Yayasan biman bekerjasama dengan Rumah Sains Indonesia membuat pogram Science for Kids edisi Ramadhan yang dilangsungkan secara daring kepada beberapa sekolah yang tesebar di seluruh Indonesia. Pelaksanaan Science for Kids Ramadhan dilakukan dengan mengirimkan Science Kit kepada setiap sekolah yang merupakan mitra kegiatan, untuk selanjutnya disalurkan kepada siswa – siswi yang tersebar di seluruh Indonesia, mulai dari Riau (Area paling barat) hingga Manokwari (Area paling timur). Agenda ini telah menyasar 10 Sekolah dengan 10 tema eksperimen dan menyasar sekitar 370 lebih peserta kegiatan.

Kegiatan Science for Kids edisi Ramadhan ini dilaksanakan pada tanggal 23 April hingga 8 Mei 2021 secara daring. Fasilitator menyediakan perangkat live broadcast melalui studio untuk kemudian melakukan demonstrasi kepada peserta melalui Zoom.', '/images/kabar/penyaluran-science-kit-pada-agenda-fun-science-ramadhan-1442-h-rumah-sains-indon.png', 'Berita', 'published', '2022-07-29T06:42:42Z')
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content_md = excluded.content_md,
  cover_image_url = excluded.cover_image_url,
  category = excluded.category,
  status = 'published',
  published_at = excluded.published_at;

insert into public.articles (slug, title, excerpt, content_md, cover_image_url, category, status, published_at)
values ('penyediaan-oxygen-concentrator-generator-dan-oxygen-tube-filler-untuk-masyarakat-umum', 'Penyediaan Oxygen Concentrator Generator dan Oxygen Tube Filler untuk Masyarakat Umum', 'Selasa, 30 November 2021 – Nazhir Wakaf Biman Foundation melakukan pembelian Oxygen Concentrator Generator dan Oxygen Tube Filler melalui PT. Spektrum Kreasi Pratama. […]', 'Selasa, 30 November 2021 – Nazhir Wakaf Biman Foundation melakukan pembelian Oxygen Concentrator Generator dan Oxygen Tube Filler melalui PT. Spektrum Kreasi Pratama. Program ini bekerjasama dengan Flip.id dan tersedia untuk pemakaian masyarakat umum melalui gedung Waqaf Tower.

Bencana global Pandemi Covid-19 belum usai dan terus menyelimuti dunia hingga kini. Pandemi ini merupakan awal dari krisis sosial dan ekonomi global, sehingga setiap sendi kehidupan terdampak dari Pandemi Covid-19. Sektor kesehatan yang merupakan garda awal penanggulangan Pandemi ini membutuhkan sokongan dan bantuan dalam bentuk moril dan materil, maka Nazhir Wakaf Yayasan BIMAN melalukan inisiasi program wakaf oksigen dan sedekah oksigen untuk membantu masyarakat dan rumah sakit agar memperoleh tabung oksigen medis untuk pasien Covid-19.

Setelah melakukan agenda pengadaan tabung oksigen dan disalurkan melalui Pemerintah Kota Depok, Nazhir Wakaf Biman Foundation melakukan agenda pengadaan mesin generator oksigen beserta filler untuk masyarakat yang memiliki tabung mandiri agar dapat mengisi ulang tabung tersebut dengan oksigen bersih dan gratis. Program ini juga tidak hanya menyasar masyarakat umum, namun juga penyedia jasa kesehatan mandiri maupun swasta yang memiliki keterbatasan alat utamanya penyediaan oksigen berkala untuk pasien covid-19.', '/images/kabar/penyediaan-oxygen-concentrator-generator-dan-oxygen-tube-filler-untuk-masyarakat.jpg', 'Berita', 'published', '2022-07-29T06:27:40Z')
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content_md = excluded.content_md,
  cover_image_url = excluded.cover_image_url,
  category = excluded.category,
  status = 'published',
  published_at = excluded.published_at;

insert into public.articles (slug, title, excerpt, content_md, cover_image_url, category, status, published_at)
values ('penyaluran-tabung-oksigen-kerjasama-flip-id-untuk-penanggulangan-covid-19-di-kota-depok', 'Penyaluran Tabung Oksigen kerjasama Flip.id untuk Penanggulangan Covid-19 di Kota Depok', 'Senin, 26 Juli 2021 – Penyaluran 10 Tabung Oksigen Besar (6 m3) kepada Dinas Kesehatan Kota Depok melalui Wakil Walikota Depok Bapak Ir. […]', 'Senin, 26 Juli 2021 – Penyaluran 10 Tabung Oksigen Besar (6 m3) kepada Dinas Kesehatan Kota Depok melalui Wakil Walikota Depok Bapak Ir. H. Imam Budi Hartanto dan Kepala Dinas Kesehatan Kota Depok drg. Novarita, untuk selanjutnya akan disalurkan kepada Rumah Sakit yang membutuhkan di sekitar Kota Depok.

Bencana global Pandemi Covid-19 belum usai dan terus menyelimuti dunia hingga kini. Pandemi ini merupakan awal dari krisis sosial dan ekonomi global, sehingga setiap sendi kehidupan terdampak dari Pandemi Covid-19. Sektor kesehatan yang merupakan garda awal penanggulangan Pandemi ini membutuhkan sokongan dan bantuan dalam bentuk moril dan materil, maka Nazhir Wakaf Yayasan BIMAN melalukan inisiasi program wakaf oksigen dan sedekah oksigen untuk membantu masyarakat dan rumah sakit agar memperoleh tabung oksigen medis untuk pasien Covid-19.

Pada program ini Nazhir Wakaf Biman Foundation di support penuh oleh PT FLIP dan bekerja sama dengan Pemerintah Kota Depok melalui Dinas Kesehatan Kota Depok dan RSUD Kota Depok untuk melaksanakan program ini. Program ini menerima dan menyalurkan Tabung Oksigen beserta regulator untuk pemakaian dengan jumlah 22 tabung oksigen dan regulator dengan rincian 12 buah tabung oksigen ukuran 6m3 dan 10 tabung oksigen ukuran 1m3.', '/images/kabar/penyaluran-tabung-oksigen-kerjasama-flip-id-untuk-penanggulangan-covid-19-di-kot.jpeg', 'Berita', 'published', '2022-07-29T06:08:17Z')
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content_md = excluded.content_md,
  cover_image_url = excluded.cover_image_url,
  category = excluded.category,
  status = 'published',
  published_at = excluded.published_at;
