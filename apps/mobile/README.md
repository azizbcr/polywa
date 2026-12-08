# Polywa mobile (Flutter)

Riverpod + GoRouter, Material 3 themed from `packages/design-tokens`, strings from `packages/i18n`.

```bash
# from repo root, after editing tokens or messages
pnpm tokens && pnpm i18n:mobile

cd apps/mobile
flutter create . --platforms=android,ios --org com.polywa   # first time only: generates android/ and ios/
flutter pub get
flutter test                      # includes the shared calculator vectors
cp env/example.json env/dev.json  # fill SUPABASE_URL + ANON key (never service keys)
flutter run --dart-define-from-file=env/dev.json
```

Status: code written in the Phase 0 milestone but **not yet compiled** — the build machine had no
Flutter SDK. First local run should be `flutter analyze && flutter test`.
