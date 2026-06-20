const { Client } = require('pg');

const region = 'us-east-1'; // N. Virginia
const projectRef = 'nxvuemmoqsqckutxcaxa';
const password = 'djemrhan12A';

async function testConnection() {
  const connectionString = `postgresql://postgres.${projectRef}:${password}@aws-0-${region}.pooler.supabase.com:6543/postgres`;
  console.log(`Connecting to ${region} pooler at: ${connectionString.replace(password, '****')}...`);
  
  const client = new Client({ 
    connectionString, 
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000 // 15 seconds timeout
  });
  
  try {
    await client.connect();
    console.log('✅ SUCCESS! Connected successfully to Supabase!');
    await client.end();
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
  }
}

testConnection();
