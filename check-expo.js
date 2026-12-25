try {
  const pkg = require('./node_modules/expo-modules-core/package.json');
  console.log('expo-modules-core root version:', pkg.version);
  
  const emc = require('./node_modules/expo-modules-core');
  console.log('registerWebModule:', typeof emc.registerWebModule);
  console.log('exports keys:', Object.keys(emc).slice(0, 20).join(', '));
} catch(e) {
  console.error('Error:', e.message);
}

try {
  const pkg2 = require('./apps/mobile/node_modules/expo-modules-core/package.json');
  console.log('expo-modules-core mobile version:', pkg2.version);
} catch(e) {
  console.log('No expo-modules-core in apps/mobile/node_modules');
}

// Check the expo package version
try {
  const expoPkg = require('./node_modules/expo/package.json');
  console.log('expo version:', expoPkg.version);
} catch(e) {}
