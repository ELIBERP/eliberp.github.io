// blog.js — renders the post list on blog/index.html
// Reads from /blog/posts/manifest.json which lists all published posts.

async function loadPosts() {
  const container = document.getElementById('posts-container');

  try {
    const res = await fetch('posts/manifest.json');
    if (!res.ok) throw new Error('Could not load manifest');
    const posts = await res.json();

    if (!posts.length) {
      container.innerHTML = '<p class="loading-state">No posts yet — check back soon.</p>';
      return;
    }

    const ul = document.createElement('ul');
    ul.className = 'post-list';

    posts.forEach((post) => {
      const li = document.createElement('li');
      li.className = 'post-list-item';

      const date = new Date(post.date);
      const formatted = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

      li.innerHTML = `
        <span class="post-date">${formatted}</span>
        <a class="post-link" href="post.html?post=${encodeURIComponent(post.file)}">
          <div class="post-link-title">
            ${post.title}
            ${post.tag ? `<span class="post-tag">${post.tag}</span>` : ''}
          </div>
          ${post.excerpt ? `<div class="post-link-excerpt">${post.excerpt}</div>` : ''}
        </a>
      `;

      ul.appendChild(li);
    });

    container.innerHTML = '';
    container.appendChild(ul);
  } catch (err) {
    container.innerHTML = `<p class="loading-state">Could not load posts. ${err.message}</p>`;
  }
}

loadPosts();
