{
  // Sent to a Cloudflare Worker on this domain, which holds the receiving address.
  const M = {
    no: {
      fill: 'Fyll ut alle feltene med en gyldig e-postadresse.',
      wait: 'Sender …',
      ok: 'Takk! Meldingen er sendt.',
      err: 'Meldingen ble ikke sendt. Prøv igjen om litt.',
    },
    en: {
      fill: 'Fill in every field, with a valid email address.',
      wait: 'Sending …',
      ok: 'Thank you! Your message has been sent.',
      err: 'Your message was not sent. Please try again shortly.',
    },
    so: {
      fill: 'Buuxi dhammaan meelaha, kuna qor iimayl sax ah.',
      wait: 'Waa la dirayaa …',
      ok: 'Mahadsanid! Fariintaada waa la diray.',
      err: 'Fariinta lama dirin. Fadlan mar kale isku day.',
    },
  };
  const f = document.getElementById('f'),
    out = document.getElementById('f-msg'),
    b = document.getElementById('f-send');
  const say = k => {
    out.textContent = k ? (M[document.documentElement.lang] || M.en)[k] : '';
    out.className = '';
    if (k === 'fill' || k === 'err') {
      void out.offsetWidth;
      out.className = 'bad';
    }
  };
  const done = document.getElementById('f-ok');
  document.getElementById('f-new').onclick = () => {
    done.hidden = true;
    f.hidden = false;
    document.getElementById('f-name').focus();
  };
  f.onsubmit = async e => {
    e.preventDefault();
    if (!f.checkValidity()) {
      say('fill');
      f.querySelector(':invalid').focus();
      return;
    }
    const d = new FormData(f);
    b.disabled = true;
    b.classList.add('busy');
    say('wait');
    try {
      const r = await fetch('/api/contact', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: d,
        }),
        j = await r.json();
      if (!r.ok || !j.success) throw 0;
      f.reset();
      say('');
      f.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
      done.scrollIntoView({ block: 'center', behavior: 'smooth' });
    } catch (x) {
      say('err');
    }
    b.disabled = false;
    b.classList.remove('busy');
  };
}
