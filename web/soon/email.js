{
  // Put together here so that address collectors do not find it in the page source.
  const a = document.getElementById('em'),
    x = ['geiyre', 'com'],
    m = ['mohamed', 'geiyre'].join('.') + String.fromCharCode(64) + x.join('.');
  a.href = 'mail' + 'to:' + m;
  a.append(m.split('@')[0], document.createElement('wbr'), '@' + m.split('@')[1]);
}
