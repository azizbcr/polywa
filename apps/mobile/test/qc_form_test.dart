import 'package:flutter_test/flutter_test.dart';
import 'package:polywa/core/recycling/qc_form.dart';

/// Mirrors apps/web/src/lib/recycling/qc-form.test.ts.
void main() {
  const slugs = ['mfi', 'moisture', 'ash'];

  test('empty form has today and one open entry per check', () {
    final f = QcForm(slugs, '2026-12-09');
    expect(f.header['date'], '2026-12-09');
    expect(f.checks.keys, slugs);
    expect(f.summarize(), (ok: 0, nok: 0, na: 0, open: 3));
  });

  test('restore keeps known checks, drops unknown, fixes bad values', () {
    final f = QcForm.restore({
      'supplier': 'ACME',
      'date': '',
      'checks': {
        'mfi': {'result': '12', 'verdict': 'ok', 'note': 'x'},
        'gone': {'result': '1', 'verdict': 'ok'},
        'ash': {'verdict': 'bogus'},
      },
      'decision': 'maybe',
      'notes': 5,
    }, slugs, '2026-12-09');
    expect(f.header['supplier'], 'ACME');
    expect(f.header['date'], '2026-12-09');
    expect(f.checks.keys, slugs);
    expect(f.checks['mfi']!.result, '12');
    expect(f.checks['ash']!.verdict, '');
    expect(f.decision, '');
    expect(f.notes, '');
    expect(f.summarize(), (ok: 1, nok: 0, na: 0, open: 2));
  });

  test('restore of garbage gives an empty form', () {
    expect(QcForm.restore('nope', slugs, 'd').checks.length, 3);
  });

  test('round-trips through toJson', () {
    final f = QcForm(slugs, 'd')
      ..decision = 'hold'
      ..notes = 'n';
    f.checks['moisture']!.verdict = 'nok';
    final g = QcForm.restore(f.toJson(), slugs, 'd');
    expect(g.decision, 'hold');
    expect(g.checks['moisture']!.verdict, 'nok');
  });

  test('text export lists header, checks, decision and disclaimer', () {
    final f = QcForm(slugs, 'd')..decision = 'accept';
    f.checks['mfi']!
      ..result = '12'
      ..verdict = 'ok';
    final t = f.toText(
      title: 'T',
      fieldLabel: (k) => k,
      checkName: (k) => k.toUpperCase(),
      verdictText: (v) => v,
      decisionLabel: 'Decision',
      decisionText: 'Accept',
      notesLabel: 'Notes',
      disclaimer: 'D',
    );
    expect(t, contains('- MFI | 12 | ok'));
    expect(t, contains('Decision: Accept'));
    expect(t.endsWith('D'), isTrue);
    expect(t, isNot(contains('Notes:')));
  });
}
