// contact-form.js: the "leave a short note" form. This is a static site with no server, so the note is sent by
// Web3Forms (api.web3forms.com), which emails it to the address the access key was made for. The key is public by
// design; it lives in the form's data-access-key. With no key yet, submitting opens the visitor's email app instead
// (mailto:). That address is read from the copy button on the same page, so it is only written in one place.

export function initContactForm() {
  const form = document.querySelector('[data-note-form]');
  if (!form) return;
  const to = document.querySelector('[data-copy]')?.dataset.copy;
  const key = (form.dataset.accessKey || '').trim();
  const status = form.querySelector('.form__status');
  const button = form.querySelector('[type="submit"]');
  const say = (text) => { if (status) status.textContent = text; };

  // "Prefer a call?": start the note for them and put the cursor at the end of it.
  document.querySelector('[data-ask-call]')?.addEventListener('click', () => {
    if (form.classList.contains('is-sent')) form.querySelector('.form__sent button').click();
    const box = form.querySelector('[name="message"]');
    if (!box.value.trim()) box.value = 'Hi Srijan, can we connect on a call? Good times for me are ';
    box.focus({ preventScroll: true });
    box.setSelectionRange(box.value.length, box.value.length);
    form.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const subject = `Hello from ${name || 'your portfolio'}`;

    if (!key) {
      if (!to) return;
      const body = `${message}\n\n${name}\n${email}`;
      window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      say('Opening your email app. If nothing opens, copy the address above.');
      return;
    }

    const label = button.innerHTML;
    button.disabled = true;
    button.innerHTML = 'Sending <span class="btn__spin" aria-hidden="true"></span>';
    say('');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: key, subject, name, email, message, botcheck: data.has('botcheck') }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'not sent');
      form.reset();
      thank(name, email);
    } catch (err) {
      say('That did not send. Please try again, or copy the email address above.');
    } finally {
      button.disabled = false;
      button.innerHTML = label;
    }
  });

  // The thank-you card that covers the form once a note has gone. The visitor's words go in as text, never as HTML.
  function thank(name, email) {
    const card = document.createElement('div');
    card.className = 'form__sent';
    card.tabIndex = -1;
    card.innerHTML = '<svg class="form__tick" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="M14 25l7 7 13-15"/></svg><h3></h3><p></p><button type="button">Write another note</button>';
    const first = name.split(/\s+/)[0];
    card.querySelector('h3').textContent = first ? `Thank you, ${first}.` : 'Thank you.';
    card.querySelector('p').textContent = `Your note is in my inbox. I'll write back to ${email}.`;
    card.querySelector('button').addEventListener('click', () => {
      card.remove();
      form.classList.remove('is-sent');
      form.querySelector('[name="name"]').focus();
    });
    form.classList.add('is-sent');
    form.append(card);
    card.focus({ preventScroll: true });
  }
}