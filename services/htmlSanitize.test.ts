import assert from 'node:assert/strict';
import test from 'node:test';
import { escapeHtml, sanitizeMarketingHtml } from './htmlSanitize.ts';

test('keeps the formatting tags the marketing prompt asks for', () => {
  const input = '<p>A <b>bold</b> and <i>italic</i> blurb.</p><ul><li>One</li><li>Two</li></ul><br>';
  assert.equal(sanitizeMarketingHtml(input), input);
});

test('strips event handlers from otherwise allowed tags', () => {
  const input = '<b onclick="alert(1)" onmouseover=alert(2)>hi</b>';
  assert.equal(sanitizeMarketingHtml(input), '<b>hi</b>');
  assert.equal(sanitizeMarketingHtml('<b/onclick=alert(1)>hi</b>'), '<b>hi</b>');
});

test('removes tags that can execute in the desktop webview', () => {
  const cases = [
    '<img src=x onerror="alert(1)">',
    '<IMG SRC=x ONERROR=alert(1)>',
    '<svg onload=alert(1)></svg>',
    '<iframe src="https://evil.example"></iframe>',
    '<script>alert(1)</script>',
    '<script src="https://evil.example/x.js"></script>',
    '<a href="javascript:alert(1)">click</a>',
    '<math><mi><img src=x onerror=alert(1)></mi></math>',
  ];
  for (const input of cases) {
    const out = sanitizeMarketingHtml(input);
    assert.equal(/onerror|onload|javascript:|<script|<img|<svg|<iframe|<math/i.test(out), false, out);
  }
});

test('drops an unclosed tag so the HTML parser cannot recover a handler', () => {
  const out = sanitizeMarketingHtml('<p>ok</p><img src=x onerror=alert(1)');
  assert.equal(out, '<p>ok</p>');
});

test('escapeHtml makes guide interpolation inert', () => {
  const title = '</h1><img src=x onerror=alert(1)>';
  const escaped = escapeHtml(title);
  assert.equal(escaped.includes('<'), false);
  assert.equal(escaped.includes('onerror'), true);
  assert.match(escaped, /&lt;img/);
});
