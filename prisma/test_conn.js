const net = require('net');

function testPort(host, port) {
  return new Promise((resolve) => {
    console.log(`Connecting to ${host}:${port}...`);
    const socket = net.createConnection({ host, port, timeout: 5000 });
    
    socket.on('connect', () => {
      console.log(`✅ Success: Reachable ${host}:${port}`);
      socket.destroy();
      resolve(true);
    });
    
    socket.on('error', (err) => {
      console.log(`❌ Error: Unreachable ${host}:${port} - ${err.message}`);
      resolve(false);
    });
    
    socket.on('timeout', () => {
      console.log(`❌ Timeout: ${host}:${port}`);
      socket.destroy();
      resolve(false);
    });
  });
}

async function run() {
  await testPort('db.odxypiteipihbqucgnwj.supabase.co', 5432);
  await testPort('aws-0-eu-central-1.pooler.supabase.com', 6543);
  await testPort('aws-0-eu-central-1.pooler.supabase.com', 5432);
}

run();
