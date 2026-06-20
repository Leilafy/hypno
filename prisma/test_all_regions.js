const { Client } = require('pg');

const regions = [
  'eu-central-1', // Frankfurt
  'eu-west-1',    // Ireland
  'eu-west-2',    // London
  'eu-west-3',    // Paris
  'eu-north-1',   // Stockholm
  'us-east-1',    // N. Virginia
  'us-east-2',    // Ohio
  'us-west-1',    // N. California
  'us-west-2',    // Oregon
  'ap-southeast-1',// Singapore
  'ap-southeast-2',// Sydney
  'ap-northeast-1',// Tokyo
  'ap-northeast-2',// Seoul
  'ap-south-1',   // Mumbai
  'ca-central-1', // Canada Central
  'sa-east-1'     // São Paulo
];

async function testRegion(region) {
  const connectionString = `postgresql://postgres.nxvuemmoqsqckutxcaxa:djemrhan12A@aws-0-${region}.pooler.supabase.com:6543/postgres`;
  const client = new Client({ 
    connectionString, 
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 3000 
  });
  
  try {
    await client.connect();
    console.log(`✅ SUCCESS: Connected to region: ${region}`);
    await client.end();
    return true;
  } catch (err) {
    console.log(`ℹ️ Region: ${region} -> Response: "${err.message}"`);
    return false;
  }
}

async function run() {
  console.log('Testing connection to all Supabase pooler regions...');
  for (const region of regions) {
    await testRegion(region);
  }
  console.log('Done testing.');
}

run();
