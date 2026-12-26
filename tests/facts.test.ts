import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const home = readFileSync('dist/index.html', 'utf8');
// Every published page, plus the feed.
const pages = readdirSync('dist', { recursive: true, encoding: 'utf8' })
	.filter((f) => f.endsWith('.html') || f.endsWith('rss.xml'))
	.map((f) => [f, readFileSync(`dist/${f}`, 'utf8')] as const);

const banned = [
	/credit profile/i,
	/credit score/i,
	/December 2026/i,
	/Dec 2026/i,
	/World Bank-partnered/i,
	/works everywhere/i,
	/I am now leading/i,
	/I'm now leading/i,
	/honey business/i,
	/\bERP\b/,
	/partnered/i,
	/internships? now/i,
	/start an internship/i,
	/coming soon/i,
	/four districts/i,
	/5 million/i,
	/1\.6 to 2\.3/,
	// FarmLedger is live with real farmers; the site links to the real app, not the demo.
	/farmledger-demo/i,
	/live demo/i,
	/made-up data/i,
	/no real farmers/i,
	// The Kunjham site was suspended in December 2026. Drop these two when it is back.
	/still live/i,
	/kunjham\.in/i,
];

test('no banned claims on any page', () => {
	assert.ok(pages.length > 5, 'expected the whole site in dist');
	for (const [name, text] of pages) {
		for (const b of banned) assert.doesNotMatch(text, b, `${name} contains ${b}`);
	}
});

// Words only: the homepage sets some names in more than one element.
const words = home
	.replace(/<(script|style)\b.*?<\/\1>/gs, ' ')
	.replace(/<[^>]+>/g, '')
	.replaceAll('&#39;', "'")
	.replaceAll('&amp;', '&')
	.replace(/\s+/g, ' ');

test('required facts on home', () => {
	for (const s of [
		'I get non-technical teams working on new systems: I set up the tool, train the users, and report the results.',
		'Full-time from March 2027. Work permits for Belgium and the Netherlands.',
		'Founder, ApiCare',
		'more than 150 smallholder beekeepers across three districts',
		'Rs 1,000 to 1,100 a kilo, in cash, on collection',
		'The team in India has run it since September 2026. I advise.',
		'Digital Transformation Consultant',
		'from March 2023 to July 2025',
		'For Hosanna it was advice, and a plan for what to post.',
		'Zoho Inventory and Zoho Books',
		'125+ people trained',
		'The Government of India (Department of Commerce & Industries, Sikkim) selected ApiCare as a training partner in RAMP, a programme financed by the World Bank.',
		'zero findings',
		'I directed an AI coding assistant, Claude Code, and set the rules.',
		'It is live at ApiCare, with the first farmers on it.',
		'I graduate in February 2027.',
	]) {
		assert.ok(words.includes(s), `missing: ${s}`);
	}
	for (const url of ['https://www.apicare.co.in', 'https://farmledger-live-0pszpz.azurewebsites.net', '/cv.pdf']) {
		assert.ok(home.includes(`href="${url}"`), `no link to ${url}`);
	}
});

// Nikhil's rule, December 2026: headlines lead with the role, never with what went wrong.
test('no negative headlines on home', () => {
	const heads = [...home.matchAll(/<h[1-6][^>]*>(.*?)<\/h[1-6]>|<nav class="two".*?<\/nav>/gs)].map((m) => m[0]);
	assert.ok(heads.length > 10);
	for (const h of heads) assert.doesNotMatch(h, /fail|nobody|wrong|lost/i);
});

test('large figures keep their scope', () => {
	assert.match(words, /3M\+views ?300K\+clicks All four places together/);
	assert.match(words, /74 kmin a straight line ?428 kmby road Lachung to its nearest airport/);
});
