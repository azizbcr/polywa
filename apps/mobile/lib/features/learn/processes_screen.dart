import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/anim/extrusion_scene.dart';
import '../common/anim/moulding_scene.dart';
import '../common/step_loop.dart';
import '../common/ui.dart';

class ProcessesScreen extends StatelessWidget {
  const ProcessesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('processes.title'))),
      body: ContentGate(builder: (context, c) {
        return ListView(children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, Space.s2),
            child: Material(
              color: BrandColors.navy,
              borderRadius: BorderRadius.circular(Radii.md),
              child: InkWell(
                borderRadius: BorderRadius.circular(Radii.md),
                onTap: () => context.push('/processes/troubleshooting'),
                child: Padding(
                  padding: const EdgeInsets.all(Space.s4),
                  child: Row(children: [
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(s('processes.troubleshootingCta'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 16)),
                        const SizedBox(height: 4),
                        Text(s('processes.troubleshootingCtaBody'), style: TextStyle(color: Colors.white.withValues(alpha: 0.75))),
                      ]),
                    ),
                    const Icon(Icons.arrow_forward, color: Colors.white),
                  ]),
                ),
              ),
            ),
          ),
          for (final p in c.processes)
            if (c.processDeep.containsKey(p.slug))
              RuledRow(
                title: p.name.of(locale),
                subtitle: p.summary.of(locale),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => context.push('/processes/${p.slug}'),
              )
            else
              ExpansionTile(
                title: Text(p.name.of(locale), style: const TextStyle(fontWeight: FontWeight.w700)),
                subtitle: Text(p.summary.of(locale), maxLines: 2, overflow: TextOverflow.ellipsis),
                childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                expandedCrossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(p.summary.of(locale)),
                  const SizedBox(height: 12),
                  Text(s('processes.steps'), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                  const SizedBox(height: 6),
                  Bullets(p.steps.of(locale)),
                  const SizedBox(height: 8),
                  Text(s('processes.watchOut'), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                  const SizedBox(height: 6),
                  Bullets(p.watchOut.of(locale), color: theme.colorScheme.error),
                ],
              ),
          DraftNote(s('content.draftNote')),
          const SizedBox(height: 32),
        ]);
      }),
    );
  }
}

/// Injection moulding and extrusion defects: symptoms, likely causes, what to try. Filter by process.
class ProcessTroubleshootingScreen extends StatefulWidget {
  const ProcessTroubleshootingScreen({super.key});

  @override
  State<ProcessTroubleshootingScreen> createState() => _ProcessTroubleshootingScreenState();
}

class _ProcessTroubleshootingScreenState extends State<ProcessTroubleshootingScreen> {
  String? _process;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    final success = theme.brightness == Brightness.dark ? DarkColors.success : LightColors.success;
    Widget sub(String t) => Padding(
          padding: const EdgeInsets.only(top: Space.s3, bottom: 6),
          child: Text(t, style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
        );
    return Scaffold(
      appBar: AppBar(title: Text(s('processes.troubleshooting'))),
      body: ContentGate(builder: (context, c) {
        String processName(String slug) => c.processes.where((p) => p.slug == slug).firstOrNull?.name.of(locale) ?? slug;
        final items = _process == null ? c.defects : c.defects.where((d) => d.process == _process).toList();
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0), child: Text(s('processes.troubleshootingLead'))),
          DraftNote(s('content.draftNote')),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s2),
            child: Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
              ChoiceChip(label: Text(s('processes.filterAll')), selected: _process == null, onSelected: (_) => setState(() => _process = null)),
              for (final p in const ['injection-molding', 'extrusion'])
                ChoiceChip(label: Text(processName(p)), selected: _process == p, onSelected: (_) => setState(() => _process = p)),
            ]),
          ),
          for (final d in items)
            ExpansionTile(
              key: PageStorageKey(d.slug),
              title: Text(d.name.of(locale), style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text('${processName(d.process)} · ${d.symptoms.of(locale).first}', maxLines: 2, overflow: TextOverflow.ellipsis),
              childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              expandedCrossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (_anim(s, d.slug) case final a?) Padding(padding: const EdgeInsets.only(top: 4, bottom: 4), child: a),
                sub(s('processes.symptoms')),
                Bullets(d.symptoms.of(locale)),
                sub(s('processes.causes')),
                Bullets(d.causes.of(locale), color: const Color(0xFFC98A1B)),
                sub(s('processes.actions')),
                Bullets(d.actions.of(locale), color: success),
                if (d.relatedTests.isNotEmpty) ...[
                  sub(s('processes.tests')),
                  Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
                    for (final t in d.relatedTests) ActionChip(label: Text(c.testMethod(t)?.name.of(locale) ?? t), onPressed: () => context.go('/testing/$t')),
                  ]),
                ],
              ],
            ),
        ]);
      }),
    );
  }
}

/// Step captions of a defect's animation (same text as the web SVG), or null if it has none.
Widget? _anim(Strings s, String slug) {
  bool has(String k) => s(k) != k;
  if (has('defectAnim.$slug.defect')) {
    return StepLoop(
      title: s('defectAnim.$slug.title'),
      tag: s('defectAnim.$slug.tag'),
      margin: EdgeInsets.zero,
      scene: MouldingScene.variants.contains(slug) ? MouldingScene(slug, tag: s('defectAnim.$slug.tag'), pressure: s('defectAnim.common.pressure')) : null,
      steps: [s('defectAnim.common.close'), s('defectAnim.common.inject'), s('defectAnim.$slug.defect'), s('defectAnim.$slug.cool'), s('defectAnim.$slug.eject')],
    );
  }
  if (has('extrusionAnim.$slug.cause')) {
    return StepLoop(
      title: s('extrusionAnim.$slug.title'),
      tag: s('extrusionAnim.$slug.tag'),
      margin: EdgeInsets.zero,
      scene: ExtrusionScene.variants.contains(slug) ? ExtrusionScene(slug, tag: s('extrusionAnim.$slug.tag'), pressure: s('defectAnim.common.pressure'), cue: s('extrusionAnim.$slug.cue')) : null,
      steps: [s('extrusionAnim.common.melt'), s('extrusionAnim.$slug.cause'), s('extrusionAnim.$slug.result')],
    );
  }
  return null;
}
