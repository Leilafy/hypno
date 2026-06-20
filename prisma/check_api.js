const https = require('https');

console.log('Fetching Supabase project status...');
https.get('https://odxypiteipihbqucgnwj.supabase.co', (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log('Headers:', JSON.stringify(res.headers, null, 2));
  
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Body:', data);
  });
}).on('error', (err) => {
  console.error('API Fetch failed:', err.message);
});
