import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:polywa/core/content/content.dart';

/// Mirrors packages/content/test/features.test.ts so the Dart port of the recommender behaves the same.
void main() {
  final c = Content.fromJson(jsonDecode(File('assets/content/content.json').readAsStringSync()) as Map<String, dynamic>);

  test('content loads', () {
    expect(c.polymers.length, 257);
    expect(c.tips, isNotEmpty);
    expect(c.testMethods.every((m) => m.instrument.tr.isNotEmpty), isTrue);
  });

  test('process defects load and point to known processes and tests', () {
    expect(c.defects.where((d) => d.process == 'injection-molding'), isNotEmpty);
    expect(c.defects.where((d) => d.process == 'extrusion'), isNotEmpty);
    final procs = c.processes.map((p) => p.slug).toSet();
    for (final d in c.defects) {
      expect(procs, contains(d.process));
      expect(d.causes.tr.length, d.causes.en.length);
      for (final t in d.relatedTests) {
        expect(c.testMethod(t), isNotNull, reason: '${d.slug} -> $t');
      }
    }
  });

  test('processing values load with their source', () {
    expect(c.processingData.keys, containsAll(['pp', 'pa6', 'pc', 'epoxy']));
    for (final e in c.processingData.entries) {
      expect(c.polymer(e.key), isNotNull, reason: e.key);
      for (final s in e.value.sheets) {
        expect(s.url, startsWith('https://'));
      }
    }
    final pc = c.processingData['pc']!.sheets.first;
    expect(pc.melt!.text((n) => '$n'), '280 – 320');
    expect(pc.moisture!.text((n) => '$n'), '≤ 0.02');
  });

  test('thermoplastics carry a morphology', () {
    for (final p in c.polymers.where((p) => p.structureClass == 'thermoplastic')) {
      expect(['amorphous', 'semi_crystalline', 'variable'], contains(p.morphology), reason: p.slug);
    }
  });

  test('MFI shift guide loads with both directions and known tests', () {
    expect(c.mfiShifts, isNotEmpty);
    expect(c.mfiRules.tr.length, c.mfiRules.en.length);
    for (final g in c.mfiShifts) {
      expect(g.up.en, isNotEmpty);
      expect(g.down.tr.length, g.down.en.length);
      for (final t in g.relatedTests) {
        expect(c.testMethod(t), isNotNull, reason: '${g.slug} -> $t');
      }
    }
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
    // MFI is a grade property: matches come through suitable grades, not unconditionally.
    expect(r.first.group, RecGroup.grades);
    final viaGrades = r.where((x) => x.group == RecGroup.grades).map((x) => x.slug).toList();
    expect(viaGrades, containsAll(['pp', 'abs', 'pc', 'ps']));
    expect(viaGrades, isNot(contains('ptfe')));
    final all = c.recommend(['impact', 'transparency']).where((x) => x.group == RecGroup.all).map((x) => x.slug).toList();
    expect(all, containsAll(['pc', 'petg']));
    for (var i = 1; i < r.length; i++) {
      expect(r[i - 1].group.index <= r[i].group.index, isTrue);
    }
    expect(c.recommend([]), isEmpty);
  });

  test('heat + transparent + food contact: PSU first via grades, PLA a conflict', () {
    final r = c.recommend(['heat', 'transparency', 'food_contact']);
    expect(r.first.slug, 'psu');
    expect(r.first.group, RecGroup.grades);
    expect(r.firstWhere((x) => x.slug == 'pla').group, RecGroup.conflict);
  });

  test('unmatched words', () {
    expect(c.unmatchedWords('Darbeye dayanıklı ve şeffaf bir malzeme'), isEmpty);
    expect(c.unmatchedWords('şeffaf ve kokusuz bir parça'), ['kokusuz']);
    expect(c.unmatchedWords('geri dönüştürülebilir'), isEmpty);
    expect(c.unmatchedWords('Dişli için, tercihen ucuz'), isEmpty);
  });

  test('application words, nice-to-have and "not needed" clauses', () {
    final gear = c.parseQuery('Dişli için, tercihen ucuz');
    expect(gear.needs, containsAll(['wear', 'stiffness', 'dimensional', 'low_cost']));
    expect(gear.nice, ['low_cost']);
    expect(gear.terms.firstWhere((t) => t.need == 'wear').via, 'gear');
    final skip = c.parseQuery('şeffaf olmasına gerek yok ama ısıya dayanıklı ve tok');
    expect(skip.needs, ['impact', 'heat']);
    expect(skip.skipped, ['transparency']);
    expect(c.parseQuery('food contact').needs, ['food_contact']);
    expect(c.parseQuery('yağda şişmesin').needs, ['oil_fuel']);
  });

  test('chemical needs read from text and fit from the resistance tables (same as packages/content)', () {
    final q = c.parseQuery('motor altı, asetona dayanıklı, benzin');
    expect(q.needs, containsAll(['chem:acetone', 'chem:petrol']));
    expect(q.terms.firstWhere((t) => t.need == 'chem:acetone').via, 'chemical');
    expect(c.parseQuery('çamaşır suyu').needs, contains('chem:sodium-hypochlorite'));
    expect(c.parseQuery('kurutmasız').needs, ['no_drying']);
    expect(c.fitFor('ptfe', 'chem:acetone'), Fit.strong);
    expect(c.chemFit('ptfe', 'chem:acetone')!.rows, isNotEmpty);
    expect(c.needLabel('chem:acetone').tr, 'Aseton dayanımı');
    expect(c.recommend(['chem:acetone']).first.fits['chem:acetone'], Fit.strong);
  });

  test('nice-to-have needs order results but never decide the group', () {
    RecGroup? g(List<RecResult> r, String s) => r.where((x) => x.slug == s).firstOrNull?.group;
    expect(g(c.recommend(['transparency', 'low_cost'], nice: ['low_cost']), 'pc'), RecGroup.all);
    expect(g(c.recommend(['transparency', 'low_cost']), 'pc'), isNot(RecGroup.all));
  });

  test('every polymer has reasons and trade-offs skip lines already shown', () {
    for (final p in c.polymers) {
      expect(c.fitReasons[p.slug]?['high_flow'], isNotNull, reason: p.slug);
    }
    expect(c.fitReasons['pp']!['impact']!.hintSee, 'pp-b');
    final shown = c.fitReasons['pc']!['impact']!.why.map((w) => w.en);
    for (final t in c.tradeOffs('pc', ['impact'])) {
      expect(shown, isNot(contains(t.en)));
    }
  });
}
