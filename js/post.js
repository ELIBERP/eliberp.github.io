// post.js — renders a single markdown post on blog/post.html
// Uses ?post=filename.md in the URL query string.
// Requires marked.js (loaded in post.html via CDN).

async function loadPost() {
  const container = document.getElementById('post-content');
  const params = new URLSearchParams(window.location.search);
  const file = params.get('post');

  if (!file) {
    container.innerHTML = '<p class="loading-state">No post specified.</p>';
    return;
  }

  try {
    const res = await fetch(`posts/${file}`);
    if (!res.ok) throw new Error(`Post not found: ${file}`);
    const raw = await res.text();

    // Parse optional front matter: lines between --- delimiters at top of file
    let title = '';
    let date = '';
    let body = raw;

    const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (fmMatch) {
      const fm = fmMatch[1];
      body = fmMatch[2];

      const titleMatch = fm.match(/^title:\s*(.+)$/m);
      const dateMatch  = fm.match(/^date:\s*(.+)$/m);
      if (titleMatch) title = titleMatch[1].trim().replace(/^["']|["']$/g, '');
      if (dateMatch)  date  = dateMatch[1].trim();
    }

    // Update page title
    if (title) document.title = `${title} — Your Name`;

    // Format date
    let formattedDate = date;
    if (date) {
      try {
        formattedDate = new Date(date).toLocaleDateString('en-US', {
          year: 'numeric', month: 'long', day: 'numeric',
        });
      } catch (_) {}
    }

    // Render
    container.innerHTML = `
      <div class="post-header">
        ${formattedDate ? `<p class="post-header-date">${formattedDate}</p>` : ''}
        ${title ? `<h1 class="post-header-title">${title}</h1>` : ''}
      </div>
      <div class="post-body">${marked.parse(body)}</div>
    `;
  } catch (err) {
    container.innerHTML = `<p class="loading-state">${err.message}</p>`;
  }
}

loadPost();
