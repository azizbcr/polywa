import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/i18n/strings.dart';
import '../../core/settings/settings.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = context.s;
    final settings = ref.watch(settingsProvider);
    final notifier = ref.read(settingsProvider.notifier);
    return Scaffold(
      appBar: AppBar(title: Text(s('nav.settings'))),
      body: ListView(children: [
        ListTile(title: Text(s('common.language'))),
        RadioGroupTile<String?>(
          value: settings.locale?.languageCode,
          options: {null: s('common.themeSystem'), 'en': 'English', 'tr': 'Türkçe'},
          onChanged: (v) => notifier.setLocale(v == null ? null : Locale(v)),
        ),
        const Divider(),
        ListTile(title: Text(s('common.theme'))),
        RadioGroupTile<ThemeMode>(
          value: settings.themeMode,
          options: {ThemeMode.system: s('common.themeSystem'), ThemeMode.light: s('common.themeLight'), ThemeMode.dark: s('common.themeDark')},
          onChanged: (v) => notifier.setThemeMode(v ?? ThemeMode.system),
        ),
      ]),
    );
  }
}

/// Simple single-choice list (avoids RadioListTile API churn across Flutter versions).
class RadioGroupTile<T> extends StatelessWidget {
  const RadioGroupTile({super.key, required this.value, required this.options, required this.onChanged});
  final T value;
  final Map<T, String> options;
  final ValueChanged<T?> onChanged;

  @override
  Widget build(BuildContext context) {
    return Column(children: [
      for (final e in options.entries)
        ListTile(
          title: Text(e.value),
          trailing: e.key == value ? Icon(Icons.check, color: Theme.of(context).colorScheme.primary) : null,
          onTap: () => onChanged(e.key),
        ),
    ]);
  }
}
