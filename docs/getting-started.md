# Getting Started

Follow these steps to set up and run the Multistore application locally.

## Prerequisites

- **Node.js:** Ensure you have the latest LTS version installed.
- **npm or yarn:** For package management.
- **Watchman (macOS):** Highly recommended for watching file changes.
- **Expo Go App:** Install this on your physical device for testing.
- **Android Studio / Xcode:** If you want to run on simulators/emulators.

## Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd multistore
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory (based on `.env.example` if available) and add your API base URLs and keys.

## Running the App

1. **Start the development server:**
   ```bash
   npm start
   ```

2. **Open the app:**
   - Scan the QR code with your **Expo Go** app (Android/iOS).
   - Press `a` for Android emulator.
   - Press `i` for iOS simulator.
   - Press `w` for web browser.

## Other Scripts

- `npm run lint`: Run ESLint to check for code quality issues.
- `npm test`: Run tests using Jest.
- `npm run reset-project`: Run a script to reset the project state (caution: this may delete local data).

## Troubleshooting

- If you encounter build issues, try clearing the caches:
  ```bash
   npx expo start -c
  ```
- Refer to the [Expo Documentation](https://docs.expo.dev/) for platform-specific troubleshooting.
