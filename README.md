# [LUX App](https://apps.apple.com/us/app/my-lux-market/id6738446545)

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

```bash
npm install
npm install -g eas-cli
```

```bash
yarn install
```

2. Start the app

```bash
npx expo start
```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Development

```bash
npm run start
```

### IOS Development
To fix the issue with app not connecting with iphone and or simulator

```bash
expo start --ios --tunnel
```

`.env` file setup

```
EXPO_PUBLIC_API_BASE_URL=https://luxapp.biz
EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE=
```

Encode WooCommerce consumer key and secret key in base64 for `EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE` value, format CK:CS.

## Build Production

```bash
# Check for misconfigurations and outdated dependencies
npx expo-doctor

# If multiple lock files are found (e.g., yarn.lock and package-lock.json), remove one:
rm package-lock.json  # or rm yarn.lock, depending on your package manager

# To see specific outdated packages and install compatible versions:
npx expo install --check
```

```bash
eas build --platform ios
```

```bash
eas submit --platform ios
```
