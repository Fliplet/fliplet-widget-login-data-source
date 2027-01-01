const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'build.html'), 'utf8');
const forms = html.match(/<form\b[^>]*>/gi) || [];

function attr(tag, name) {
  const match = tag.match(new RegExp('\\s' + name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')', 'i'));

  if (!match) {
    return undefined;
  }

  return match[2] !== undefined ? match[2] : match[3];
}

// A form submitted before build.js binds its handlers is handled by the browser.
// Without these attributes it becomes a GET to the page, with the fields in the address.
test('build.html has the four sign-in forms', () => {
  assert.strictEqual(forms.length, 4);

  ['form-login', 'form-verify-email', 'form-verify-code', 'form-reset-password'].forEach((name) => {
    assert.ok(forms.some((tag) => (attr(tag, 'class') || '').split(/\s+/).includes(name)), name + ' is missing');
  });
});

test('every form submits as POST', () => {
  forms.forEach((tag) => {
    assert.strictEqual((attr(tag, 'method') || '').toLowerCase(), 'post', tag);
  });
});

test('every form has an action that sends nothing and does not navigate', () => {
  forms.forEach((tag) => {
    assert.strictEqual(attr(tag, 'action'), 'javascript:void(0)', tag);
  });
});

test('no submit control overrides the form method or action', () => {
  const controls = html.match(/<(button|input)\b[^>]*>/gi) || [];

  controls.forEach((tag) => {
    assert.strictEqual(attr(tag, 'formmethod'), undefined, tag);
    assert.strictEqual(attr(tag, 'formaction'), undefined, tag);
  });
});
