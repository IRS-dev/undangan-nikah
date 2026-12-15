/**
 * Cloudflare Worker — Public Auto-Push Proxy untuk Sakinah Digital
 *
 * Deploy gratis di https://workers.cloudflare.com agar pengunjung publik
 * dapat klik "Submit" dan otomatis mem-push folder `<slug>/index.html` ke branch `master`
 * TANPA menaruh GitHub Token di kode frontend.
 *
 * Environment Variables (Secrets) di Cloudflare Worker:
 * - GITHUB_TOKEN  : Fine-Grained PAT (Contents: Read & Write untuk repo undangan-nikah)
 * - GITHUB_OWNER  : IRS-dev
 * - GITHUB_REPO   : undangan-nikah
 * - GITHUB_BRANCH : master
 * - ALLOWED_ORIGIN: https://irs-dev.github.io
 */

export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    try {
      const { slug, couple, files } = await request.json();
      if (!slug || !/^[a-z0-9-]+$/.test(slug) || !Array.isArray(files) || !files.length) {
        return new Response(JSON.stringify({ error: 'Payload slug atau files tidak valid.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Batasi path hanya di dalam folder slug agar aman
      for (const f of files) {
        if (!f.path || !f.path.startsWith(`${slug}/`) || f.path.includes('..')) {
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

      const gh = async (url, method = 'GET', body) => {
        const res = await fetch(url, {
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
