# Lockin

Workouts, food and body progress in one installable web app, shared with the people you train with.

- **App:** Vite and Preact. Everything is saved on the phone first, then synced.
- **Data:** Supabase. Run `supabase/schema.sql`, then `supabase/storage.sql` in a new project, and put its address and publishable key in `src/config.js`.
- **Run it:** `npm install`, then `npm run assets` once, then `npm run dev`.
- **Food photos:** listed in `data/photos.json` and `data/wiki-photos.txt`. The "Food photos" action downloads them and records their credits.

## Credits

Exercise data by [RepDB](https://repdb.co). Dish nutrition from the Indian Nutrient Databank. Packaged foods from Open Food Facts. Muscle map from react-native-body-highlighter (MIT). Icons by Hugeicons (MIT). Food photos from Wikimedia Commons, credited in the app and in `src/data/credits.json`.
