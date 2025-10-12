module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        alias: {
          '@components': './src/components',
          '@screens': './src/screens',
          '@utils': './src/utils',
          '@assets': './src/assets',
          '@data': './src/data',
          '@storage': './src/storage',
          '@hooks': './src/hooks',
          '@myrealm': './src/realm',
          '@myservice': './src/services',
          '@services': './src/services',
        },
      },
    ],
    'react-native-reanimated/plugin'
  ],
};
