import 'package:flutter_test/flutter_test.dart';
import 'package:polywa/core/calc/engine.dart';
import 'package:polywa/features/calculators/forms.dart';

void main() {
  test('parseNum accepts comma and dot decimals', () {
    expect(parseNum('1,5'), 1.5);
    expect(parseNum('1.5'), 1.5);
    expect(parseNum('1,000.5'), 1000.5);
    expect(parseNum(''), isNull);
    expect(parseNum('abc')!.isNaN, isTrue);
  });

  test('every mobile form fails cleanly on empty input', () {
    for (final f in mobileForms.values) {
      for (final m in f.modes ?? ['']) {
        expect(f.run(Map.of(f.defaults), m).result, isA<CalcFail>(), reason: '${f.key}/$m');
      }
    }
  });

  test('talc: 20 in 80 resin → 20 % of total, 25 phr', () {
    final r = mobileForms['talc']!.run({...mobileForms['talc']!.defaults, 'resinMass': '80', 'fillerMass': '20'}, 'analyse').result as CalcOk;
    final v = r.value as Map<String, dynamic>;
    expect(v['percentOfTotal'], closeTo(20, 1e-9));
    expect(v['phr'], closeTo(25, 1e-9));
  });
}
