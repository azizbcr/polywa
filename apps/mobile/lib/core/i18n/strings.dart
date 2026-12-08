import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter/widgets.dart';

/// Looks up the shared Polywa catalogs (`assets/i18n/<locale>.json`, synced from packages/i18n)
/// by dotted key, e.g. `s('calc.items.talc.title')`. Falls back to English, then to the key.
class Strings {
  Strings(this.locale, this._map, this._fallback);

  final Locale locale;
  final Map<String, dynamic> _map;
  final Map<String, dynamic> _fallback;

  static const supported = [Locale('en'), Locale('tr')];

  static Future<Strings> load(Locale locale) async {
    Future<Map<String, dynamic>> read(String code) async =>
        jsonDecode(await rootBundle.loadString('assets/i18n/$code.json')) as Map<String, dynamic>;
    final en = await read('en');
    final code = supported.any((l) => l.languageCode == locale.languageCode) ? locale.languageCode : 'en';
    return Strings(Locale(code), code == 'en' ? en : await read(code), en);
  }

  static Strings of(BuildContext context) => Localizations.of<Strings>(context, Strings)!;

  String call(String key, [Map<String, Object>? args]) {
    Object? lookup(Map<String, dynamic> m) {
      Object? cur = m;
      for (final part in key.split('.')) {
        if (cur is Map<String, dynamic>) {
          cur = cur[part];
        } else {
          return null;
        }
      }
      return cur;
    }

    var s = (lookup(_map) ?? lookup(_fallback) ?? key).toString();
    args?.forEach((k, v) => s = s.replaceAll('{$k}', '$v'));
    return s;
  }
}

class StringsDelegate extends LocalizationsDelegate<Strings> {
  const StringsDelegate();
  @override
  bool isSupported(Locale locale) => Strings.supported.any((l) => l.languageCode == locale.languageCode);
  @override
  Future<Strings> load(Locale locale) => Strings.load(locale);
  @override
  bool shouldReload(StringsDelegate old) => false;
}

extension StringsX on BuildContext {
  Strings get s => Strings.of(this);
}
