import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:polywa/features/common/anim/extrusion_scene.dart';
import 'package:polywa/features/common/anim/moulding_scene.dart';
import 'package:polywa/features/common/anim/scene.dart';
import 'package:polywa/features/common/anim/figures.dart';
import 'package:polywa/features/common/anim/machines.dart';
import 'package:polywa/features/common/anim/market_scenes.dart' show marketArtFor;
import 'package:polywa/features/common/anim/recycling_line.dart';
import 'package:polywa/features/common/anim/svg_path.dart';
import 'package:polywa/features/common/anim/test_scene.dart';

void main() {
  test('svgPath parses relative and smooth commands', () {
    final b = svgPath('M10 10h20v10q5 5 0 10t0 10H10z').getBounds();
    expect(b.left, 10);
    expect(b.right, 35); // getBounds includes control points
    expect(b.bottom, 40);
  });

  test('svgPath draws arcs', () {
    final b = svgPath('M0 0A10 10 0 0 0 20 0').getBounds();
    expect(b.right, closeTo(20, .01));
    expect(b.bottom, closeTo(10, .5));
  });

  test('kf interpolates and holds', () {
    const s = [(0.0, 0.0), (10.0, 0.0), (20.0, 1.0)];
    expect(kf(5, s), 0);
    expect(kf(15, s), closeTo(.5, .01));
    expect(kf(90, s), 1);
  });

  test('every moulding scene paints a whole cycle', () {
    for (final v in MouldingScene.variants) {
      final sc = MouldingScene(v, tag: 'Tag', pressure: 'Pressure');
      for (var t = 0.0; t < 1; t += 0.05) {
        final rec = ui.PictureRecorder();
        ScenePainter(sc, t).paint(Canvas(rec), const Size(320, 150));
        rec.endRecording();
      }
    }
  });

  test('every extrusion scene paints a whole cycle', () {
    for (final v in ExtrusionScene.variants) {
      final sc = ExtrusionScene(v, tag: 'Tag', pressure: 'Pressure', cue: 'Cue');
      for (var t = 0.0; t < 1; t += 0.05) {
        final rec = ui.PictureRecorder();
        ScenePainter(sc, t).paint(Canvas(rec), const Size(320, 130));
        rec.endRecording();
      }
    }
  });

  test('every test scene paints a whole cycle', () {
    for (final v in TestScene.tests) {
      final sc = TestScene(v, (k) => k);
      expect(sc.stepStarts.length, 4);
      for (var t = 0.0; t < 1; t += 0.05) {
        final rec = ui.PictureRecorder();
        ScenePainter(sc, t).paint(Canvas(rec), const Size(320, 150));
        rec.endRecording();
      }
    }
  });

  test('machine scenes paint a whole cycle with their spots', () {
    for (final slug in const ['injection-molding', 'extrusion', 'twin-screw-compounding', 'blow-molding', 'thermoforming', 'rotational-molding', 'compression-molding', 'transfer-molding', 'composite-processing', 'recycling']) {
      final m = slug == 'recycling' ? const RecyclingLineScene() : machineFor(slug, const ['a', 'b', 'c', 'd', 'e', 'f'])!;
      expect(m.stepStarts.length, m.windows.length);
      for (var t = 0.0; t < 1; t += 0.05) {
        final rec = ui.PictureRecorder();
        final c = Canvas(rec);
        m.paint(c, t);
        m.paintSpots(c, m.spots.keys.toList(), m.spots.keys.first, t * m.cycle.inSeconds);
        rec.endRecording();
      }
    }
  });

  test('market scenes paint and have a dot for every part', () {
    final json = jsonDecode(File('assets/content/content.json').readAsStringSync()) as Map<String, dynamic>;
    final scenes = json['marketScenes'] as Map<String, dynamic>;
    var drawn = 0;
    for (final MapEntry(:key, :value) in scenes.entries) {
      final art = marketArtFor(key);
      if (art == null) continue;
      drawn++;
      for (final p in (value as Map<String, dynamic>)['parts'] as List) {
        expect(art.dots.containsKey(p['key']), isTrue, reason: '$key/${p['key']}');
      }
      for (var s = 0.0; s < 4; s += .4) {
        final rec = ui.PictureRecorder();
        art.paint(Canvas(rec), s, s / 4, const {});
        rec.endRecording();
      }
    }
    expect(drawn, greaterThanOrEqualTo(4));
  });

  testWidgets('effect compass and recycle loop render', (tester) async {
    await tester.pumpWidget(const MaterialApp(
      home: Scaffold(
        body: SingleChildScrollView(
          child: Column(children: [
            EffectCompass(center: 'Polymer', title: 'Glass fibre', effects: [('Stiffness', 'up', 'up'), ('Impact', 'mixed', 'depends'), ('Density', 'down', 'down'), ('Dimensional stability', 'little', 'little')]),
            RecycleLoop(center: 'rPET', stations: ['a', 'b', 'c', 'd', 'e'], note: 'note'),
          ]),
        ),
      ),
    ));
    await tester.pump(const Duration(seconds: 3));
    expect(find.byType(CustomPaint), findsWidgets);
    expect(find.text('note'), findsOneWidget);
  });
}
