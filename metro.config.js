const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Enable optimization for production builds
config.transformer = {
  ...config.transformer,
  minifierPath: 'metro-minify-terser',
  minifierConfig: {
    compress: {
      drop_console: true,
      drop_debugger: true,
      reduce_vars: true,
      reduce_funcs: true,
    },
    mangle: {
      toplevel: true,
    },
    output: {
      comments: false,
    },
  },
};

// Optimize resolver for better tree-shaking
config.resolver = {
  ...config.resolver,
  unstable_enablePackageExports: true,
  unstable_conditionNames: ['react-native', 'import'],
};

module.exports = config;

