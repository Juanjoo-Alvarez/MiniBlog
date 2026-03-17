let currentPosts = [];
let lastAction = null; // stores last fetch action for retry

// ─── UI STATE MANAGER ────────────────────────────────────────────────────────

const UIState = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  EMPTY: 'empty',
  ERROR: 'error',
};

function setState(state, message = '') {
  const container = document.getElementById('posts-container');
  const stateIdle    = document.getElementById('state-idle');
  const stateLoading = document.getElementById('state-loading');
  const stateSuccess = document.getElementById('state-success');
  const stateEmpty   = document.getElementById('state-empty');
  const stateError   = document.getElementById('state-error');
  const errorMsg     = document.getElementById('error-message');

  // Hide all state containers
  [stateIdle, stateLoading, stateSuccess, stateEmpty, stateError].forEach(el => {
    if (el) el.hidden = true;
  });

  // Clear post cards (only success renders inside state-success)
  const cardsWrapper = document.getElementById('cards-wrapper');
  if (cardsWrapper) cardsWrapper.innerHTML = '';

  switch (state) {
    case UIState.IDLE:
      if (stateIdle) stateIdle.hidden = false;
      break;
    case UIState.LOADING:
      if (stateLoading) stateLoading.hidden = false;
      break;
    case UIState.SUCCESS:
      if (stateSuccess) stateSuccess.hidden = false;
      break;
    case UIState.EMPTY:
      if (stateEmpty) stateEmpty.hidden = false;
      break;
    case UIState.ERROR:
      if (stateError) stateError.hidden = false;
      if (errorMsg && message) errorMsg.textContent = message;
      break;
  }
}

// ─── RENDER ──────────────────────────────────────────────────────────────────

function renderPosts(posts) {
  if (!posts || posts.length === 0) {
    setState(UIState.EMPTY);
    return;
  }

  setState(UIState.SUCCESS);
  const cardsWrapper = document.getElementById('cards-wrapper');

  posts.forEach((post, index) => {
    const tags     = Array.isArray(post.tags) ? post.tags : [];
    const likes    = typeof post?.reactions?.likes    === 'number' ? post.reactions.likes    : 0;
    const dislikes = typeof post?.reactions?.dislikes === 'number' ? post.reactions.dislikes : 0;

    const article = document.createElement('article');
    article.className = 'post-card';
    article.style.animationDelay = `${index * 40}ms`;
    article.innerHTML = `
      <div class="post-card__header">
        <span class="post-card__id">#${post.id ?? '—'}</span>
        <div class="post-card__reactions">
          <span class="reaction reaction--like">▲ ${likes}</span>
          <span class="reaction reaction--dislike">▼ ${dislikes}</span>
        </div>
      </div>
      <h2 class="post-card__title">${post.title}</h2>
      <p class="post-card__body">${post.body}</p>
      ${tags.length ? `<div class="post-card__tags">${tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}
    `;
    cardsWrapper.appendChild(article);
  });
}

// ─── API CALLS ───────────────────────────────────────────────────────────────

async function getPost() {
  lastAction = getPost;
  setState(UIState.LOADING);
  try {
    const response = await fetch('https://dummyjson.com/posts');
    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
    const data = await response.json();
    currentPosts = Array.isArray(data.posts) ? data.posts : [];
    renderPosts(currentPosts);
  } catch (error) {
    setState(UIState.ERROR, error.message);
  }
}

async function searchPost(keyword) {
  const cleanKeyword = keyword.trim();

  if (!cleanKeyword) {
    await getPost();
    return;
  }

  lastAction = () => searchPost(keyword);
  setState(UIState.LOADING);

  try {
    const url = `https://dummyjson.com/posts/search?q=${encodeURIComponent(cleanKeyword)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
    const data = await response.json();
    currentPosts = Array.isArray(data.posts) ? data.posts : [];
    renderPosts(currentPosts);
  } catch (err) {
    setState(UIState.ERROR, err.message);
  }
}

async function createPost(title, body, tags = []) {
  try {
    const response = await fetch('https://dummyjson.com/posts/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body, tags, userId: 1 }),
    });

    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);

    const data = await response.json();
    const normalizedPost = {
      ...data,
      tags: Array.isArray(data.tags) ? data.tags : [],
      reactions: data.reactions || { likes: 0, dislikes: 0 },
    };

    currentPosts = [normalizedPost, ...currentPosts];
    renderPosts(currentPosts);
    showToast('Post creado exitosamente ✓');
    return normalizedPost;
  } catch (error) {
    showToast('Error al crear el post: ' + error.message, true);
    return null;
  }
}

// ─── FORM HANDLER ────────────────────────────────────────────────────────────

async function createPostFromInputs() {
  const titleInput = document.getElementById('create-title');
  const bodyInput  = document.getElementById('create-body');
  const tagsInput  = document.getElementById('create-tags');
  const submitBtn  = document.getElementById('create-submit');

  const title = titleInput?.value.trim();
  const body  = bodyInput?.value.trim();
  const tags  = tagsInput?.value.split(',').map(t => t.trim()).filter(Boolean) ?? [];

  if (!title || !body) return;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Publicando...';

  const created = await createPost(title, body, tags);

  submitBtn.disabled = false;
  submitBtn.textContent = 'Publicar';

  if (created) {
    titleInput.value = '';
    bodyInput.value  = '';
    if (tagsInput) tagsInput.value = '';
    closeSidebar();
  }
}

// ─── RETRY ───────────────────────────────────────────────────────────────────

function retry() {
  if (typeof lastAction === 'function') {
    lastAction();
  } else {
    getPost();
  }
}

// ─── SIDEBAR (Create Form) ───────────────────────────────────────────────────

function openSidebar() {
  document.getElementById('sidebar').classList.add('sidebar--open');
  document.getElementById('overlay').classList.add('overlay--visible');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('sidebar--open');
  document.getElementById('overlay').classList.remove('overlay--visible');
}

// ─── TOAST ───────────────────────────────────────────────────────────────────

function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast toast--visible' + (isError ? ' toast--error' : '');
  setTimeout(() => { toast.className = 'toast'; }, 3500);
}

// ─── SEARCH HANDLER ──────────────────────────────────────────────────────────

function handleSearch(e) {
  e.preventDefault();
  const keyword = document.getElementById('search-input').value;
  searchPost(keyword);
}

// ─── INIT ────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Show idle on startup, load posts after brief moment
  setState(UIState.IDLE);
  setTimeout(() => getPost(), 500);

  document.getElementById('search-form').addEventListener('submit', handleSearch);
  document.getElementById('create-form').addEventListener('submit', (e) => {
    e.preventDefault();
    createPostFromInputs();
  });
});