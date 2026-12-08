import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

class AppSettings {
  const AppSettings({this.locale, this.themeMode = ThemeMode.system});
  final Locale? locale; // null → follow device
  final ThemeMode themeMode;
  AppSettings copyWith({Locale? locale, bool clearLocale = false, ThemeMode? themeMode}) =>
      AppSettings(locale: clearLocale ? null : (locale ?? this.locale), themeMode: themeMode ?? this.themeMode);
}

final sharedPrefsProvider = Provider<SharedPreferences>((_) => throw UnimplementedError('overridden in main()'));

class SettingsNotifier extends Notifier<AppSettings> {
  static const _kLocale = 'locale';
  static const _kTheme = 'theme';

  @override
  AppSettings build() {
    final p = ref.read(sharedPrefsProvider);
    final code = p.getString(_kLocale);
    final theme = ThemeMode.values.firstWhere((m) => m.name == p.getString(_kTheme), orElse: () => ThemeMode.system);
    return AppSettings(locale: code == null ? null : Locale(code), themeMode: theme);
  }

  Future<void> setLocale(Locale? locale) async {
    final p = ref.read(sharedPrefsProvider);
    locale == null ? await p.remove(_kLocale) : await p.setString(_kLocale, locale.languageCode);
    state = state.copyWith(locale: locale, clearLocale: locale == null);
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    await ref.read(sharedPrefsProvider).setString(_kTheme, mode.name);
    state = state.copyWith(themeMode: mode);
  }
}

final settingsProvider = NotifierProvider<SettingsNotifier, AppSettings>(SettingsNotifier.new);
