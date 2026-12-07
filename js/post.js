// post.js — renders a single markdown post on blog/post.html
// Uses ?post=filename.md in the URL query string.
// Post details (title, date, tag) live in posts/manifest.json, not in the .md file,
// so GitHub Pages (Jekyll) serves the raw markdown untouched.
// Requires marked.js (loaded in post.html via CDN).

// Show a plain-text message (never parsed as HTML, so URL input can't inject markup)
function showMessage(container, text) {
  const p = document.createElement('p');
  p.className = 'loading-state';
  p.textContent = text;
  container.replaceChildren(p);
}

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function loadPost() {
  const container = document.getElementById('post-content');
  const params = new URLSearchParams(window.location.search);
  const file = params.get('post');

  if (!file) {
    showMessage(container, 'No post specified.');
    return;
  }

  try {
    const [res, posts] = await Promise.all([
      fetch(`posts/${file}`),
      // A missing or broken manifest should never stop the post from showing
      fetch('posts/manifest.json')
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
    ]);
    if (!res.ok) throw new Error(`Post not found: ${file}`);
    const body = await res.text();

    // Look up this post's details in the manifest
    const meta = (Array.isArray(posts) && posts.find((p) => p.file === file)) || {};
    const title = meta.title || '';
    const date = meta.date || '';

    // Update page title
    if (title) document.title = `${title} — ELIBERP`;

    // Format date
    let formattedDate = date;
    if (date) {
      try {
        // Read YYYY-MM-DD as a local date so it doesn't shift a day in other time zones
        formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
          year: 'numeric', month: 'long', day: 'numeric',
        });
      } catch (_) {}
    }

    // Render
    container.innerHTML = `
      <div class="post-header">
        ${formattedDate ? `<p class="post-header-date">${formattedDate}</p>` : ''}
        ${title ? `<h1 class="post-header-title">${escapeHTML(title)}</h1>` : ''}
      </div>
      <div class="post-body">${marked.parse(body)}</div>
    `;
  } catch (err) {
    showMessage(container, err.message);
  }
}

loadPost();
