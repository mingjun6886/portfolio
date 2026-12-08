import test from 'node:test';
import assert from 'node:assert/strict';
import { readDist, allDistHtml, cssFileFor } from './dist.js';

test('head is complete', () => {
  const html = readDist('index.html');
  assert.match(html, /<html lang="en"/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /<meta name="description" content="Minh Quan Nguyen — Cloud &amp; ML Engineer/);
  assert.match(html, /src="\/_vercel\/insights\/script.js"/);
});

test('head has absolute Open Graph URLs', () => {
  const html = readDist('index.html');
  assert.match(html, /property="og:image" content="https:\/\/[^"]+\/og\.png"/);
  assert.match(html, /property="og:url" content="https:\/\/[^"]+"/);
  assert.match(html, /property="og:title"/);
});

test('never calls Quan a software engineer', () => {
  for (const f of allDistHtml()) assert.doesNotMatch(readDist(f), /software engineer/i, f);
});

import { distExists } from './dist.js';

test('three featured projects in order', () => {
  const html = readDist('index.html');
  const pos = ['WildLens', 'FIREBREAK', 'CloudEco'].map((t) => html.indexOf(t));
  assert.ok(pos.every((i) => i > 0) && pos[0] < pos[1] && pos[1] < pos[2]);
});
test('hero shows photo or initials, intro and actions', () => {
  const html = readDist('index.html');
  assert.match(html, /Hi, I&#39;m Quan\.|Hi, I'm Quan\./);
  assert.match(html, /cloud and ML engineer/);
  assert.match(html, /<a(?=[^>]*href="\/cv\.pdf")(?=[^>]*\bdownload\b)[^>]*>/);
  assert.match(html, /href="https:\/\/github\.com\/mingjun6886"/);
  assert.match(html, /<img[^>]*class="photo"[^>]*src="\/photo\.jpg"|<img[^>]*src="\/photo\.jpg"[^>]*class="photo"/);
  assert.doesNotMatch(html, /class="[^"]*initials/);
  assert.doesNotMatch(html, /Work rights/i);
});
test('contact keeps a mailto fallback', () => {
  assert.match(readDist('index.html'), /href="mailto:minhquan\.nguyen1202@gmail\.com"/);
});
test('grid: filters, tiles, links follow content', () => {
  const html = readDist('index.html');
  assert.match(html, /aria-pressed="true"[^>]*>All</);
  for (const t of ['Cloud', 'AI/ML', 'Planning']) assert.match(html, new RegExp(`aria-pressed="false"[^>]*>${t.replace('/', '\\/')}<`));
  assert.match(html, /href="\/projects\/too-many-chefs\/"/);
  assert.doesNotMatch(html, /href="\/projects\/aussie-ecolens\/"/);
});
test('no tile is hidden in static HTML', () => {
  assert.doesNotMatch(readDist('index.html'), /data-tags="[^"]*"[^>]*\shidden/);
});
test('private repos are never linked', () => {
  for (const f of allDistHtml()) {
    const html = readDist(f);
    for (const bad of ['fit5222-student-repositories', 'too-many-chefs-mquannguyen', 'mingjun6886/too-many-chefs', 'FIT5225_Assignment2_Group132']) assert.ok(!html.includes(bad), `${bad} in ${f}`);
  }
});
test('cloudeco does not claim more pods than ran', () => {
  const html = readDist('projects/cloudeco/index.html');
  assert.doesNotMatch(html, /1→8/);
  assert.match(html, /8 requested/);
});
test('wildlens cost claim says what the $80 is', () => {
  assert.match(readDist('index.html'), /without the queue/);
});

test('detail pages exist only for entries with a body', () => {
  for (const id of ['wildlens', 'firebreak', 'cloudeco', 'too-many-chefs', 'piglet']) assert.ok(distExists(`projects/${id}/index.html`), id);
  assert.equal(distExists('projects/aussie-ecolens/index.html'), false);
});
test('team project states size and role', () => {
  const html = readDist('projects/firebreak/index.html');
  assert.match(html, /Team of 5/);
  assert.match(html, /voice assistant/i);
});
test('bare project renders without empty boxes', () => {
  const html = readDist('projects/too-many-chefs/index.html');
  assert.doesNotMatch(html, /<img(?![^>]*src="[^"]+")/);
  assert.doesNotMatch(html, /<dl class="metrics/);
  assert.doesNotMatch(html, /github\.com\/[^"\/]+\/[^"]+/);
});
test('wildlens links its live demo and walkthrough', () => {
  const html = readDist('projects/wildlens/index.html');
  assert.match(html, /d1y0xvoewbydft\.cloudfront\.net/);
  assert.match(html, /diagrams\/pipeline\.html/);
});

test('layout is mobile-safe', () => {
  const css = readDist(cssFileFor('index.html'));
  assert.match(css, /@media \((max-width:\s*|width<=\s*)720px\)/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
});

test('koala is on every page, accessible and self-drawn', () => {
  for (const f of allDistHtml()) {
    const html = readDist(f);
    assert.match(html, /<button[^>]*data-koala[^>]*aria-label="Poke the koala"/, f);
    assert.match(html, /<svg[^>]*class="koala-art"/, f);
  }
});
test('koala respects reduced motion and hides on phones', () => {
  const css = readDist(cssFileFor('index.html'));
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\.koala\{[^}]*display:none/);
});

test('recommendation shows a verbatim quote, the mentor and a PDF link', () => {
  const html = readDist('index.html');
  assert.match(html, /receptive to constructive feedback and guidance/);
  assert.match(html, /Arvind Kaur/);
  assert.match(html, /Technical Mentor/);
  assert.match(html, /href="\/recommendation\.pdf"/);
  assert.ok(distExists('recommendation.pdf'));
});

test('expo certificate shows a preview image and PDF link', () => {
  const html = readDist('index.html');
  assert.match(html, /Certificate of Expo Participation/);
  assert.match(html, /href="\/expo-certificate\.pdf"/);
  assert.match(html, /src="\/expo-certificate\.png"/);
  assert.ok(distExists('expo-certificate.pdf'));
});

test('hero links to the recommendation section next to GitHub and LinkedIn', () => {
  const html = readDist('index.html');
  assert.match(html, /<a[^>]*href="#recommendations"[^>]*>Recommendation letter<\/a>/);
  assert.match(html, /id="recommendations"/);
});

test('recipe generation coursework is listed, with a case study and no code link', () => {
  const html = readDist('index.html');
  assert.match(html, /Recipe generation/);
  assert.match(html, /href="\/projects\/recipe-generation\/"/);
  const page = readDist('projects/recipe-generation/index.html');
  assert.match(page, /FIT5217/);
  assert.doesNotMatch(page, /github\.com\/mingjun6886\/recipe-generation/);
});
