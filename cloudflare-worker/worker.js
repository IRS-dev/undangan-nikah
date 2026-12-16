/**
 * Cloudflare Worker — Public Auto-Push Proxy + Static Assets Server
 * untuk Sakinah Digital (Vue 3 + Vite + GitHub Pages)
 *
 * Endpoint API:
 * - GET  /api/health  (atau /api/publish) -> cek status Worker & GITHUB_TOKEN
 * - POST /api/publish (atau /publish)     -> commit atomik `public/<slug>/index.html` ke branch `master`
 * - GET  /* lainnya                       -> melayani static build Vue 3 (`dist/`) via env.ASSETS
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const isApiRoute =
      pathname === '/api/publish' ||
      pathname === '/publish' ||
      pathname === '/api/health' ||
      (request.method === 'POST' && pathname === '/');

    const allowedOrigin = env.ALLOWED_ORIGIN || 'https://irs-dev.github.io';
    const reqOrigin = request.headers.get('Origin') || '';
    const isAllowed =
      allowedOrigin === '*' ||
      reqOrigin === allowedOrigin ||
      reqOrigin.endsWith('.workers.dev') ||
      reqOrigin.startsWith('http://127.0.0.1:') ||
      reqOrigin.startsWith('http://localhost:');

    const corsHeaders = {
      'Access-Control-Allow-Origin': isAllowed && reqOrigin ? reqOrigin : allowedOrigin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Non-API GET requests: serve Vite static assets if available
    if (!isApiRoute) {
      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      return new Response(
        JSON.stringify({
          ok: true,
          service: 'Sakinah Digital GitHub Publisher',
          endpoint: '/api/publish'
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Health check
    if (request.method === 'GET') {
      return new Response(
        JSON.stringify({
          ok: true,
          service: 'Sakinah Digital GitHub Publisher',
          repo: `${env.GITHUB_OWNER || 'IRS-dev'}/${env.GITHUB_REPO || 'undangan-nikah'}`,
          branch: env.GITHUB_BRANCH || 'master',
          tokenConfigured: Boolean(env.GITHUB_TOKEN)
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (!env.GITHUB_TOKEN) {
      return new Response(
        JSON.stringify({
          error:
            'Secret GITHUB_TOKEN belum diatur di Cloudflare Worker (Settings -> Variables and Secrets -> tambahkan Secret bernama GITHUB_TOKEN).'
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    try {
      const { slug, couple, files } = await request.json();
      if (!slug || !/^[a-z0-9-]+$/.test(slug) || !Array.isArray(files) || !files.length) {
        return new Response(JSON.stringify({ error: 'Payload slug atau files tidak valid.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      if (files.length > 15) {
        return new Response(
          JSON.stringify({ error: 'Terlalu banyak file dalam satu undangan (maks 15 file).' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      for (const f of files) {
        const allowed =
          f.path &&
          !f.path.includes('..') &&
          (f.path.startsWith(`public/${slug}/`) || f.path.startsWith(`${slug}/`));
        if (!allowed) {
          return new Response(JSON.stringify({ error: 'Path file tidak diizinkan.' }), {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }
      }

      const owner = env.GITHUB_OWNER || 'IRS-dev';
      const repo = env.GITHUB_REPO || 'undangan-nikah';
      const branch = env.GITHUB_BRANCH || 'master';
      const token = env.GITHUB_TOKEN;
      const apiBase = `https://api.github.com/repos/${owner}/${repo}`;

      const gh = async (apiUrl, method = 'GET', body) => {
        const res = await fetch(apiUrl, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'sakinah-digital-worker',
            'X-GitHub-Api-Version': '2022-11-28',
            ...(body ? { 'Content-Type': 'application/json' } : {})
          },
          ...(body ? { body: JSON.stringify(body) } : {})
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.message || `GitHub API error ${res.status}`);
        return json;
      };

      const refData = await gh(`${apiBase}/git/ref/heads/${branch}`);
      const latestCommitSha = refData.object.sha;
      const commitData = await gh(`${apiBase}/git/commits/${latestCommitSha}`);

      const treeEntries = [];
      for (const f of files) {
        const blob = await gh(`${apiBase}/git/blobs`, 'POST', {
          content: f.contentBase64,
          encoding: 'base64'
        });
        treeEntries.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
      }

      const newTree = await gh(`${apiBase}/git/trees`, 'POST', {
        base_tree: commitData.tree.sha,
        tree: treeEntries
      });

      const newCommit = await gh(`${apiBase}/git/commits`, 'POST', {
        message: `feat(undangan): publish ${couple || slug} (${slug})`,
        tree: newTree.sha,
        parents: [latestCommitSha]
      });

      await gh(`${apiBase}/git/refs/heads/${branch}`, 'PATCH', {
        sha: newCommit.sha,
        force: false
      });

      return new Response(
        JSON.stringify({
          pagesUrl: `https://${owner.toLowerCase()}.github.io/${repo}/${slug}/`,
          commitUrl: `https://github.com/${owner}/${repo}/commit/${newCommit.sha}`,
          commitSha: newCommit.sha,
          filesCount: files.length
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};
