{
  // AI assistant. The ready questions are answered here; other questions go to the Worker at /api/chat.
  const T = {
    en: {
      hi: 'Hi! I am an AI assistant, not Geiyre himself. What would you like to know?',
      ph: 'Write a question …',
      err: 'I cannot answer that right now. Please use the contact form, and Geiyre will reply by email.',
      q: [
        [
          'What does Geiyre do?',
          'Geiyre is a senior project manager for water and wastewater. He leads projects from A to Z: need, design, tender, construction, handover and final settlement.',
        ],
        [
          'What is his education?',
          'He has a bachelor in engineering, process technology, from UiT The Arctic University of Norway, with a focus on process and gas technology.',
        ],
        [
          'What is pipe pulling?',
          'Pipe pulling is a method where a new pipe is pulled into place underground. Less of the ground has to be dug up, so there is less disturbance for roads and neighbours.',
        ],
        [
          'How do I contact him?',
          'Open Contact in the menu and send a message in the form. Geiyre replies by email.',
        ],
      ],
    },
    no: {
      hi: 'Hei! Jeg er en AI-assistent, ikke Geiyre selv. Hva lurer du på?',
      ph: 'Skriv et spørsmål …',
      err: 'Det kan jeg ikke svare på akkurat nå. Bruk kontaktskjemaet, så svarer Geiyre på e-post.',
      q: [
        [
          'Hva jobber Geiyre med?',
          'Geiyre er senior prosjektleder for vann og avløp. Han leder prosjekter fra A til Å: behov, prosjektering, konkurranse, bygging, overtakelse og sluttoppgjør.',
        ],
        [
          'Hvilken utdanning har han?',
          'Han har bachelor i ingeniørfag, prosessteknologi, fra UiT Norges arktiske universitet, med vekt på prosess- og gassteknologi.',
        ],
        [
          'Hva er rørtrekking?',
          'Rørtrekking er en metode der et nytt rør trekkes på plass under bakken. Da må mindre av terrenget graves opp, og det blir mindre ulempe for vei og naboer.',
        ],
        [
          'Hvordan kontakter jeg ham?',
          'Åpne Kontakt i menyen og send en melding i skjemaet. Geiyre svarer på e-post.',
        ],
      ],
    },
    so: {
      hi: 'Salaan! Waxaan ahay kaaliye AI, ma ihi Geiyre laftiisa. Maxaad rabtaa inaad ogaato?',
      ph: 'Qor su’aal …',
      err: 'Hadda kama jawaabi karo. Fadlan isticmaal foomka xiriirka, Geiyre iimayl ayuu kuugu soo jawaabi doonaa.',
      q: [
        [
          'Maxuu Geiyre qabtaa?',
          'Geiyre waa maamulaha sare ee mashaariicda biyaha iyo bullaacadaha. Wuxuu hoggaamiyaa mashaariicda bilow ilaa dhammaad.',
        ],
        [
          'Waa maxay waxbarashadiisu?',
          'Wuxuu haystaa shahaadada Bachelor ee injineernimada, teknoolojiyadda hab-socodka, oo uu ka qaatay UiT, Jaamacadda Arktiga ee Norway.',
        ],
        [
          'Waa maxay jiidista dhuumaha?',
          'Waa hab dhuun cusub dhulka hoostiisa loogu jiido. Dhul yar uun baa la qodaa, dadka deggan iyo waddadana dhib yar baa gaara.',
        ],
        [
          'Sideen ula xiriiri karaa?',
          'Fur Xiriir oo ku yaal liiska, kadibna fariin ku dir foomka. Geiyre iimayl ayuu kuugu soo jawaabaa.',
        ],
      ],
    },
  };
  const $ = i => document.getElementById(i),
    box = $('cl'),
    pan = $('cp'),
    btn = $('cb'),
    inp = $('ci'),
    lng = () => T[document.documentElement.lang] || T.en;
  let hist = [],
    busy = false,
    begun = false;
  const say = (t, c) => {
    const p = document.createElement('p');
    p.className = c;
    p.textContent = t;
    box.append(p);
    box.scrollTop = box.scrollHeight;
    return p;
  };
  const chips = () => {
    inp.placeholder = lng().ph;
    $('cq').replaceChildren(
      ...(begun ? [] : lng().q).map(([q, a]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = q;
        b.onclick = () => {
          if (busy) return;
          begun = true;
          say(q, 'u');
          say(a, 'a');
          hist.push({ role: 'user', content: q }, { role: 'assistant', content: a });
          $('cq').replaceChildren();
          inp.focus({ preventScroll: true });
        };
        return b;
      }),
    );
  };
  const start = () => {
    box.replaceChildren();
    hist = [];
    begun = false;
    say(lng().hi, 'a');
    chips();
  };
  const open = o => {
    pan.hidden = !o;
    btn.setAttribute('aria-expanded', o);
    if (o) {
      if (!box.children.length) start();
      if (matchMedia('(min-width:700px)').matches) inp.focus();
    } else btn.focus({ preventScroll: true });
  };
  btn.onclick = () => open(pan.hidden);
  $('cx').onclick = () => open(false);
  pan.addEventListener('keydown', e => {
    if (e.key === 'Escape') open(false);
  });
  new MutationObserver(() => {
    if (box.children.length) start();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  $('cf').onsubmit = async e => {
    e.preventDefault();
    const q = inp.value.trim();
    if (!q || busy) return;
    busy = true;
    begun = true;
    chips();
    inp.value = '';
    $('cs').disabled = true;
    say(q, 'u');
    hist.push({ role: 'user', content: q });
    const w = say('', 'a dots'),
      h = hist;
    let a = '';
    try {
      const r = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lang: document.documentElement.lang, messages: hist.slice(-7) }),
          signal: AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined,
        }),
        j = await r.json();
      if (r.ok && j.success) a = String(j.answer || '');
    } catch (x) {}
    w.className = 'a';
    w.textContent = a || lng().err;
    if (h === hist) {
      if (a) hist.push({ role: 'assistant', content: a });
      else hist.pop();
    }
    box.scrollTop = box.scrollHeight;
    busy = false;
    $('cs').disabled = false;
  };
}
