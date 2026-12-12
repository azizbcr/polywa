import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';
import 'quality_widgets.dart';

const _mapNodes = [
  ('customer', '/quality/iso-9001'),
  ('apqp', '/quality/apqp'),
  ('fmea', '/quality/fmea'),
  ('cp', '/quality/control-plan'),
  ('msa', '/quality/msa'),
  ('spc', '/quality/spc'),
  ('ppap', '/quality/ppap'),
  ('series', '/quality/internal-audit'),
  ('complaint', '/quality/is-is-not'),
  ('eightD', '/quality/8d'),
];

Widget _heading(BuildContext context, String t, {String? lead}) {
  final theme = Theme.of(context);
  return Padding(
    padding: const EdgeInsets.fromLTRB(Space.s4, Space.s8, Space.s4, 0),
    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(t, style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
      if (lead != null) ...[const SizedBox(height: 4), Text(lead, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant))],
    ]),
  );
}

Widget _pad(Widget child) => Padding(padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0), child: child);

/// Gradient hero band shared by the quality pages.
class _Hero extends StatelessWidget {
  const _Hero({required this.title, required this.lead, this.badge, this.kicker, this.trailing});
  final String title;
  final String lead;
  final String? badge;
  final String? kicker;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s6),
      decoration: const BoxDecoration(
        gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [BrandColors.navy, Color(0xFF13243A)]),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        if (badge != null)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(color: BrandColors.teal.withValues(alpha: 0.14), borderRadius: BorderRadius.circular(999), border: Border.all(color: BrandColors.teal.withValues(alpha: 0.5))),
            child: Text(badge!, style: const TextStyle(color: BrandColors.teal, fontSize: 11.5, fontWeight: FontWeight.w700)),
          ),
        if (kicker != null) ...[
          const SizedBox(height: Space.s3),
          Text(kicker!, style: const TextStyle(color: BrandColors.teal, fontFamily: 'monospace', fontSize: 13, fontWeight: FontWeight.w700)),
        ],
        const SizedBox(height: Space.s2),
        Text(title, style: theme.textTheme.headlineSmall?.copyWith(color: Colors.white, fontWeight: FontWeight.w800)),
        const SizedBox(height: Space.s2),
        Text(lead, style: const TextStyle(color: Color(0xFFC9D5E3), fontSize: 15, height: 1.4)),
        if (trailing != null) ...[const SizedBox(height: Space.s4), trailing!],
      ]),
    );
  }
}

class _Chips extends StatelessWidget {
  const _Chips(this.items);
  final List<(String, String)> items;
  @override
  Widget build(BuildContext context) => _pad(Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
        for (final (label, route) in items) ActionChip(label: Text(label), onPressed: () => context.push(route)),
      ]));
}

List<(String, String)> _termChips(Content c, List<String> slugs, String locale) => [
      for (final slug in slugs)
        if (c.glossary.where((g) => g.slug == slug).firstOrNull case final g?)
          (g.term.of(locale), Uri(path: '/glossary', queryParameters: {'q': g.term.of(locale)}).toString()),
    ];

Widget _sourcesList(BuildContext context, Quality q, List<String> keys, String locale) {
  final theme = Theme.of(context);
  return _pad(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
    for (final k in keys)
      if (q.sources[k] case final src?)
        Padding(
          padding: const EdgeInsets.only(bottom: Space.s3),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(src.name, style: const TextStyle(fontWeight: FontWeight.w700)),
            Text('${src.publisher} · ${src.note.of(locale)}', style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
            SelectableText(src.url, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant, fontSize: 11.5)),
          ]),
        ),
  ]));
}

/// Hub: hero with PDCA, quality loop, standards, tool groups, cases, abbreviations, sources.
class QualityScreen extends StatelessWidget {
  const QualityScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('quality.navTitle'))),
      body: ContentGate(builder: (context, c) {
        final q = c.quality;
        if (q == null) return const SizedBox.shrink();
        final qc = QColors(context);
        final qualityTerms = c.glossary.where((g) => g.category == 'quality').length;
        return ListView(padding: const EdgeInsets.only(bottom: Space.s12), children: [
          _Hero(
            title: s('quality.title'),
            lead: s('quality.lead'),
            badge: s('quality.heroBadge'),
            trailing: const Center(child: _DarkPdca()),
          ),
          ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
          // Quality loop.
          _heading(context, s('quality.mapTitle'), lead: s('quality.mapLead')),
          const _QualityLoop(),
          // Standards.
          _heading(context, s('quality.standardsTitle'), lead: s('quality.standardsLead')),
          for (final st in q.standards)
            _pad(InkWell(
              borderRadius: BorderRadius.circular(Radii.md),
              onTap: () => context.push('/quality/${st.slug}'),
              child: Container(
                padding: const EdgeInsets.all(Space.s3),
                decoration: BoxDecoration(color: qc.surface, border: Border.all(color: qc.border), borderRadius: BorderRadius.circular(Radii.md)),
                child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(st.code, style: TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.w700, fontSize: 15, color: qc.accent)),
                      const SizedBox(height: 2),
                      Text(st.tagline.of(locale), style: const TextStyle(fontSize: 14, height: 1.3)),
                      const SizedBox(height: 6),
                      Wrap(spacing: 6, runSpacing: 4, children: [
                        Pill(s('quality.families.${st.family}'), color: qc.primary),
                        Pill(st.slug == 'iso-iec-17025' ? s('quality.certLab') : (st.certifiable ? s('quality.certYes') : s('quality.certNo')), color: st.certifiable ? qc.good : qc.muted),
                      ]),
                    ]),
                  ),
                  Icon(Icons.chevron_right, color: qc.muted),
                ]),
              ),
            )),
          // Tools by group.
          for (final g in Quality.groups) ...[
            _heading(context, s('quality.groups.$g'), lead: s(switch (g) { 'core-tools' => 'quality.coreLead', 'problem-solving' => 'quality.problemLead', _ => 'quality.preventionLead' })),
            _pad(GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: Space.s3,
              crossAxisSpacing: Space.s3,
              childAspectRatio: 0.88,
              children: [
                for (final t in q.tools.where((t) => t.group == g)) _ToolCard(t, locale: locale),
              ],
            )),
          ],
          // Cases.
          _heading(context, s('quality.casesTitle'), lead: s('quality.casesLead')),
          for (final k in q.cases) _pad(_CaseCard(k, locale: locale)),
          // Abbreviations.
          _heading(context, s('quality.abbrTitle'), lead: s('quality.abbrLead')),
          _pad(Container(
            decoration: BoxDecoration(border: Border.all(color: qc.border), borderRadius: BorderRadius.circular(Radii.md)),
            child: Column(children: [
              for (final a in q.abbreviations)
                InkWell(
                  onTap: a.page != null
                      ? () => context.push('/quality/${a.page}')
                      : a.term != null
                          ? () => context.push(Uri(path: '/glossary', queryParameters: {'q': a.abbr}).toString())
                          : null,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                    decoration: BoxDecoration(border: Border(bottom: BorderSide(color: qc.border))),
                    child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      SizedBox(width: 64, child: Text(a.abbr, style: TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.w800, color: qc.accent))),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(a.expansion, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13.5)),
                          Text(a.meaning.of(locale), style: theme.textTheme.bodySmall?.copyWith(color: qc.muted)),
                        ]),
                      ),
                    ]),
                  ),
                ),
            ]),
          )),
          // Dictionary link.
          _heading(context, s('quality.glossaryTitle'), lead: s('quality.glossaryLead', {'count': qualityTerms})),
          _pad(Align(
            alignment: Alignment.centerLeft,
            child: FilledButton.tonalIcon(onPressed: () => context.push('/glossary'), icon: const Icon(Icons.menu_book_outlined, size: 18), label: Text(s('quality.openGlossary'))),
          )),
          _heading(context, s('quality.sourcesTitle'), lead: s('quality.sourcesLead', {'date': q.checkedOn})),
          _sourcesList(context, q, q.sources.keys.toList(), locale),
        ]);
      }),
    );
  }
}

class _DarkPdca extends StatelessWidget {
  const _DarkPdca();
  @override
  Widget build(BuildContext context) => Theme(data: ThemeData(brightness: Brightness.dark), child: const DefaultTextStyle(style: TextStyle(color: Colors.white), child: PdcaWheel(size: 210)));
}

/// The quality loop as an animated vertical path; a pulse walks down the steps.
class _QualityLoop extends StatefulWidget {
  const _QualityLoop();
  @override
  State<_QualityLoop> createState() => _QualityLoopState();
}

class _QualityLoopState extends State<_QualityLoop> {
  int active = 0;
  Timer? _t;

  @override
  void initState() {
    super.initState();
    _t = Timer.periodic(const Duration(milliseconds: 1100), (_) {
      if (mounted) setState(() => active = (active + 1) % _mapNodes.length);
    });
  }

  @override
  void dispose() {
    _t?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final q = QColors(context);
    Color tone(String k) => switch (k) { 'customer' || 'apqp' => q.primary, 'ppap' || 'series' => q.good, 'complaint' => q.bad, 'eightD' => q.warn, _ => q.accent };
    return QPanel(
      child: Column(children: [
        for (var i = 0; i < _mapNodes.length; i++)
          InkWell(
            onTap: () => context.push(_mapNodes[i].$2),
            child: Row(children: [
              SizedBox(
                width: 28,
                height: 44,
                child: Stack(alignment: Alignment.center, children: [
                  Positioned(top: i == 0 ? 22 : 0, bottom: i == _mapNodes.length - 1 ? 22 : 0, child: Container(width: 2, color: q.border)),
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 300),
                    width: i == active ? 16 : 10,
                    height: i == active ? 16 : 10,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: tone(_mapNodes[i].$1).withValues(alpha: i == active ? 1 : 0.5),
                      boxShadow: i == active ? [BoxShadow(color: tone(_mapNodes[i].$1).withValues(alpha: 0.6), blurRadius: 10)] : null,
                    ),
                  ),
                ]),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: AnimatedDefaultTextStyle(
                  duration: const Duration(milliseconds: 300),
                  style: TextStyle(fontSize: 15, fontWeight: i == active ? FontWeight.w800 : FontWeight.w500, color: i == active ? tone(_mapNodes[i].$1) : q.text),
                  child: Text(s('quality.map.${_mapNodes[i].$1}')),
                ),
              ),
              Icon(Icons.chevron_right, size: 18, color: q.muted),
            ]),
          ),
        const SizedBox(height: 6),
        Row(children: [
          Icon(Icons.replay, size: 16, color: q.warn),
          const SizedBox(width: 6),
          Expanded(child: Text(s('quality.map.loopBack'), style: TextStyle(color: q.warn, fontSize: 13, fontWeight: FontWeight.w600))),
        ]),
      ]),
    );
  }
}

class _ToolCard extends StatelessWidget {
  const _ToolCard(this.t, {required this.locale});
  final QTool t;
  final String locale;
  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final q = QColors(context);
    return InkWell(
      borderRadius: BorderRadius.circular(Radii.lg),
      onTap: () => context.push('/quality/${t.slug}'),
      child: Container(
        padding: const EdgeInsets.all(Space.s3),
        decoration: BoxDecoration(color: q.surface, border: Border.all(color: q.border), borderRadius: BorderRadius.circular(Radii.lg)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(gradient: const LinearGradient(colors: [BrandColors.blue, BrandColors.teal]), borderRadius: BorderRadius.circular(Radii.sm)),
              child: Text(t.abbr, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 12.5)),
            ),
            const Spacer(),
            if (t.widget != null) Icon(Icons.touch_app_outlined, size: 16, color: q.accent),
          ]),
          const SizedBox(height: Space.s2),
          Text(t.name.of(locale), maxLines: 3, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, height: 1.2)),
          const SizedBox(height: 4),
          Expanded(child: Text(t.tagline.of(locale), maxLines: 4, overflow: TextOverflow.fade, style: TextStyle(fontSize: 12.5, height: 1.3, color: q.muted))),
          if (t.widget != null) Text(s('quality.interactive'), style: TextStyle(fontSize: 11, color: q.accent, fontWeight: FontWeight.w700)),
        ]),
      ),
    );
  }
}

class _CaseCard extends StatelessWidget {
  const _CaseCard(this.k, {required this.locale});
  final QCase k;
  final String locale;
  @override
  Widget build(BuildContext context) {
    final s = context.s;
    return InkWell(
      borderRadius: BorderRadius.circular(Radii.lg),
      onTap: () => context.push('/quality/cases/${k.slug}'),
      child: Container(
        padding: const EdgeInsets.all(Space.s4),
        decoration: BoxDecoration(
          gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [BrandColors.navy, Color(0xFF172A42)]),
          borderRadius: BorderRadius.circular(Radii.lg),
          border: Border.all(color: BrandColors.teal.withValues(alpha: 0.25)),
        ),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(s('quality.case.fictional'), style: const TextStyle(color: Color(0xFFFBBF24), fontSize: 11, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text(k.title.of(locale), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 16, height: 1.25)),
          const SizedBox(height: 6),
          Text(k.summary.of(locale), maxLines: 3, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Color(0xFFC9D5E3), fontSize: 13.5, height: 1.35)),
          const SizedBox(height: 8),
          Row(children: [
            Text(s('quality.case.open'), style: const TextStyle(color: BrandColors.teal, fontWeight: FontWeight.w700)),
            const Icon(Icons.arrow_forward, size: 16, color: BrandColors.teal),
          ]),
        ]),
      ),
    );
  }
}

/// `/quality/:slug` — a tool or a standard.
class QualityDetailScreen extends StatelessWidget {
  const QualityDetailScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    return Scaffold(
      appBar: AppBar(title: Text(s('quality.back'))),
      body: ContentGate(builder: (context, c) {
        final q = c.quality;
        if (q == null) return const SizedBox.shrink();
        if (q.tool(slug) case final t?) return _ToolBody(t, c: c, q: q);
        if (q.standard(slug) case final st?) return _StandardBody(st, c: c, q: q);
        return const SizedBox.shrink();
      }),
    );
  }
}

class _StepList extends StatelessWidget {
  const _StepList(this.steps, {required this.locale});
  final List<String> steps;
  final String locale;
  @override
  Widget build(BuildContext context) {
    final q = QColors(context);
    final theme = Theme.of(context);
    return _pad(Column(children: [
      for (var i = 0; i < steps.length; i++)
        Builder(builder: (_) {
          final raw = steps[i];
          final cut = raw.indexOf(': ');
          final title = cut > 0 && cut < 60 ? raw.substring(0, cut) : null;
          var body = title == null ? raw : raw.substring(cut + 2);
          if (title != null && body.isNotEmpty) {
            final first = body[0];
            body = (locale == 'tr' && first == 'i' ? 'İ' : first.toUpperCase()) + body.substring(1);
          }
          return IntrinsicHeight(
            child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Column(children: [
                Container(
                  width: 28,
                  height: 28,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(color: q.accent.withValues(alpha: 0.14), shape: BoxShape.circle, border: Border.all(color: q.accent.withValues(alpha: 0.6))),
                  child: Text('${i + 1}', style: TextStyle(color: q.accent, fontWeight: FontWeight.w800, fontSize: 12.5)),
                ),
                if (i < steps.length - 1) Expanded(child: Container(width: 2, color: q.border)),
              ]),
              const SizedBox(width: 12),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.only(bottom: Space.s4, top: 3),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    if (title != null) Text(title, style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w700)),
                    Text(body, style: const TextStyle(height: 1.4)),
                  ]),
                ),
              ),
            ]),
          );
        }),
    ]));
  }
}

class _ToolBody extends StatelessWidget {
  const _ToolBody(this.t, {required this.c, required this.q});
  final QTool t;
  final Content c;
  final Quality q;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final qc = QColors(context);
    final theme = Theme.of(context);
    final kase = t.cases.isEmpty ? null : q.caseBySlug(t.cases.first);
    Widget? widgetFor() => switch (t.widget) {
          'cpk' => const CpkExplorer(),
          'control-chart' => const ControlChartView(),
          'pdca' => const QPanel(child: Center(child: PdcaWheel(size: 230))),
          'fishbone' when kase?.fishbone != null => QPanel(title: kase!.title.of(locale), child: FishboneView(kase.fishbone!, locale: locale)),
          'pareto' when kase?.pareto != null => QPanel(title: kase!.title.of(locale), child: ParetoView(kase.pareto!, locale: locale)),
          'five-why' when kase != null && kase.whys.isNotEmpty => QPanel(title: kase.title.of(locale), child: FiveWhyView(kase.whys, locale: locale)),
          'eight-d' when kase != null && kase.eightD.isNotEmpty => QPanel(title: kase.title.of(locale), child: EightDView(kase.eightD, locale: locale)),
          _ => null,
        };
    final w = widgetFor();
    return ListView(padding: const EdgeInsets.only(bottom: Space.s12), children: [
      _Hero(kicker: t.abbr, title: t.name.of(locale), lead: t.tagline.of(locale), badge: s('quality.groups.${t.group}')),
      ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
      _heading(context, s('quality.what')),
      _pad(Text(t.what.of(locale), style: const TextStyle(fontSize: 15.5, height: 1.45))),
      _heading(context, s('quality.whenToUse')),
      _pad(Bullets(t.whenToUse.of(locale))),
      _heading(context, s('quality.steps')),
      _StepList(t.steps.of(locale), locale: locale),
      if (w != null) ...[
        Padding(
          padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, 0),
          child: Text(s('quality.interactive'), style: TextStyle(color: qc.accent, fontWeight: FontWeight.w800, letterSpacing: 0.5)),
        ),
        w,
        if (kase != null && t.widget != 'cpk' && t.widget != 'control-chart' && t.widget != 'pdca')
          _pad(TextButton.icon(onPressed: () => context.push('/quality/cases/${kase.slug}'), icon: const Icon(Icons.arrow_forward, size: 18), label: Text(s('quality.case.open')))),
      ],
      if (t.table != null) ...[
        const SizedBox(height: Space.s6),
        _pad(QTableView(t.table!, locale: locale)),
      ],
      _heading(context, s('quality.outputs')),
      _pad(Bullets(t.outputs.of(locale), color: qc.good)),
      _heading(context, s('quality.example')),
      _pad(Container(
        padding: const EdgeInsets.all(Space.s3),
        decoration: BoxDecoration(color: qc.accent.withValues(alpha: 0.07), borderRadius: BorderRadius.circular(Radii.md), border: Border.all(color: qc.accent.withValues(alpha: 0.3))),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(s('quality.exampleNote'), style: TextStyle(color: qc.accent, fontSize: 11.5, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text(t.plasticsExample.of(locale), style: const TextStyle(height: 1.4)),
        ]),
      )),
      _heading(context, s('quality.pitfalls')),
      _pad(Bullets(t.pitfalls.of(locale), color: qc.bad)),
      _heading(context, s('quality.sqaTips')),
      _pad(Bullets(t.sqaTips.of(locale), color: qc.warn)),
      if (t.cases.isNotEmpty) ...[
        _heading(context, s('quality.case.onTool')),
        for (final slug in t.cases)
          if (q.caseBySlug(slug) case final k?) _pad(_CaseCard(k, locale: locale)),
      ],
      if (t.relatedTerms.isNotEmpty) ...[
        _heading(context, s('quality.terms')),
        _Chips(_termChips(c, t.relatedTerms, locale)),
      ],
      _heading(context, s('quality.sources')),
      _sourcesList(context, q, t.sources, locale),
      _pad(Text(s('quality.checked', {'date': q.checkedOn}), style: theme.textTheme.bodySmall?.copyWith(color: qc.muted))),
    ]);
  }
}

class _StandardBody extends StatelessWidget {
  const _StandardBody(this.st, {required this.c, required this.q});
  final QStandard st;
  final Content c;
  final Quality q;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final qc = QColors(context);
    final related = [
      for (final slug in st.relatedTopics)
        if (q.tool(slug) case final t?) (t.name.of(locale), '/quality/${t.slug}') else if (q.standard(slug) case final o?) (o.code, '/quality/${o.slug}'),
    ];
    return ListView(padding: const EdgeInsets.only(bottom: Space.s12), children: [
      _Hero(
        kicker: st.code,
        title: st.name.of(locale),
        lead: st.tagline.of(locale),
        badge: st.slug == 'iso-iec-17025' ? s('quality.certLab') : (st.certifiable ? s('quality.certYes') : s('quality.certNo')),
      ),
      ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
      _heading(context, s('quality.whoNeedsIt')),
      _pad(Text(st.whoNeedsIt.of(locale), style: const TextStyle(fontSize: 15.5, height: 1.45))),
      _heading(context, s('quality.keyIdeas')),
      _StepList(st.keyIdeas.of(locale), locale: locale),
      _heading(context, s('quality.auditorAsks')),
      _pad(Bullets(st.auditorAsks.of(locale), color: qc.warn)),
      if (related.isNotEmpty) ...[
        _heading(context, s('quality.relatedTools')),
        _Chips(related),
      ],
      if (st.relatedTerms.isNotEmpty) ...[
        _heading(context, s('quality.terms')),
        _Chips(_termChips(c, st.relatedTerms, locale)),
      ],
      _heading(context, s('quality.sources')),
      _sourcesList(context, q, [st.source], locale),
    ]);
  }
}

/// `/quality/cases/:slug` — one fictional worked case, step by step.
class QualityCaseScreen extends StatelessWidget {
  const QualityCaseScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    return Scaffold(
      appBar: AppBar(title: Text(s('quality.casesTitle'))),
      body: ContentGate(builder: (context, c) {
        final q = c.quality;
        final k = q?.caseBySlug(slug);
        if (q == null || k == null) return const SizedBox.shrink();
        final qc = QColors(context);
        var n = 0;
        Widget step(String title) {
          n++;
          return Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s8, Space.s4, 0),
            child: Row(children: [
              Container(
                width: 30,
                height: 30,
                alignment: Alignment.center,
                decoration: BoxDecoration(gradient: const LinearGradient(colors: [BrandColors.blue, BrandColors.teal]), borderRadius: BorderRadius.circular(Radii.sm)),
                child: Text('$n', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
              ),
              const SizedBox(width: 10),
              Expanded(child: Text(title, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800))),
            ]),
          );
        }

        return ListView(padding: const EdgeInsets.only(bottom: Space.s12), children: [
          _Hero(
            badge: s('quality.case.fictional'),
            title: k.title.of(locale),
            lead: k.summary.of(locale),
            trailing: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('${s('quality.case.part')}: ${k.part.of(locale)}', style: const TextStyle(color: Color(0xFFC9D5E3), fontSize: 13)),
              const SizedBox(height: 2),
              Text('${s('quality.case.process')}: ${k.process.of(locale)}', style: const TextStyle(color: Color(0xFFC9D5E3), fontSize: 13)),
            ]),
          ),
          DraftNote(s('quality.case.fictionalNote')),
          step(s('quality.case.complaint')),
          _pad(Container(
            padding: const EdgeInsets.all(Space.s3),
            decoration: BoxDecoration(color: qc.bad.withValues(alpha: 0.07), border: Border(left: BorderSide(color: qc.bad, width: 3)), borderRadius: BorderRadius.circular(Radii.sm)),
            child: Text(k.complaint.of(locale), style: const TextStyle(height: 1.45, fontStyle: FontStyle.italic)),
          )),
          if (k.isIsNot != null) ...[step(s('quality.case.isIsNot')), _pad(QTableView(k.isIsNot!, locale: locale))],
          if (k.pareto != null) ...[step(s('quality.case.pareto')), QPanel(child: ParetoView(k.pareto!, locale: locale))],
          if (k.fishbone != null) ...[step(s('quality.case.fishbone')), QPanel(child: FishboneView(k.fishbone!, locale: locale))],
          if (k.whys.isNotEmpty) ...[step(s('quality.case.whys')), QPanel(child: FiveWhyView(k.whys, locale: locale))],
          if (k.eightD.isNotEmpty) ...[step(s('quality.case.eightD')), QPanel(child: EightDView(k.eightD, locale: locale))],
          if (k.results != null) ...[step(s('quality.case.results')), _pad(QTableView(k.results!, locale: locale))],
          step(s('quality.case.lessons')),
          _pad(Bullets(k.lessons.of(locale), color: qc.good)),
          _heading(context, s('quality.case.toolsUsed')),
          _Chips([
            for (final slug in k.tools)
              if (q.tool(slug) case final t?) (t.name.of(locale), '/quality/${t.slug}'),
          ]),
          if (k.relatedTerms.isNotEmpty) ...[
            _heading(context, s('quality.terms')),
            _Chips(_termChips(c, k.relatedTerms, locale)),
          ],
        ]);
      }),
    );
  }
}
