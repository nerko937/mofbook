# Mofbook

## App demo

https://github.com/user-attachments/assets/38e7968f-641b-403b-ae7a-64a018a85761

## App description

Mofbook is a todo and reminders app that works fully offline. It needs no account, no server, and no internet connection. All your data is stored on the device.

Keep your lists organized, group tasks with colored sections, and stay on track with daily reminders. You can back up your data through export and import.

## Reminders

Reminders repeat daily and send follow-up notifications until you act on them. You can accept a reminder or snooze it from the notification.

## Known limitations

- Tested only on Android. Since iOS hasn't been tested, some features might not work there.
- Todo items can't be copied or edited.
- Reordering the todo list isn't obvious. You have to press and hold an item for a moment to start moving it.
- Follow-up notifications stack up in the notification shade instead of replacing each other.
- A reminder can't be accepted before it triggers.
- If you accidentally dismiss a reminder notification, you have to wait for the next follow-up to accept it.
- Checked items aren't saved, so leaving the screen discards them.

## Tech stack

Expo and Expo Router, NativeWind, Drizzle ORM with expo-sqlite, and expo-notifications.

## Getting started

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Get a development build of the app on your device. Either install one you already have, or create a new one with EAS:

   ```bash
   pnpm dlx eas-cli@latest build --profile development --platform android
   ```

   You only need a new build when native dependencies change. Local builds with `pnpm android` or `pnpm ios` also work.

3. Start the dev server, then open the app from the development build:

   ```bash
   pnpm start
   ```

Expo Go is not supported because the app uses native modules.

## Commands

| Command              | Description                                          |
| -------------------- | ---------------------------------------------------- |
| `pnpm start`         | Start the Expo dev server                            |
| `pnpm android`       | Build and run a local Android development build      |
| `pnpm ios`           | Build and run a local iOS development build          |
| `pnpm lint`          | Lint `src` and `__tests__`                           |
| `pnpm lint:fix`      | Lint `src` and `__tests__` and fix what can be fixed |
| `pnpm typecheck`     | Type check with TypeScript                           |
| `pnpm test`          | Run the test suite once                              |
| `pnpm test:watch`    | Run the test suite in watch mode                     |
| `pnpm test:ci`       | Run the test suite once, as CI does                  |
| `pnpm check-and-fix` | Run `lint:fix`, `typecheck`, and `test:ci` in order  |

