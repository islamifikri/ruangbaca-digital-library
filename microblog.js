/**
 * microblog.js
 * Public rendering of the latest updates / microblog feed.
 */
(function (global) {
  'use strict';

  const RB = global.RuangBaca = global.RuangBaca || {};

  const CATEGORY_LABEL = {
    'announcement': 'Announcement',
    'new-collection': 'New Collection',
    'recommendation': 'Recommendation',
    'article': 'Article'
  };

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) {
      return iso;
    }
  }

  function renderFeed() {
    const wrap = document.getElementById('microblog-feed');
    if (!wrap) return;
    const posts = RB.Storage.getPosts().slice().sort((a, b) =>
      new Date(b.date || 0) - new Date(a.date || 0)
    ).slice(0, 4);

    if (posts.length === 0) {
      wrap.innerHTML = '<p class="empty-state">No updates yet. Check back soon.</p>';
      return;
    }

    wrap.innerHTML = posts.map(p => `
      <article class="post-card">
        <div class="post-head">
          <span class="post-badge post-badge-${escapeHtml(p.category)}">${escapeHtml(CATEGORY_LABEL[p.category] || p.category)}</span>
          <time class="post-date" datetime="${escapeHtml(p.date)}">${escapeHtml(formatDate(p.date))}</time>
        </div>
        <h3 class="post-title">${escapeHtml(p.title)}</h3>
        <p class="post-excerpt">${escapeHtml(p.excerpt || '')}</p>
        ${p.body ? `<button class="link-btn" data-post="${escapeHtml(p.id)}">Read more</button>` : ''}
      </article>
    `).join('');

    wrap.querySelectorAll('[data-post]').forEach(btn => {
      btn.addEventListener('click', () => openPost(btn.dataset.post));
    });
  }

  function openPost(id) {
    const posts = RB.Storage.getPosts();
    const post = posts.find(p => p.id === id);
    if (!post) return;
    const modal = document.getElementById('post-modal');
    if (!modal) return;

    modal.querySelector('[data-field="title"]').textContent = post.title;
    modal.querySelector('[data-field="badge"]').textContent = CATEGORY_LABEL[post.category] || post.category;
    modal.querySelector('[data-field="badge"]').className = `post-badge post-badge-${post.category}`;
    modal.querySelector('[data-field="date"]').textContent = formatDate(post.date);
    modal.querySelector('[data-field="body"]').textContent = post.body || post.excerpt || '';

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closePost() {
    const modal = document.getElementById('post-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  function init() {
    const modal = document.getElementById('post-modal');
    if (modal) {
      modal.querySelectorAll('[data-action="close-post"]').forEach(el =>
        el.addEventListener('click', closePost)
      );
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closePost();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closePost();
      });
    }
    renderFeed();
  }

  RB.Microblog = { init, renderFeed, openPost, closePost };
})(window);
