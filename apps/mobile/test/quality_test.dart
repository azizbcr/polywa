import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:polywa/core/content/content.dart';
import 'package:polywa/core/i18n/strings.dart';
import 'package:polywa/features/quality/quality_screens.dart';

class _Delegate extends LocalizationsDelegate<Strings> {
  const _Delegate(this.s);
  final Strings s;
  @override
  bool isSupported(Locale locale) => true;
  @override
  Future<Strings> load(Locale locale) => SynchronousFuture(s);
  @override
  bool shouldReload(_Delegate old) => false;
}

Map<String, dynamic> _json(String p) => jsonDecode(File(p).readAsStringSync()) as Map<String, dynamic>;

void main() {
  final c = Content.fromJson(_json('assets/content/content.json'));
  final en = _json('assets/i18n/en.json');
  final tr = _json('assets/i18n/tr.json');

  test('quality content loads and links resolve', () {
    final q = c.quality!;
    expect(q.standards.length, greaterThanOrEqualTo(10));
    expect(q.tools.length, greaterThanOrEqualTo(16));
    expect(q.cases, isNotEmpty);
    for (final t in q.tools) {
      for (final k in t.sources) {
        expect(q.sources[k], isNotNull, reason: '${t.slug} -> $k');
      }
      for (final k in t.cases) {
        expect(q.caseBySlug(k), isNotNull, reason: '${t.slug} -> $k');
      }
    }
    expect(c.glossary.where((g) => g.category == 'quality').length, greaterThanOrEqualTo(60));
  });

  Future<void> pump(WidgetTester tester, Widget screen, String locale) async {
    tester.view.physicalSize = const Size(1170, 2532);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);
    final s = Strings(Locale(locale), locale == 'tr' ? tr : en, en);
    await tester.pumpWidget(ProviderScope(
      overrides: [contentProvider.overrideWith((ref) async => c)],
      child: MaterialApp(
        theme: ThemeData(brightness: Brightness.dark),
        locale: Locale(locale),
        localizationsDelegates: [_Delegate(s), DefaultMaterialLocalizations.delegate, DefaultWidgetsLocalizations.delegate],
        home: screen,
      ),
    ));
    await tester.pump();
    await tester.pump(const Duration(seconds: 1));
    // Scroll through the whole page so every section builds.
    final list = find.byType(Scrollable).first;
    for (var i = 0; i < 40; i++) {
      await tester.drag(list, const Offset(0, -700));
      await tester.pump(const Duration(milliseconds: 200));
    }
    expect(tester.takeException(), isNull);
  }

  testWidgets('hub renders (tr)', (t) => pump(t, const QualityScreen(), 'tr'));
  testWidgets('hub renders (en)', (t) => pump(t, const QualityScreen(), 'en'));
  for (final t in c.quality!.tools) {
    testWidgets('tool ${t.slug}', (tester) => pump(tester, QualityDetailScreen(slug: t.slug), 'tr'));
  }
  for (final st in c.quality!.standards) {
    testWidgets('standard ${st.slug}', (tester) => pump(tester, QualityDetailScreen(slug: st.slug), 'en'));
  }
  for (final k in c.quality!.cases) {
    testWidgets('case ${k.slug}', (tester) => pump(tester, QualityCaseScreen(slug: k.slug), 'tr'));
  }
}
