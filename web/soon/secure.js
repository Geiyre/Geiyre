// Always use the secure address; the contact form only works there.
if (
  /^(www\.)?geiyre\.com$/.test(location.hostname) &&
  (location.protocol === 'http:' || location.hostname !== 'geiyre.com')
)
  location.replace('https://geiyre.com' + location.pathname + location.search + location.hash);
