import { generateInvitationHtml } from './generator';

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function dataUrlToBase64(dataUrl) {
  const idx = dataUrl.indexOf(',');
  return idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
}

function isDataUrl(str) {
  return typeof str === 'string' && str.startsWith('data:image/');
}

/**
 * Untuk proyek Vue 3 + Vite + GitHub Actions:
 * Semua undangan yang di-push otomatis ditempatkan di `public/<slug>/index.html`
 * agar saat Vite build ke `dist/`, URL publik tetap rapi:
 * `https://<owner>.github.io/<repo>/<slug>/`
 */
export function prepareFiles(data) {
  const slug = data.slug;
  const baseDir = `public/${slug}`;
  const files = [];
  const assetOptions = {};

  if (isDataUrl(data.heroImage)) {
    const rel = 'assets/hero.jpg';
    assetOptions.heroPath = rel;
    files.push({ path: `${baseDir}/${rel}`, contentBase64: dataUrlToBase64(data.heroImage) });
  }
  if (isDataUrl(data.groomPhoto)) {
    const rel = 'assets/groom.jpg';
    assetOptions.groomPath = rel;
    files.push({ path: `${baseDir}/${rel}`, contentBase64: dataUrlToBase64(data.groomPhoto) });
  }
  if (isDataUrl(data.bridePhoto)) {
    const rel = 'assets/bride.jpg';
    assetOptions.bridePath = rel;
    files.push({ path: `${baseDir}/${rel}`, contentBase64: dataUrlToBase64(data.bridePhoto) });
  }

  if (Array.isArray(data.gallery) && data.gallery.length) {
    assetOptions.galleryPaths = data.gallery.map((item, idx) => {
      if (isDataUrl(item)) {
        const rel = `assets/gallery-${idx + 1}.jpg`;
        files.push({ path: `${baseDir}/${rel}`, contentBase64: dataUrlToBase64(item) });
        return rel;
      }
      return item;
    });
  }

  const html = generateInvitationHtml(data, assetOptions);
  files.push({
    path: `${baseDir}/index.html`,
    contentBase64: utf8ToBase64(html)
  });

  return { files, html };
}

async function ghRequest(url, token, method = 'GET', body) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || `GitHub API error (${res.status})`);
  }
  return json;
}

export async function publishDirectToGitHub(config, data, onProgress = () => {}) {
  const { owner, repo, branch, token } = config;
  const apiBase = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  onProgress('Menyiapkan file undangan Vue/Vite ke folder public/' + data.slug + '...');
  const { files } = prepareFiles(data);

  onProgress(`Membaca branch ${branch} pada ${owner}/${repo}...`);
  const refData = await ghRequest(`${apiBase}/git/ref/heads/${encodeURIComponent(branch)}`, token);
  const latestCommitSha = refData.object.sha;

  const commitData = await ghRequest(`${apiBase}/git/commits/${latestCommitSha}`, token);
  const baseTreeSha = commitData.tree.sha;

  const treeEntries = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    onProgress(`Mengunggah file (${i + 1}/${files.length}): ${f.path}...`);
    const blob = await ghRequest(`${apiBase}/git/blobs`, token, 'POST', {
      content: f.contentBase64,
      encoding: 'base64'
    });
    treeEntries.push({
      path: f.path,
      mode: '100644',
      type: 'blob',
      sha: blob.sha
    });
  }

  onProgress(`Membuat commit atomik di branch ${branch}...`);
  const newTree = await ghRequest(`${apiBase}/git/trees`, token, 'POST', {
    base_tree: baseTreeSha,
    tree: treeEntries
  });

  const commitMsg = `feat(undangan): publish undangan ${data.groomNick} & ${data.brideNick} (${data.slug})`;
  const newCommit = await ghRequest(`${apiBase}/git/commits`, token, 'POST', {
    message: commitMsg,
    tree: newTree.sha,
    parents: [latestCommitSha]
  });

  onProgress(`Melakukan push otomatis ke branch ${branch} (memicu GitHub Actions)...`);
  await ghRequest(`${apiBase}/git/refs/heads/${encodeURIComponent(branch)}`, token, 'PATCH', {
    sha: newCommit.sha,
    force: false
  });

  return {
    pagesUrl: `https://${owner.toLowerCase()}.github.io/${repo}/${data.slug}/`,
    commitUrl: `https://github.com/${owner}/${repo}/commit/${newCommit.sha}`,
    commitSha: newCommit.sha,
    filesCount: files.length
  };
}

export async function publishViaWorker(workerEndpoint, data, onProgress = () => {}) {
  onProgress('Menyiapkan paket undangan untuk Cloudflare Worker...');
  const { files } = prepareFiles(data);

  onProgress('Mengirim ke Cloudflare Worker untuk auto-push ke master...');
  const res = await fetch(workerEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      slug: data.slug,
      couple: `${data.groomNick} & ${data.brideNick}`,
      files
    })
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || `Worker gagal merespons (${res.status})`);
  }
  return json;
}
