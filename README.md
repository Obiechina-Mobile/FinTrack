# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Supabase setup

1. Create a Supabase project and enable email/password authentication.
2. Copy `.env.example` to `.env` in the project root.
3. Set `EXPO_PUBLIC_SUPABASE_URL` to the project URL and
   `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the project's publishable/anon client key.
   Never put a Supabase secret or service-role key in the mobile app.
4. Apply `supabase/migrations/202611300001_financial_records.sql` in the Supabase
   Dashboard SQL Editor, or link the project with the Supabase CLI and run
   `supabase db push`. This additive migration creates user-owned transaction,
   budget, savings-goal and goal-contribution tables, indexes, validation,
   timestamps and Row Level Security policies. It does not remove existing data.
5. In Supabase Auth URL configuration, allow the app callback URL
   `fintrack://auth/callback`. Expo Go creates a development URL instead; add the exact
   callback URL shown by the app/Expo development session while testing in Expo Go.
6. Restart Expo after changing `.env`:

   ```bash
   npx.cmd expo start --clear
   ```

On iOS and Android, Supabase sessions are persisted with Expo SecureStore. Profile
details and preferences are stored in the signed-in Supabase Auth user's metadata.
Email verification and password-reset links require the callback URL to be allowlisted
in Supabase Auth. A development or production build is recommended for stable
`fintrack://` email links.

Transactions, budgets, goals and goal contributions are stored in Supabase and are
restricted by RLS to their owning authenticated user. Dashboard totals and charts are
computed from those saved records. This app does not connect to banks: records are
entered by the user, and the dashboard balance is the net of recorded income and
expenses, not a verified bank balance. The former examples in
`src/data/sampleData.ts` are not used by the authenticated finance screens.

The finance screens require the migration above and the Supabase environment
configuration. If the configuration or schema is missing, the app displays the
database error instead of showing sample finance data or claiming a save succeeded.

## Get started

1. Install dependencies

   ```bash
   npm install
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

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
