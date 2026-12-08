// Runs the SAME vectors as packages/calc (TypeScript) against the Dart engine.
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:polywa/core/calc/engine.dart';

Object? pick(Object? obj, String path) {
  if (path.isEmpty) return obj;
  Object? cur = obj;
  for (final k in path.split('.')) {
    if (cur is List) {
      cur = cur[int.parse(k)];
    } else if (cur is Map) {
      cur = cur[k];
    } else {
      return null;
    }
  }
  return cur;
}

void main() {
  final file = File('../../packages/calc/vectors/vectors.json');
  final data = jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;
  final tol = (data['tolerance'] as num).toDouble();

  group('shared calculator vectors', () {
    for (final c in (data['cases'] as List).cast<Map<String, dynamic>>()) {
      test(c['name'] as String, () {
        final fn = engine[c['fn']];
        expect(fn, isNotNull, reason: 'engine function ${c['fn']}');
        final r = fn!(c['input'] as Map<String, dynamic>);
        if (c['error'] != null) {
          expect(r, isA<CalcFail>());
          expect((r as CalcFail).errors.map((e) => e.code), contains(c['error']));
          return;
        }
        expect(r, isA<CalcOk>(), reason: r is CalcFail ? r.errors.toString() : null);
        final ok = r as CalcOk;
        (c['expect'] as Map<String, dynamic>).forEach((path, want) {
          final got = (pick(ok.value, path) as num).toDouble();
          final w = (want as num).toDouble();
          expect((got - w).abs() <= tol * (w.abs() > 1 ? w.abs() : 1), isTrue, reason: '$path: got $got, want $w');
        });
      });
    }
  });

  test('percent of total vs phr differ for the same resin mass', () {
    final a = fillerForTarget({'target': 20, 'basis': 'percent_of_total', 'known': {'kind': 'resin', 'mass': 80}}) as CalcOk;
    final b = fillerForTarget({'target': 20, 'basis': 'phr', 'known': {'kind': 'resin', 'mass': 80}}) as CalcOk;
    expect(((a.value as Map)['fillerMass'] as double), closeTo(20, 1e-9));
    expect(((b.value as Map)['fillerMass'] as double), closeTo(16, 1e-9));
  });
}
