/**
 * admin.js
 * Admin dashboard: demo login, overview, book CRUD, microblog CRUD.
 *
 * IMPORTANT: The authentication in this file is for DEMONSTRATION ONLY.
 * Credentials are hard-coded in client-side JavaScript and visible to
 * anyone who views source. This is NOT production-secure. Use a real
 * backend with proper password hashing, sessions, and HTTPS for any
 * production deployment.
 */
(function (global) {
  'use strict';

  const RB = global.RuangBaca = global.RuangBaca || {};

  /* ---------- DEMO credentials (DO NOT USE IN PRODUCTION) ---------- */
  const DEMO_USER = 'admin';
  const DEMO_PASS = 'ruangbaca123';

  /* ---------- helpers ---------- */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  function showSection(id) {
    $all('.view').forEach(v => v.classList.remove('is-active'));
    const target = document.getElementById('view-' + id);
    if (target) target.classList.add('is-active');
    $all('.nav-link').forEach(a => a.classList.remove('is-active'));
    const link = document.querySelector(`.nav-link[data-view="${id}"]`);
    if (link) link.classList.add('is-active');
    if (id === 'dashboard') renderDashboard();
    if (id === 'books') renderBooksTable();
    if (id === 'microblog') renderPostsTable();
    if (id === 'categories') renderCategoriesTable();
  }

  /* ---------- auth (DEMO) ---------- */
  function checkAuth() {
    const auth = RB.Storage.getAuth();
    if (!auth) {
      document.getElementById('login-view').classList.add('is-active');
      document.getElementById('app-view').classList.remove('is-active');
      return false;
    }
    // Session expires after 8 hours.
    const EIGHT_HOURS = 8 * 60 * 60 * 1000;
    if (Date.now() - (auth.at || 0) > EIGHT_HOURS) {
      RB.Storage.clearAuth();
      showLogin('Your session has expired. Please sign in again.');
      return false;
    }
    document.getElementById('login-view').classList.remove('is-active');
    document.getElementById('app-view').classList.add('is-active');
    const userEl = document.getElementById('current-user');
    if (userEl && auth.user) userEl.textContent = auth.user;
    return true;
  }

  function showLogin(msg) {
    document.getElementById('login-view').classList.add('is-active');
    document.getElementById('app-view').classList.remove('is-active');
    const err = document.getElementById('login-error');
    if (err) {
      err.textContent = msg || '';
      err.classList.toggle('is-hidden', !msg);
    }
    const form = document.getElementById('login-form');
    if (form) form.reset();
    const userField = document.getElementById('username');
    if (userField) userField.focus();
  }

  function handleLogin(e) {
    e.preventDefault();
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value;
    const err = document.getElementById('login-error');
    if (u === DEMO_USER && p === DEMO_PASS) {
      RB.Storage.setAuth(u);
      if (err) { err.textContent = ''; err.classList.add('is-hidden'); }
      checkAuth();
      showSection('dashboard');
    } else {
      if (err) {
        err.textContent = 'Invalid username or password. Use admin / ruangbaca123 for the demo.';
        err.classList.remove('is-hidden');
      }
    }
  }

  function handleLogout() {
    RB.Storage.clearAuth();
    showLogin('You have been signed out.');
  }

  /* ---------- dashboard overview ---------- */
  function renderDashboard() {
    const books = RB.Storage.getBooks();
    const cats = RB.Storage.getCategories();
    const posts = RB.Storage.getPosts();
    const recent = books.slice(0, 5);

    const setStat = (id, n) => { const el = document.getElementById(id); if (el) el.textContent = n; };
    setStat('stat-books', books.length);
    setStat('stat-categories', cats.length);
    setStat('stat-posts', posts.length);

    const recentWrap = document.getElementById('recent-books');
    if (!recentWrap) return;
    if (recent.length === 0) {
      recentWrap.innerHTML = '<p class="empty-row">No books yet. Add one from Book Management.</p>';
      return;
    }
    recentWrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Year</th></tr></thead>
        <tbody>
          ${recent.map(b => `
            <tr>
              <td>${escapeHtml(b.title)}</td>
              <td>${escapeHtml(b.author)}</td>
              <td>${escapeHtml(b.categoryName || b.category)}</td>
              <td>${escapeHtml(String(b.year || '—'))}</td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  }

  /* ---------- category label helper ---------- */
  function categoryName(id) {
    const c = RB.Storage.getCategories().find(x => x.id === id);
    return c ? c.name : id;
  }

  /* ---------- book management ---------- */
  function bookFormFields(book) {
    const cats = RB.Storage.getCategories();
    const opts = cats.map(c => `<option value="${c.id}" ${book && book.category === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
    return `
      <input type="hidden" id="bf-id" value="${book ? escapeHtml(book.id) : ''}">
      <div class="form-row">
        <label for="bf-title">Title <span class="req">*</span></label>
        <input type="text" id="bf-title" required maxlength="200" value="${book ? escapeHtml(book.title) : ''}">
      </div>
      <div class="form-grid">
        <div class="form-row">
          <label for="bf-author">Author <span class="req">*</span></label>
          <input type="text" id="bf-author" required maxlength="120" value="${book ? escapeHtml(book.author) : ''}">
        </div>
        <div class="form-row">
          <label for="bf-year">Publication Year <span class="req">*</span></label>
          <input type="number" id="bf-year" required min="1000" max="2099" value="${book ? escapeHtml(String(book.year)) : ''}">
        </div>
      </div>
      <div class="form-grid">
        <div class="form-row">
          <label for="bf-category">Category <span class="req">*</span></label>
          <select id="bf-category" required>
            <option value="">Select category</option>
            ${opts}
          </select>
        </div>
        <div class="form-row">
          <label for="bf-cover">Cover Image URL</label>
          <input type="text" id="bf-cover" placeholder="assets/images/cover-x.svg or https://..." value="${book ? escapeHtml(book.cover || '') : ''}">
        </div>
      </div>
      <div class="form-row">
        <label for="bf-description">Description</label>
        <textarea id="bf-description" rows="4" maxlength="800">${book ? escapeHtml(book.description || '') : ''}</textarea>
      </div>`;
  }

  function openBookForm(book) {
    const modal = document.getElementById('book-form-modal');
    const titleEl = modal.querySelector('[data-field="form-title"]');
    const body = modal.querySelector('[data-field="form-body"]');
    titleEl.textContent = book ? 'Edit Book' : 'Add New Book';
    body.innerHTML = bookFormFields(book);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const first = body.querySelector('input, select, textarea');
    if (first) first.focus();
  }

  function closeBookForm() {
    const modal = document.getElementById('book-form-modal');
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  function saveBook(e) {
    e.preventDefault();
    const id = document.getElementById('bf-id').value;
    const title = document.getElementById('bf-title').value.trim();
    const author = document.getElementById('bf-author').value.trim();
    const year = parseInt(document.getElementById('bf-year').value, 10);
    const category = document.getElementById('bf-category').value;
    const cover = document.getElementById('bf-cover').value.trim();
    const description = document.getElementById('bf-description').value.trim();

    if (!title || !author || !year || !category) {
      alert('Please fill in all required fields.');
      return;
    }

    const existing = id ? RB.Storage.getBook(id) : null;
    const book = {
      id: id || uid('bk'),
      title,
      author,
      category,
      categoryName: categoryName(category),
      year,
      cover: cover || 'assets/images/cover-default.svg',
      description: description || ''
    };
    RB.Storage.upsertBook(book);
    closeBookForm();
    renderBooksTable();
    renderDashboard();
    toast(existing ? 'Book updated.' : 'Book added.');
  }

  function editBook(id) {
    const book = RB.Storage.getBook(id);
    if (book) openBookForm(book);
  }

  function deleteBook(id) {
    const book = RB.Storage.getBook(id);
    if (!book) return;
    if (!confirm(`Delete "${book.title}"?\n\nThis action cannot be undone.`)) return;
    RB.Storage.deleteBook(id);
    renderBooksTable();
    renderDashboard();
    toast('Book deleted.');
  }

  function renderBooksTable() {
    const books = RB.Storage.getBooks();
    const wrap = document.getElementById('books-table-wrap');
    if (!wrap) return;
    if (books.length === 0) {
      wrap.innerHTML = '<p class="empty-row">No books yet. Click "Add Book" to create one.</p>';
      return;
    }
    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Cover</th><th>Title</th><th>Author</th><th>Category</th><th>Year</th><th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${books.map(b => `
            <tr>
              <td><img src="${escapeHtml(b.cover || 'assets/images/cover-default.svg')}" alt="" class="thumb" width="32" height="48" loading="lazy"></td>
              <td>${escapeHtml(b.title)}</td>
              <td>${escapeHtml(b.author)}</td>
              <td>${escapeHtml(b.categoryName || categoryName(b.category))}</td>
              <td>${escapeHtml(String(b.year || '—'))}</td>
              <td class="col-actions">
                <button class="btn-icon" data-action="edit" data-id="${escapeHtml(b.id)}" title="Edit" aria-label="Edit ${escapeHtml(b.title)}">Edit</button>
                <button class="btn-icon btn-danger" data-action="delete" data-id="${escapeHtml(b.id)}" title="Delete" aria-label="Delete ${escapeHtml(b.title)}">Delete</button>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>`;
    $all('[data-action="edit"]', wrap).forEach(btn => btn.addEventListener('click', () => editBook(btn.dataset.id)));
    $all('[data-action="delete"]', wrap).forEach(btn => btn.addEventListener('click', () => deleteBook(btn.dataset.id)));
  }

  /* ---------- microblog management ---------- */
  const POST_CATS = [
    { id: 'announcement', name: 'Announcement' },
    { id: 'new-collection', name: 'New Collection' },
    { id: 'recommendation', name: 'Recommendation' },
    { id: 'article', name: 'Article' }
  ];

  function postFormFields(post) {
    const today = new Date().toISOString().slice(0, 10);
    return `
      <input type="hidden" id="pf-id" value="${post ? escapeHtml(post.id) : ''}">
      <div class="form-row">
        <label for="pf-title">Title <span class="req">*</span></label>
        <input type="text" id="pf-title" required maxlength="160" value="${post ? escapeHtml(post.title) : ''}">
      </div>
      <div class="form-grid">
        <div class="form-row">
          <label for="pf-category">Category <span class="req">*</span></label>
          <select id="pf-category" required>
            <option value="">Select category</option>
            ${POST_CATS.map(c => `<option value="${c.id}" ${post && post.category === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-row">
          <label for="pf-date">Date <span class="req">*</span></label>
          <input type="date" id="pf-date" required value="${post ? escapeHtml(post.date) : today}">
        </div>
      </div>
      <div class="form-row">
        <label for="pf-excerpt">Excerpt (short summary) <span class="req">*</span></label>
        <input type="text" id="pf-excerpt" required maxlength="200" value="${post ? escapeHtml(post.excerpt || '') : ''}">
      </div>
      <div class="form-row">
        <label for="pf-body">Body (full content)</label>
        <textarea id="pf-body" rows="6" maxlength="2000">${post ? escapeHtml(post.body || '') : ''}</textarea>
      </div>
      <div class="form-row">
        <label for="pf-author">Author</label>
        <input type="text" id="pf-author" maxlength="80" value="${post ? escapeHtml(post.author || '') : 'Tim RuangBaca'}">
      </div>`;
  }

  function openPostForm(post) {
    const modal = document.getElementById('post-form-modal');
    const titleEl = modal.querySelector('[data-field="form-title"]');
    const body = modal.querySelector('[data-field="form-body"]');
    titleEl.textContent = post ? 'Edit Post' : 'New Post';
    body.innerHTML = postFormFields(post);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const first = body.querySelector('input, select, textarea');
    if (first) first.focus();
  }

  function closePostForm() {
    const modal = document.getElementById('post-form-modal');
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  function savePost(e) {
    e.preventDefault();
    const id = document.getElementById('pf-id').value;
    const title = document.getElementById('pf-title').value.trim();
    const category = document.getElementById('pf-category').value;
    const date = document.getElementById('pf-date').value;
    const excerpt = document.getElementById('pf-excerpt').value.trim();
    const bodyText = document.getElementById('pf-body').value.trim();
    const author = document.getElementById('pf-author').value.trim() || 'Tim RuangBaca';

    if (!title || !category || !date || !excerpt) {
      alert('Please fill in all required fields.');
      return;
    }
    const existing = id ? RB.Storage.getPost(id) : null;
    const post = {
      id: id || uid('mb'),
      title, category, date, excerpt,
      body: bodyText,
      author
    };
    RB.Storage.upsertPost(post);
    closePostForm();
    renderPostsTable();
    renderDashboard();
    toast(existing ? 'Post updated.' : 'Post created.');
  }

  function editPost(id) {
    const post = RB.Storage.getPost(id);
    if (post) openPostForm(post);
  }

  function deletePost(id) {
    const post = RB.Storage.getPost(id);
    if (!post) return;
    if (!confirm(`Delete "${post.title}"?\n\nThis action cannot be undone.`)) return;
    RB.Storage.deletePost(id);
    renderPostsTable();
    renderDashboard();
    toast('Post deleted.');
  }

  function renderPostsTable() {
    const posts = RB.Storage.getPosts().slice().sort((a, b) =>
      new Date(b.date || 0) - new Date(a.date || 0)
    );
    const wrap = document.getElementById('posts-table-wrap');
    if (!wrap) return;
    if (posts.length === 0) {
      wrap.innerHTML = '<p class="empty-row">No posts yet. Click "New Post" to create one.</p>';
      return;
    }
    const label = (id) => (POST_CATS.find(c => c.id === id) || {}).name || id;
    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Title</th><th>Category</th><th>Date</th><th>Author</th><th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${posts.map(p => `
            <tr>
              <td>${escapeHtml(p.title)}</td>
              <td><span class="badge badge-${escapeHtml(p.category)}">${escapeHtml(label(p.category))}</span></td>
              <td>${escapeHtml(p.date)}</td>
              <td>${escapeHtml(p.author || '—')}</td>
              <td class="col-actions">
                <button class="btn-icon" data-action="edit" data-id="${escapeHtml(p.id)}">Edit</button>
                <button class="btn-icon btn-danger" data-action="delete" data-id="${escapeHtml(p.id)}">Delete</button>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>`;
    $all('[data-action="edit"]', wrap).forEach(btn => btn.addEventListener('click', () => editPost(btn.dataset.id)));
    $all('[data-action="delete"]', wrap).forEach(btn => btn.addEventListener('click', () => deletePost(btn.dataset.id)));
  }

  /* ---------- category management (read-only overview) ---------- */
  function renderCategoriesTable() {
    const cats = RB.Storage.getCategories();
    const books = RB.Storage.getBooks();
    const wrap = document.getElementById('categories-table-wrap');
    if (!wrap) return;
    wrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Name</th><th>Books</th></tr></thead>
        <tbody>
          ${cats.map(c => {
            const count = books.filter(b => b.category === c.id).length;
            return `<tr><td>${escapeHtml(c.name)}</td><td>${count}</td></tr>`;
          }).join('')}
        </tbody>
      </table>`;
  }

  /* ---------- toast ---------- */
  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) { alert(msg); return; }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2600);
  }

  /* ---------- reset demo data ---------- */
  function resetDemoData() {
    if (!confirm('Reset all books, posts, and categories to the original demo data?\n\nYour custom changes will be lost.')) return;
    RB.Storage.resetAll();
    renderDashboard();
    renderBooksTable();
    renderPostsTable();
    renderCategoriesTable();
    toast('Demo data has been reset.');
  }

  /* ---------- init ---------- */
  function init() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

    // Nav routing
    $all('.nav-link[data-view]').forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        showSection(a.dataset.view);
      });
    });

    // Book management buttons
    const addBookBtn = document.getElementById('add-book-btn');
    if (addBookBtn) addBookBtn.addEventListener('click', () => openBookForm(null));
    const bookFormSave = document.getElementById('book-form-save');
    if (bookFormSave) bookFormSave.addEventListener('click', saveBook);
    const bookFormCancel = document.getElementById('book-form-cancel');
    if (bookFormCancel) bookFormCancel.addEventListener('click', closeBookForm);
    const bookFormX = document.querySelector('#book-form-modal [data-action="close-modal"]');
    if (bookFormX) bookFormX.addEventListener('click', closeBookForm);
    const bookFormModal = document.getElementById('book-form-modal');
    if (bookFormModal) bookFormModal.addEventListener('click', (e) => { if (e.target === bookFormModal) closeBookForm(); });

    // Post management buttons
    const addPostBtn = document.getElementById('add-post-btn');
    if (addPostBtn) addPostBtn.addEventListener('click', () => openPostForm(null));
    const postFormSave = document.getElementById('post-form-save');
    if (postFormSave) postFormSave.addEventListener('click', savePost);
    const postFormCancel = document.getElementById('post-form-cancel');
    if (postFormCancel) postFormCancel.addEventListener('click', closePostForm);
    const postFormX = document.querySelector('#post-form-modal [data-action="close-modal"]');
    if (postFormX) postFormX.addEventListener('click', closePostForm);
    const postFormModal = document.getElementById('post-form-modal');
    if (postFormModal) postFormModal.addEventListener('click', (e) => { if (e.target === postFormModal) closePostForm(); });

    // Reset data
    const resetBtn = document.getElementById('reset-data-btn');
    if (resetBtn) resetBtn.addEventListener('click', resetDemoData);

    // Escape closes any open modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeBookForm();
        closePostForm();
      }
    });

    if (checkAuth()) showSection('dashboard');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  RB.Admin = { init };
})(window);
