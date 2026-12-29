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
  const lede = document.querySelector('[data-note-lede]');
  const say = (text) => { if (status) status.textContent = text; };
  if (key && lede) lede.textContent = 'Your note is emailed straight to me through Web3Forms. Nothing is stored on this site.';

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

    button.disabled = true;
    say('Sending...');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: key, subject, name, email, message, botcheck: data.has('botcheck') }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'not sent');
      form.reset();
      say('Sent. Thank you, I will get back to you.');
    } catch (err) {
      say('That did not send. Please try again, or copy the email address above.');
    } finally {
      button.disabled = false;
    }
  });
}