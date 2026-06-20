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
  // Test direct IPv6 address
  await testPort('2a05:d014:128e:9500:f53:e80a:90dc:ae55', 5432);
}

run();
