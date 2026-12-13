const hint = document.getElementById('hint');
const glyphs = [...document.querySelectorAll('.columns button')];
glyphs.forEach((b) => {
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => {
    const open = b.getAttribute('aria-pressed') !== 'true';
    const han = b.querySelector('.han').textContent;
    b.setAttribute('aria-pressed', String(open));
    b.setAttribute('aria-label', open ? `${han}, ${b.dataset.read}` : `${han}, 뜻과 소리 보기`);
    b.querySelector('.read').textContent = open ? b.dataset.read : '';
    const all = glyphs.every((g) => g.getAttribute('aria-pressed') === 'true');
    hint.textContent = all
      ? '몇 글자나 맞히셨나요? 적게 읽으셔도 괜찮아요. 거기서부터 급수를 찾으면 됩니다.'
      : '몇 글자나 읽을 수 있나요? 글자를 누르면 뜻과 소리가 나와요.';
  });
});

const form = document.getElementById('form');
const error = document.getElementById('error');
document.querySelectorAll('[data-level]').forEach((a) => a.addEventListener('click', () => {
  form.querySelector(`input[name=level][value="${a.dataset.level}"]`).checked = true;
}));

const fail = (message, field) => {
  error.textContent = message;
  if (field) { if (field.type !== 'radio') field.setAttribute('aria-invalid', 'true'); field.focus(); }
};
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.textContent = '';
  form.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
  const f = form.elements;
  const consent = document.getElementById('consent');
  if (!f.name.value.trim()) return fail('이름을 적어 주세요.', document.getElementById('name'));
  if (!f.contact.value.trim()) return fail('연락처를 적어 주세요.', f.contact);
  if (!f.level.value) return fail('현재 한자 수준을 골라 주세요.', f.level[0]);
  if (!consent.checked) return fail('개인정보 수집·이용에 동의해 주세요.', consent);
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  btn.textContent = '보내는 중';
  try {
    const r = await fetch('/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: f.name.value, contact: f.contact.value, level: f.level.value, website: f.website.value, consent: consent.checked }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return fail(data.error || '저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    form.hidden = true;
    const done = document.getElementById('done');
    done.hidden = false;
    done.focus();
  } catch {
    fail('인터넷 연결을 확인하고 다시 시도해 주세요.');
  } finally {
    btn.disabled = false;
    btn.textContent = '내 급수 상담받기';
  }
});
