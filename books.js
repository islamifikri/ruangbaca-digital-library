/**
 * books.js
 * Public catalog rendering, search, filter, and book details.
 */
(function (global) {
  'use strict';

  const RB = global.RuangBaca = global.RuangBaca || {};

  const state = {
    query: '',
    category: 'all',
    sort: 'newest'
  };

  /* ---------- utilities ---------- */

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function categoryName(id) {
    const cats = RB.Storage.getCategories();
    const c = cats.find(x => x.id === id);
    return c ? c.name : id;
  }

  /* ---------- rendering ---------- */

  function renderCategories() {
    const select = document.getElementById('filter-category');
    const chips = document.getElementById('category-chips');
    const cats = RB.Storage.getCategories();
    if (!select && !chips) return;

    if (select) {
      select.innerHTML = '<option value="all">All Categories</option>' +
        cats.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
      select.value = state.category;
    }

    if (chips) {
      const all = `<button class="chip ${state.category === 'all' ? 'is-active' : ''}" data-cat="all">All</button>`;
      const rest = cats.map(c =>
        `<button class="chip ${state.category === c.id ? 'is-active' : ''}" data-cat="${c.id}">${escapeHtml(c.name)}</button>`
      ).join('');
      chips.innerHTML = all + rest;
      chips.querySelectorAll('.chip').forEach(btn => {
        btn.addEventListener('click', () => {
          state.category = btn.dataset.cat;
          if (select) select.value = state.category;
          renderCategories();
          renderCatalog();
        });
      });
    }
  }

  function filterBooks() {
    let books = RB.Storage.getBooks();
    const q = state.query.trim().toLowerCase();

    if (state.category !== 'all') {
      books = books.filter(b => b.category === state.category);
    }

    if (q) {
      books = books.filter(b =>
        (b.title && b.title.toLowerCase().includes(q)) ||
        (b.author && b.author.toLowerCase().includes(q)) ||
        (b.categoryName && b.categoryName.toLowerCase().includes(q)) ||
        (b.category && categoryName(b.category).toLowerCase().includes(q))
      );
    }

    if (state.sort === 'newest') {
      books = books.slice().sort((a, b) => (b.year || 0) - (a.year || 0));
    } else if (state.sort === 'oldest') {
      books = books.slice().sort((a, b) => (a.year || 0) - (b.year || 0));
    } else if (state.sort === 'title') {
      books = books.slice().sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }

    return books;
  }

  function bookCard(b) {
    const cover = b.cover || 'assets/images/cover-default.svg';
    const cat = b.categoryName || categoryName(b.category);
    return `
      <article class="book-card" data-id="${escapeHtml(b.id)}" tabindex="0" role="button" aria-label="View details for ${escapeHtml(b.title)}">
        <div class="book-cover">
          <img src="${escapeHtml(cover)}" alt="Cover of ${escapeHtml(b.title)}" loading="lazy" width="400" height="600"/>
        </div>
        <div class="book-meta">
          <span class="book-cat">${escapeHtml(cat)}</span>
          <h3 class="book-title">${escapeHtml(b.title)}</h3>
          <p class="book-author">${escapeHtml(b.author)}</p>
          <p class="book-year">${escapeHtml(String(b.year || '—'))}</p>
          <button class="btn btn-outline btn-sm" data-action="details" data-id="${escapeHtml(b.id)}">View Details</button>
        </div>
      </article>`;
  }

  function renderCatalog() {
    const grid = document.getElementById('book-grid');
    const empty = document.getElementById('book-empty');
    const count = document.getElementById('book-count');
    if (!grid) return;

    const books = filterBooks();
    if (count) count.textContent = `${books.length} book${books.length === 1 ? '' : 's'} found`;

    if (books.length === 0) {
      grid.innerHTML = '';
      if (empty) empty.classList.remove('is-hidden');
      return;
    }
    if (empty) empty.classList.add('is-hidden');
    grid.innerHTML = books.map(bookCard).join('');

    grid.querySelectorAll('[data-action="details"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openBookDetails(btn.dataset.id);
      });
    });
    grid.querySelectorAll('.book-card').forEach(card => {
      card.addEventListener('click', () => openBookDetails(card.dataset.id));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openBookDetails(card.dataset.id);
        }
      });
    });
  }

  /* ---------- book details modal ---------- */

  function openBookDetails(id) {
    const book = RB.Storage.getBook(id);
    if (!book) return;
    const modal = document.getElementById('book-modal');
    if (!modal) return;

    const cat = book.categoryName || categoryName(book.category);
    const cover = book.cover || 'assets/images/cover-default.svg';

    modal.querySelector('[data-field="cover"]').src = cover;
    modal.querySelector('[data-field="cover"]').alt = `Cover of ${book.title}`;
    modal.querySelector('[data-field="title"]').textContent = book.title;
    modal.querySelector('[data-field="author"]').textContent = book.author;
    modal.querySelector('[data-field="category"]').textContent = cat;
    modal.querySelector('[data-field="year"]').textContent = book.year || '—';
    modal.querySelector('[data-field="description"]').textContent = book.description || 'No description available.';

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const closeBtn = modal.querySelector('[data-action="close-modal"]');
    if (closeBtn) closeBtn.focus();
  }

  function closeBookDetails() {
    const modal = document.getElementById('book-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  /* ---------- wire-up ---------- */

  function init() {
    const search = document.getElementById('search-input');
    const filter = document.getElementById('filter-category');
    const sort = document.getElementById('filter-sort');
    const modal = document.getElementById('book-modal');

    if (search) {
      search.addEventListener('input', () => {
        state.query = search.value;
        renderCatalog();
      });
    }
    if (filter) {
      filter.addEventListener('change', () => {
        state.category = filter.value;
        renderCategories();
        renderCatalog();
      });
    }
    if (sort) {
      sort.addEventListener('change', () => {
        state.sort = sort.value;
        renderCatalog();
      });
    }
    if (modal) {
      modal.querySelectorAll('[data-action="close-modal"]').forEach(el =>
        el.addEventListener('click', closeBookDetails)
      );
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeBookDetails();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeBookDetails();
      });
    }

    renderCategories();
    renderCatalog();
  }

  RB.Books = {
    init,
    renderCatalog,
    renderCategories,
    openBookDetails,
    closeBookDetails,
    escapeHtml,
    categoryName
  };
})(window);
