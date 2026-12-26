import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';

const raw = readFileSync('dist/index.html', 'utf8');
const files = readdirSync('dist', { recursive: true, encoding: 'utf8' }).map((f) => f.replaceAll('\\', '/'));
const read = (f: string) => readFileSync(`dist/${f}`, 'utf8');
// Forwarding pages have no content of their own.
const pages = files.filter((f) => f.endsWith('.html')).filter((f) => !read(f).includes('http-equiv="refresh"'));

const outfits = ['builder', 'photographer', 'cook', 'analyst'];

test('every outfit has a button, a card and a page', () => {
	for (const k of outfits) {
		assert.equal([...raw.matchAll(new RegExp(`<button[^>]*data-k="${k}"`, 'g'))].length, 1, `button ${k}`);
		assert.equal([...raw.matchAll(new RegExp(`<section class="sheet" data-k="${k}"`, 'g'))].length, 1, `card ${k}`);
		assert.equal([...raw.matchAll(new RegExp(`<button[^>]*data-open="${k}"`, 'g'))].length, 1, `open ${k}`);
		assert.equal(raw.split(`<dialog id="d-${k}"`).length, 2, `page ${k}`);
	}
});

test('the homepage links to the rest of the site', () => {
	for (const href of ['/case-studies/', '/about/', 'https://www.linkedin.com/in/nikhil-jabez-pradhan/', 'mailto:hello@nikhilpradhan.in']) {
		assert.ok(raw.includes(`href="${href}"`), href);
	}
});

test('every picture, film and 3D file the homepage names exists', () => {
	const code = ['app', 'players'].map((f) => readFileSync(`src/figure/${f}.mjs`, 'utf8')).join('');
	const css = ['style', 'extra'].map((f) => readFileSync(`src/figure/${f}.css`, 'utf8')).join('');
	const named = new Set([...(raw + code + css).matchAll(/\/figure\/(?:assets|media|data)\/[\w-]+\.\w+/g)].map((m) => m[0]));
	for (const k of outfits) named.add(`/figure/assets/still-${k}.webp`).add(`/figure/data/${k}.js`);
	assert.ok(named.size > 40, `only ${named.size} files named`);
	for (const f of named) assert.ok(existsSync(`dist${f}`), f);
	// and nothing is published that the homepage does not use
	for (const f of files.filter((f) => /^figure\/.*\.\w+$/.test(f))) assert.ok(named.has(`/${f}`), `unused: ${f}`);
});

test('films wait until they are near or asked for', () => {
	const films = [...raw.matchAll(/<video\b[^>]*>/g)].map((m) => m[0]);
	assert.equal(films.length, 10);
	for (const v of films) {
		assert.match(v, /preload="none"/);
		assert.match(v, /aria-label="/);
		assert.doesNotMatch(v, /autoplay|\sposter=/);
	}
});

test('pictures on the homepage are described, or marked as decoration', () => {
	for (const [img] of raw.matchAll(/<img\b[^>]*>/g)) assert.match(img, /\salt(=|\s|>)/, img);
});

test('internal links and anchors lead somewhere', () => {
	const target = (path: string) => {
		const f = `dist${path}`;
		if (!existsSync(f)) return null;
		return statSync(f).isDirectory() ? `${f.replace(/\/$/, '')}/index.html` : f;
	};
	for (const page of pages) {
		for (const [, href] of read(page).matchAll(/<a\b[^>]*?\bhref="([^"]*)"/g)) {
			if (/^(https?:|mailto:)/.test(href)) continue;
			const [path, hash] = href.split('#');
			const file = path === '' ? `dist/${page}` : target(decodeURIComponent(path));
			assert.ok(file && existsSync(file), `${page} links to ${href}`);
			if (hash) assert.ok(readFileSync(file, 'utf8').includes(`id="${hash}"`), `${page}: no #${hash}`);
		}
	}
});

test('every real page names itself as canonical, and the sitemap lists only real pages', () => {
	const sitemap = read('sitemap-0.xml');
	assert.doesNotMatch(sitemap, /\/(work|blog|404)\b/);
	for (const page of pages.filter((p) => p !== '404.html')) {
		const url = `https://nikhilpradhan.in/${page.replace(/index\.html$/, '')}`;
		assert.ok(read(page).includes(`rel="canonical" href="${url}"`), `${page} canonical`);
		assert.ok(sitemap.includes(`<loc>${url}</loc>`), `${url} not in sitemap`);
	}
	assert.match(read('404.html'), /name="robots" content="noindex"/);
	assert.match(read('robots.txt'), /Sitemap: https:\/\/nikhilpradhan\.in\/sitemap-index\.xml/);
});

test('Person data parses and points at a real image', () => {
	const json = raw.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
	const person = JSON.parse(json ?? '');
	assert.equal(person['@type'], 'Person');
	assert.ok(existsSync(`dist${new URL(person.image).pathname}`));
	assert.equal(person.jobTitle, undefined);
});

test('published photos and films carry no private metadata', () => {
	const dir = 'src/assets/photos';
	for (const f of [...readdirSync(`${dir}/journey`).map((f) => `journey/${f}`), 'farmledger/live-login.jpg']) {
		const bytes = readFileSync(`${dir}/${f}`);
		for (const marker of ['Exif\0', 'http://ns.adobe.com/xap', 'Photoshop 3.0']) {
			assert.equal(bytes.includes(marker), false, `${f}: ${marker}`);
		}
	}
	for (const f of readdirSync('public/figure', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(webp|mp4)$/.test(f))) {
		const bytes = readFileSync(`public/figure/${f}`);
		for (const marker of ['Exif\0', 'http://ns.adobe.com/xap', 'com.apple.quicktime', '\u00a9xyz']) {
			assert.equal(bytes.includes(Buffer.from(marker, 'latin1')), false, `${f}: ${marker}`);
		}
	}
});
