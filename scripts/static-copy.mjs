// tools-copy.mjs for sites without a Vite build: puts the site in dist/ and a second copy, for
// https://mosaddik.dev/tools/<name>, in dist/tools/<name>/ (see mosaddik.dev/TOOLS-MIGRATION.md).
// Usage (vercel.json buildCommand, outputDirectory "dist"): node scripts/static-copy.mjs <name> [options]
//   --src=public      where the site is (default: the repo root)
//   --in-place        dist/ and dist/tools/<name>/ are already built (ai-visualizer); only fix paths and canonicals
//   --skip=a,b        files left out of the copy (sw.js of a retired app)
//   --keep=/v1,/x     addresses on the subdomain that must stay there (a library other sites load)
//   --allow=/download paths that are redirects, not files
// It stops the build when the copy links to a file that isn't there.
// Source of truth: mosaddik.dev-subdomains/_shared/static-copy.mjs (copied into each site's scripts/).
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, posix, relative } from 'node:path';

const [name, ...rest] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(name || '')) { console.error('usage: node scripts/static-copy.mjs <name>'); process.exit(1); }
const opt = (k) => rest.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? '';
const list = (k) => opt(k).split(',').filter(Boolean);
// "tools" is the old hub: its blog, Bangla page and privacy page go straight under /tools (/tools/blog, /tools/bn, ...)
const base = name === 'tools' ? '/tools' : `/tools/${name}`, out = join('dist', ...base.split('/').filter(Boolean));
const fromHost = `https://${name}.mosaddik.dev`, toHost = `https://mosaddik.dev${base}`;
const keep = list('keep'), allow = list('allow'), src = opt('src') || '.';
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const NOT_SITE = /^(\.(?!well-known).*|node_modules|dist|scripts|vercel\.json|README\.md|AGENTS\.md)$/;
if (!rest.includes('--in-place')) {
  rmSync('dist', { recursive: true, force: true });
  for (const f of readdirSync(src)) if (!NOT_SITE.test(f)) cpSync(join(src, f), join('dist', f), { recursive: true });
  // On Vercel these were never uploaded; locally they are here (large or private files)
  for (const l of existsSync('.vercelignore') ? readFileSync('.vercelignore', 'utf8').split('\n').map((x) => x.trim().replace(/\/$/, '')).filter(Boolean) : []) {
    const dir = join('dist', dirname(l)), re = new RegExp(`^${esc(basename(l)).replace(/\\\*/g, '.*')}$`);
    if (existsSync(dir)) for (const f of readdirSync(dir)) if (re.test(f)) rmSync(join(dir, f), { recursive: true });
  }
  for (const f of readdirSync('dist')) if (f !== 'tools') cpSync(join('dist', f), join(out, f), { recursive: true });
}
for (const f of readdirSync(out)) if (/^(robots\.txt|404\.html|google[0-9a-f]+\.html|[0-9a-f]{32}\.txt)$/.test(f) || list('skip').includes(f)) rmSync(join(out, f), { recursive: true });

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const tops = new Set([...readdirSync(out), 'api', ...allow.map((a) => a.split('/')[1])]);
// mosaddik.dev has no trailing slashes: /tools/x/app, not /tools/x/app/ (that one redirects)
const trim = (p) => { const [, path, tail] = p.match(/^([^?#]*)(.*)$/s); return path.replace(/(\/index\.html|\/)$/, '') + tail; };
const root = (p) => (p === base || p.startsWith(base + '/') ? p : trim(base + p));
const hosts = (s) => s
  .replace(new RegExp(`${esc(fromHost)}(/[^"'<>\\s\`)]*)?`, 'g'), (m, p = '') => (keep.some((k) => p.startsWith(k)) ? m : toHost + trim(p)));
const missing = new Set();
const check = (p, file) => {
  const f = decodeURIComponent(p.slice(base.length).replace(/[?#].*$/s, ''));
  if (allow.some((a) => f.startsWith(a))) return;
  if (![f, `${f}/index.html`, `${f}.html`].some((x) => { const q = join(out, x); return existsSync(q) && statSync(q).isFile(); })) missing.add(`${relative(out, file)} -> ${p}`);
};
const link = (v, file) => {
  if (!v || /^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(v)) return v;
  const [, path, tail] = v.match(/^([^?#]*)(.*)$/s);
  const p = path.startsWith('/') ? path : '/' + posix.join(relative(out, dirname(file)).split('\\').join('/') || '.', path);
  const r = root(p) + tail;
  check(r, file);
  return r;
};
// App code: quoted root paths whose first part is one of this site's own files or folders
const js = (s) => s
  .replace(/(['"`])(\/([\w.-]+)[^'"`\s]*)/g, (m, q, p, top) => (tops.has(top) ? q + base + p : m))
  .replace(new RegExp(`\\.register\\((['"\`])(${esc(base)}/sw\\.js)\\1\\)`, 'g'), `.register($1$2$1,{scope:$1${base}$1})`);
const css = (s) => s.replace(/(url\(\s*['"]?|@import\s+['"])(\/(?!\/)[^'")]*)/g, (m, a, p) => a + root(p));
const tag = (t, file) => t
  .replace(/(\s(?:href|src|poster|action|data-src)=)(["'])([^"']*)\2/g, (m, a, q, v) => a + q + link(v, file) + q)
  .replace(/(\ssrcset=")([^"]*)"/g, (m, a, v) => a + v.split(',').map((x) => { const [u, ...w] = x.trim().split(/\s+/); return [link(u, file), ...w].join(' '); }).join(', ') + '"');
// Only real tags: code samples in the text stay as written
const html = (s, file) => s.replace(/<!--[\s\S]*?-->|(<script\b[^>]*>)([\s\S]*?)(<\/script>)|(<style\b[^>]*>)([\s\S]*?)(<\/style>)|<[a-z][^<>]*>/gi,
  (m, so, sb, sc, co, cb, cc) => (so ? tag(so, file) + (/ld\+json/.test(so) ? sb : js(sb)) + sc : co ? co + css(cb) + cc : m.startsWith('<!--') ? m : tag(m, file)));
const manifest = (s) => {
  const fix = (v, k) => (Array.isArray(v) ? v.map((x) => fix(x)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, fix(b, a)])) : typeof v === 'string' && v.startsWith('/') && ['id', 'src', 'start_url', 'scope', 'action', 'url'].includes(k) ? root(v) : v);
  return JSON.stringify(fix(JSON.parse(s)), null, 2);
};

for (const file of walk(out)) {
  const ext = extname(file), before = /^\.(html|js|mjs|css|xml|webmanifest|json|txt|md)$/.test(ext) ? readFileSync(file, 'utf8') : null;
  if (before === null || keep.some((k) => ('/' + relative(out, file)).startsWith(k))) continue;
  let s = hosts(before);
  if (ext === '.html') s = html(s, file);
  else if (ext === '.css') s = css(s);
  else if (ext === '.webmanifest') s = manifest(s);
  else if (basename(file) === 'sw.js') s = s.replace(/(['"`])(\/(?!\/)[^'"`\s]*)\1/g, (m, q, p) => q + (p.length > 1 && p.endsWith('/') ? base + p : root(p)) + q);
  else if (ext === '.js' || ext === '.mjs') s = js(s);
  if (s !== before) writeFileSync(file, s);
}
if (!existsSync(join(out, 'index.html'))) missing.add('index.html');
if (missing.size) { console.error(`static-copy: missing in ${out}:\n  ${[...missing].join('\n  ')}`); process.exit(1); }

// The subdomain keeps working, but tells Google the mosaddik.dev page is the one to index.
for (const file of walk('dist').filter((f) => !f.startsWith(join('dist', 'tools') + '/') && /(\.html|sitemap\.xml)$/.test(f))) {
  const before = readFileSync(file, 'utf8');
  const s = file.endsWith('.xml') ? hosts(before) : before
    .replace(/<link rel="canonical" href="[^"]*"/g, hosts)
    .replace(/<meta property="og:url" content="[^"]*"/g, hosts)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, hosts);
  if (s !== before) writeFileSync(file, s);
}
console.log(`static-copy: ${out} ready for ${toHost} (${walk(out).length} files)`);
