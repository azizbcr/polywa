import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:polywa/core/content/content.dart';
import 'package:polywa/core/i18n/strings.dart';
import 'package:polywa/features/materials/processing_sheets.dart';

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

/// Every polymer with processing values lays out on a small phone in Turkish, with its sources shown.
void main() {
  final c = Content.fromJson(_json('assets/content/content.json'));
  final en = _json('assets/i18n/en.json');
  final tr = _json('assets/i18n/tr.json');

  for (final e in c.processingData.entries) {
    testWidgets('processing values: ${e.key}', (tester) async {
      tester.view.physicalSize = const Size(360, 800);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      await tester.pumpWidget(MaterialApp(
        localizationsDelegates: [_Delegate(Strings(const Locale('tr'), tr, en)), DefaultMaterialLocalizations.delegate, DefaultWidgetsLocalizations.delegate],
        home: Scaffold(body: SingleChildScrollView(child: ProcessingSheets(e.value))),
      ));
      await tester.pump();
      expect(tester.takeException(), isNull);
      expect(find.text('İşleme değerleri'), findsOneWidget);
      for (final s in e.value.sheets) {
        expect(find.text(s.url), findsOneWidget);
      }
    });
  }
}
