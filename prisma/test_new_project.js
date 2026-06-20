const { Client } = require('pg');

const region = 'eu-central-1';
const projectRef = 'nxvuemmoqsqckutxcaxa';

async function testWithPassword(password) {
  const connectionString = `postgresql://postgres.${projectRef}:${password}@aws-0-${region}.pooler.supabase.com:6543/postgres`;
  const client = new Client({ 
    connectionString, 
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 5000 
  });
  
  try {
    console.log(`Testing with password: "${password}"...`);
    await client.connect();
    console.log(`✅ SUCCESS: Connected to region ${region} using password: "${password}"`);
    await client.end();
    return true;
  } catch (err) {
    console.log(`❌ FAILED with password "${password}": ${err.message}`);
    return false;
  }
}

async function run() {
  const ok1 = await testWithPassword('djemrhan12A');
  const ok2 = await testWithPassword('[djemrhan12A]');
  console.log('Results:', { withoutBrackets: ok1, withBrackets: ok2 });
}

run();
