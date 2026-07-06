# Wi-Fi & BLE SOS Band Application

A React Native emergency alert application that interfaces with hardware via Bluetooth Low Energy (BLE) and Wi-Fi to send location-based SOS notifications.

## Tech Stack

* Frontend: React Native, Expo
* Backend: Firebase (Firestore)
* Hardware: ESP32

## How Connections Work

### Bluetooth Low Energy (BLE)

1. The hardware broadcasts a specific Service UUID (0000feed-0000-1000-8000-00805f9b34fb) and Characteristic UUID (0000beef-0000-1000-8000-00805f9b34fb).
2. The mobile application scans for the device named "SOS Band" and establishes a connection.
3. The app continuously monitors the characteristic.
4. When the physical hardware button is pressed, the hardware updates the BLE characteristic value.
5. The application detects the state change, retrieves the current GPS coordinates, and writes the SOS payload to the Firebase `alerts` collection.

### Wi-Fi Integration

1. The hardware is configured to connect to the user's mobile Wi-Fi hotspot.
2. The hardware stores the user's unique Firebase ID.
3. Upon a button press, the hardware makes a direct network request to Firebase, writing to a dedicated `triggers` collection.
4. The mobile application maintains a real-time Firestore listener on the `triggers` collection. When a trigger matching the user's ID appears, the app automatically executes the SOS sequence.

## Role of nRF Connect

nRF Connect is utilized strictly for hardware debugging and protocol validation during development. It allows developers to:

* Verify the hardware is actively broadcasting the correct BLE Service and Characteristic UUIDs.
* Monitor connection stability and signal strength (RSSI).
* Manually read or write hexadecimal values to the characteristic to simulate a physical button press without requiring the full mobile application interface.

## Firebase Setup

1. Create a Firebase project in the Firebase Console.
2. Enable **Firestore Database** in test mode or with appropriate security rules.
3. Register a **Web App** in project settings to generate your API keys. Add these to your `.env` file.
4. Register an **Android App** (ensure the package name matches `app.json`, e.g., `com.scorchingsun.wifisosapp`).
5. Download the `google-services.json` file and place it in the root directory of the project.

## Local Setup Instructions

1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Rename `.env.sample` to `.env` and populate it with your Firebase configuration keys.
4. Run `npx expo start --clear` to start the Metro bundler.

## Expo (EAS) Build Instructions

1. Install EAS CLI globally: `npm install -g eas-cli`
2. Log in to your Expo account: `eas login`
3. Initialize the project for EAS: `eas build:configure`
4. Build the Android APK: `eas build --platform android --profile production`
5. Download and install the generated APK on your Android device.