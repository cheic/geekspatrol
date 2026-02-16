import bcrypt from 'bcryptjs';

const password = process.argv[2];

if (!password) {
  console.error('Usage: node scripts/hash-password.js <password>');
  process.exit(1);
}

async function hash() {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  console.log(`Password: ${password}`);
  console.log(`Hash: ${hash}`);
  console.log('\nRun this SQL to update your admin user:');
  console.log(`UPDATE admins SET password_hash = '${hash}' WHERE email = 'YOUR_EMAIL';`);
}

hash();
