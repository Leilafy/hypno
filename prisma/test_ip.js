const https = require('https');

https.get('https://ip-ranges.amazonaws.com/ip-ranges.json', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log('Searching all matching prefixes...');
      
      const matches = json.ipv6_prefixes.filter(p => {
        return p.ipv6_prefix.toLowerCase().startsWith('2a05:d014:');
      });
      
      console.log('Matches:', JSON.stringify(matches, null, 2));
    } catch (e) {
      console.error('Parse error:', e);
    }
  });
}).on('error', err => {
  console.error('Fetch error:', err);
});
