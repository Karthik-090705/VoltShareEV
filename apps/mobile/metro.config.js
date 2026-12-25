const { getDefaultConfig } = require('expo/metro-config');
const metroResolver = require('metro-resolver');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');
const mobileNodeModules = path.resolve(projectRoot, 'node_modules');

const config = getDefaultConfig(projectRoot);

// 1. Watch all files within the monorepo
config.watchFolders = [monorepoRoot];

// 2. Let Metro know where to resolve packages and in what order
config.resolver.nodeModulesPaths = [
  mobileNodeModules,
  path.resolve(monorepoRoot, 'node_modules'),
];

// 3. Fallback extraNodeModules mapping
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  'react-native': path.resolve(monorepoRoot, 'node_modules', 'react-native'),
  'react': path.resolve(mobileNodeModules, 'react'),
  'react-dom': path.resolve(mobileNodeModules, 'react-dom'),
};

// 4. Force strict single-instance resolution for react and react-dom across the monorepo
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Handle Node built-ins on web
  if (
    platform === 'web' &&
    (moduleName === 'crypto' ||
      moduleName === 'fs' ||
      moduleName === 'path' ||
      moduleName === 'stream' ||
      moduleName.startsWith('node:'))
  ) {
    return { type: 'empty' };
  }

  // Force strict single-instance resolution for react and react-dom across the monorepo
  if (
    moduleName === 'react' ||
    moduleName === 'react-dom' ||
    moduleName.startsWith('react/') ||
    moduleName.startsWith('react-dom/')
  ) {
    const pkg = moduleName.startsWith('react-dom') ? 'react-dom' : 'react';
    const sub = moduleName.replace(pkg, '');
    const targetDir = path.resolve(mobileNodeModules, pkg);
    if (!sub || sub === '/') {
      return {
        filePath: path.resolve(targetDir, 'index.js'),
        type: 'sourceFile',
      };
    }
    const resolvedPath = path.resolve(targetDir, '.' + (sub.endsWith('.js') ? sub : sub + '.js'));
    return {
      filePath: resolvedPath,
      type: 'sourceFile',
    };
  }

  // Fallback to default Metro resolver
  const nextContext = { ...context, resolveRequest: undefined };
  return metroResolver.resolve(nextContext, moduleName, platform);
};

module.exports = config;
