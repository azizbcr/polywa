import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:polywa/core/content/content.dart';
import 'package:polywa/features/search/search_screen.dart';

/// Mirrors the 'polymer search' cases in packages/content/test/features.test.ts.
void main() {
  final c = Content.fromJson(jsonDecode(File('assets/content/content.json').readAsStringSync()) as Map<String, dynamic>);
  List<String> find(String q) => c.polymers.where((p) => matchesSearch(q, c.polymerSearchText(p.slug))).map((p) => p.slug).toList();

  test('finds polymers by everyday names in both languages', () {
    expect(find('naylon'), ['pa6', 'pa66']);
    expect(find('Nylon'), ['pa6', 'pa66']);
    expect(find('pleksi'), ['pmma']);
    expect(find('teflon'), ['ptfe', 'fep', 'pfa']); // Teflon is also a trade name for FEP and PFA
    expect(find('polycarbonate').first, 'pc'); // PC blends match too
    expect(find('polikarbonat').first, 'pc');
  });

  test('finds polymers and brands by trade name', () {
    expect(matchesSearch('ultramid', c.polymerSearchText('pa66')), isTrue);
    expect(c.tradeNamesFor('pc').map((t) => t.name), contains('Makrolon'));
    expect(c.tradeNames.length, greaterThan(50));
  });

  test('ignores Turkish letters, case and spaces', () {
    expect(foldSearch('POLİSÜLFON'), 'polisulfon');
    expect(find('POLİSÜLFON'), ['psu']);
    expect(find('pa 66'), contains('pa66'));
    expect(find('kaucuk'), containsAll(['epdm', 'nbr', 'sbr', 'nr', 'vmq']));
  });

  test('global index groups results by kind, prefix matches first', () {
    final entries = buildSearchIndex(c, 'tr', (k) => k, (k) => '');
    final groups = searchGroups(entries, 'mfi');
    expect(groups.map((g) => g.key), contains('test'));
    expect(searchGroups(entries, ''), isEmpty);
    final poly = searchGroups(entries, 'pa').firstWhere((g) => g.key == 'polymer').value;
    expect(poly.first.title.startsWith('PA'), isTrue);
  });
}
