/**
 * storage.js
 * LocalStorage abstraction layer for RuangBaca.
 *
 * WARNING: localStorage is a demonstration-only persistence mechanism.
 * It is NOT production-secure. Data is stored in the browser and is
 * visible to anyone with access to the device. Do not store sensitive
 * information. Use a real backend with proper authentication for
 * production deployments.
 */
(function (global) {
  'use strict';

  const RB = global.RuangBaca = global.RuangBaca || {};

  const KEYS = {
    BOOKS: 'rb_books',
    CATEGORIES: 'rb_categories',
    MICROBLOG: 'rb_microblog',
    AUTH: 'rb_admin_auth'
  };

  /* ---------- low-level helpers ---------- */

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.warn('[RuangBaca] Failed to parse', key, err);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error('[RuangBaca] Failed to write', key, err);
      return false;
    }
  }

  function remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (err) {
      console.error('[RuangBaca] Failed to remove', key, err);
      return false;
    }
  }

  /* ---------- default seed data ---------- */

  const DEFAULT_CATEGORIES = [
    { id: 'cat-fiction', name: 'Fiction / Novel', icon: 'book' },
    { id: 'cat-education', name: 'Education', icon: 'graduation' },
    { id: 'cat-technology', name: 'Technology', icon: 'code' },
    { id: 'cat-history', name: 'History', icon: 'scroll' },
    { id: 'cat-science', name: 'Science', icon: 'flask' },
    { id: 'cat-self-dev', name: 'Self Development', icon: 'spark' }
  ];

  const DEFAULT_BOOKS = [
    {
      id: 'bk-001',
      title: 'Bumi Manusia',
      author: 'Andrea Hirata',
      category: 'cat-fiction',
      categoryName: 'Fiction / Novel',
      year: 2005,
      cover: 'assets/images/cover-bumi-manusia.svg',
      description: 'A coming-of-age story set on the island of Belitung, following a young man whose love for learning carries him through poverty and injustice. The narrative celebrates the resilience of the human spirit and the transformative power of education.'
    },
    {
      id: 'bk-002',
      title: 'Filosofi Teras',
      author: 'Henry Manampiring',
      category: 'cat-self-dev',
      categoryName: 'Self Development',
      year: 2018,
      cover: 'assets/images/cover-filosofi-teras.svg',
      description: 'An accessible introduction to Stoic philosophy written for a modern audience. The book presents practical exercises for distinguishing what is within our control, managing destructive emotions, and building steady equanimity in daily life.'
    },
    {
      id: 'bk-003',
      title: 'Sapiens',
      author: 'Yuval Noah Harari',
      category: 'cat-history',
      categoryName: 'History',
      year: 2017,
      cover: 'assets/images/cover-sapiens.svg',
      description: 'A sweeping account of human history from the emergence of Homo sapiens to the present day. The book examines how shared myths, agriculture, money, empire, and science shaped our species and the planet we inhabit.'
    },
    {
      id: 'bk-004',
      title: 'Atomic Habits',
      author: 'James Clear',
      category: 'cat-self-dev',
      categoryName: 'Self Development',
      year: 2018,
      cover: 'assets/images/cover-atomic-habits.svg',
      description: 'A practical framework for building good habits and breaking bad ones through small, incremental changes. The book explains how habits compound over time and offers concrete strategies for designing an environment that supports lasting behaviour change.'
    },
    {
      id: 'bk-005',
      title: 'Clean Code',
      author: 'Robert C. Martin',
      category: 'cat-technology',
      categoryName: 'Technology',
      year: 2008,
      cover: 'assets/images/cover-clean-code.svg',
      description: 'A handbook of software craftsmanship principles covering naming, functions, comments, formatting, and error handling. The book argues that code is read far more often than it is written and provides heuristics for keeping codebases maintainable over time.'
    },
    {
      id: 'bk-006',
      title: 'Educated',
      author: 'Tara Westover',
      category: 'cat-education',
      categoryName: 'Education',
      year: 2018,
      cover: 'assets/images/cover-educated.svg',
      description: 'A memoir of a woman raised in a survivalist family who never set foot in a classroom until seventeen, then went on to earn a doctorate from Cambridge. The book reflects on education as a path to self-invention and the cost of leaving a world behind.'
    },
    {
      id: 'bk-007',
      title: 'A Brief History of Time',
      author: 'Stephen Hawking',
      category: 'cat-science',
      categoryName: 'Science',
      year: 1988,
      cover: 'assets/images/cover-brief-history.svg',
      description: 'An introduction to cosmology for general readers, covering the Big Bang, black holes, light cones, and the search for a unified theory of physics. The book explains how our picture of the universe has changed and what questions remain open.'
    },
    {
      id: 'bk-008',
      title: 'Laskar Pelangi',
      author: 'Andrea Hirata',
      category: 'cat-fiction',
      categoryName: 'Fiction / Novel',
      year: 2005,
      cover: 'assets/images/cover-laskar-pelangi.svg',
      description: 'A novel inspired by the author childhood on Belitung, following a group of children at a poor village school who dream beyond their circumstances. The story celebrates friendship, hope, and the quiet heroism of dedicated teachers.'
    },
    {
      id: 'bk-009',
      title: 'Deep Learning',
      author: 'Ian Goodfellow',
      category: 'cat-technology',
      categoryName: 'Technology',
      year: 2016,
      cover: 'assets/images/cover-deep-learning.svg',
      description: 'A comprehensive textbook on deep neural networks, covering linear algebra, probability, optimisation, and modern architectures. The book is widely used in graduate courses and by practitioners entering the field of machine learning.'
    },
    {
      id: 'bk-010',
      title: 'Pengantar Ilmu Sejarah',
      author: 'Kuntowijoyo',
      category: 'cat-history',
      categoryName: 'History',
      year: 1995,
      cover: 'assets/images/cover-pengantar-sejarah.svg',
      description: 'An introduction to the discipline of history as understood in the Indonesian academic tradition. The book discusses the philosophy of history, methodology, and the responsibility of the historian in interpreting the past for the present.'
    }
  ];

  const DEFAULT_MICROBLOG = [
    {
      id: 'mb-001',
      title: 'Selamat Datang di RuangBaca',
      excerpt: 'RuangBaca kini hadir sebagai katalog buku digital yang dapat dijelajahi oleh siapa saja, kapan saja.',
      body: 'Hari ini kami membuka RuangBaca untuk pembaca di seluruh Indonesia. Tujuan kami sederhana: memudahkan setiap orang menemukan buku yang tepat untuk perjalanan belajarnya. Jelajahi katalog, gunakan filter kategori, dan temukan judul yang menginspirasi Anda.',
      category: 'announcement',
      date: '2025-11-02',
      author: 'Tim RuangBaca'
    },
    {
      id: 'mb-002',
      title: 'Koleksi Baru: Klasik dan Kontemporer',
      excerpt: 'Kami menambahkan sepuluh judul lintas kategori, mulai dari fiksi hingga sains, ke dalam katalog inti.',
      body: 'Bulan ini kami menambahkan judul-judul yang membentang dari sastra modern hingga pengantar ilmu. Setiap buku dipilih untuk mewakili kekayaan sudut pandang yang berbeda. Coba gunakan filter kategori untuk menemukan apa yang paling sesuai dengan minat Anda minggu ini.',
      category: 'new-collection',
      date: '2025-11-15'
    },
    {
      id: 'mb-003',
      title: 'Rekomendasi: Tiga Buku untuk Pemula dalam Self Development',
      excerpt: 'Memulai perjalanan pengembangan diri tidak harus dengan buku tebal. Berikut tiga titik masuk yang ringan.',
      body: 'Untuk pembaca yang baru memulai, kami merekomendasikan buku-buku yang ringkas tetapi padat. Mulailah dengan satu bab per hari, catat satu ide yang berarti, dan ulangi keesokan harinya. Konsistensi kecil akan menumpuk menjadi perubahan nyata.',
      category: 'recommendation',
      date: '2025-11-22'
    },
    {
      id: 'mb-004',
      title: 'Membaca Aktif: Cara Mencatat yang Benar-benar Berhasil',
      excerpt: 'Mencatat saat membaca bukan sekadar menyalin. Berikut pendekatan sederhana agar catatan tetap hidup.',
      body: 'Membaca aktif berarti berdialog dengan penulis. Setelah selesai satu bab, tulis tiga kalimat dengan kata-kata Anda sendiri: apa inti bab itu, apa yang Anda pelajari, dan satu pertanyaan yang tersisa. Catatan seperti ini lebih mudah diingat daripada sorotan warna-warni.',
      category: 'article',
      date: '2025-11-28'
    }
  ];

  /* ---------- seeding ---------- */

  function seedIfEmpty() {
    if (read(KEYS.BOOKS, null) === null) write(KEYS.BOOKS, DEFAULT_BOOKS);
    if (read(KEYS.CATEGORIES, null) === null) write(KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    if (read(KEYS.MICROBLOG, null) === null) write(KEYS.MICROBLOG, DEFAULT_MICROBLOG);
  }

  function resetAll() {
    write(KEYS.BOOKS, DEFAULT_BOOKS);
    write(KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    write(KEYS.MICROBLOG, DEFAULT_MICROBLOG);
  }

  /* ---------- public API ---------- */

  RB.Storage = {
    KEYS,
    read,
    write,
    remove,
    seedIfEmpty,
    resetAll,

    /* Books */
    getBooks: () => read(KEYS.BOOKS, []),
    saveBooks: (list) => write(KEYS.BOOKS, list),
    getBook: (id) => read(KEYS.BOOKS, []).find(b => b.id === id) || null,
    upsertBook: function (book) {
      const list = read(KEYS.BOOKS, []);
      const idx = list.findIndex(b => b.id === book.id);
      if (idx >= 0) list[idx] = book; else list.unshift(book);
      write(KEYS.BOOKS, list);
      return book;
    },
    deleteBook: function (id) {
      const list = read(KEYS.BOOKS, []).filter(b => b.id !== id);
      write(KEYS.BOOKS, list);
      return true;
    },

    /* Categories */
    getCategories: () => read(KEYS.CATEGORIES, []),
    saveCategories: (list) => write(KEYS.CATEGORIES, list),

    /* Microblog */
    getPosts: () => read(KEYS.MICROBLOG, []),
    savePosts: (list) => write(KEYS.MICROBLOG, list),
    getPost: (id) => read(KEYS.MICROBLOG, []).find(p => p.id === id) || null,
    upsertPost: function (post) {
      const list = read(KEYS.MICROBLOG, []);
      const idx = list.findIndex(p => p.id === post.id);
      if (idx >= 0) list[idx] = post; else list.unshift(post);
      write(KEYS.MICROBLOG, list);
      return post;
    },
    deletePost: function (id) {
      const list = read(KEYS.MICROBLOG, []).filter(p => p.id !== id);
      write(KEYS.MICROBLOG, list);
      return true;
    },

    /* Auth (DEMO ONLY) */
    setAuth: (user) => write(KEYS.AUTH, { user, at: Date.now() }),
    getAuth: () => read(KEYS.AUTH, null),
    clearAuth: () => remove(KEYS.AUTH)
  };

  // Auto-seed on load
  RB.Storage.seedIfEmpty();
})(window);
