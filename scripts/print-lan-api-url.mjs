#!/usr/bin/env node
import os from 'node:os';

const nets = os.networkInterfaces();
const lines = [];
for (const name of Object.keys(nets)) {
  for (const addr of nets[name] ?? []) {
    const fam = addr.family;
    if (fam !== 'IPv4' && fam !== 4) continue;
    if (addr.internal) continue;
    lines.push({ name, ip: addr.address });
  }
}

if (lines.length === 0) {
  console.log('No non-loopback IPv4 addresses found.');
  process.exit(1);
}

console.log('Use the address on the same interface as your Wi‑Fi (often en0 on Mac).\n');
for (const { name, ip } of lines) {
  console.log(`EXPO_PUBLIC_API_LAN_URL=http://${ip}:3001  # ${name}`);
}
