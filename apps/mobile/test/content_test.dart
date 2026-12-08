import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:polywa/core/content/content.dart';

/// Mirrors packages/content/test/features.test.ts so the Dart port of the recommender behaves the same.
void main() {
  final c = Content.fromJson(jsonDecode(File('assets/content/content.json').readAsStringSync()) as Map<String, dynamic>);

  test('content loads', () {
    expect(c.polymers.length, 32);
    expect(c.tips, isNotEmpty);
    expect(c.testMethods.every((m) => m.instrument.tr.isNotEmpty), isTrue);
  });

  test('parses the motivating Turkish request', () {
    expect(c.parseNeeds('Yüksek MFI’lı, darbe değeri iyi bir malzeme istiyorum'), ['high_flow', 'impact']);
    expect(c.parseNeeds('ŞEFFAF ve TOK'), ['impact', 'transparency']);
    expect(c.parseNeeds('stok durumu'), isEmpty);
    for (final q in c.examples) {
      expect(c.parseNeeds(q.en), isNotEmpty, reason: q.en);
      expect(c.parseNeeds(q.tr), isNotEmpty, reason: q.tr);
    }
  });

  test('groups full fits first', () {
    final r = c.recommend(['high_flow', 'impact']);
    expect(r.first.group, RecGroup.all);
    final all = r.where((x) => x.group == RecGroup.all).map((x) => x.slug).toList();
    expect(all, containsAll(['pp', 'abs', 'pc', 'ps']));
    expect(all, isNot(contains('ptfe')));
    for (var i = 1; i < r.length; i++) {
      expect(r[i - 1].group.index <= r[i].group.index, isTrue);
    }
    expect(c.recommend([]), isEmpty);
  });
}
