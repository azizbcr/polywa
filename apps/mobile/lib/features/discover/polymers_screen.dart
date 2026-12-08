import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../core/config/env.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';

class PolymerRow {
  PolymerRow(this.slug, this.abbreviation, this.names, this.structureClass, this.morphology, this.isDemo);
  final String slug;
  final String abbreviation;
  final Map<String, String> names;
  final String structureClass;
  final String morphology;
  final bool isDemo;
  String name(String locale) => names[locale] ?? names['en'] ?? abbreviation;
}

/// Published polymers (RLS returns only published rows to anonymous/regular users).
final polymersProvider = FutureProvider<List<PolymerRow>?>((ref) async {
  if (!Env.isSupabaseConfigured) return null;
  final rows = await Supabase.instance.client
      .from('polymers')
      .select('slug, abbreviation, structure_class, morphology, is_demo, polymer_translations(locale, name)')
      .order('abbreviation');
  return [
    for (final r in rows)
      PolymerRow(
        r['slug'] as String,
        r['abbreviation'] as String,
        {for (final t in (r['polymer_translations'] as List)) t['locale'] as String: t['name'] as String},
        r['structure_class'] as String,
        r['morphology'] as String,
        r['is_demo'] as bool,
      ),
  ];
});

class PolymersScreen extends ConsumerWidget {
  const PolymersScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final async = ref.watch(polymersProvider);
    return Scaffold(
      appBar: AppBar(title: Text(s('polymers.title'))),
      body: async.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => _Notice(text: e.toString(), error: true),
        data: (list) {
          if (list == null) return _Notice(text: s('common.backendNotConfigured'));
          return ListView(
            children: [
              if (list.any((p) => p.isDemo)) _Notice(text: s('common.demoBanner')),
              for (final p in list)
                ListTile(
                  title: Text('${p.abbreviation} — ${p.name(locale)}'),
                  subtitle: Text('${s('polymers.structureClass.${p.structureClass}')} · ${s('polymers.morphologyValues.${p.morphology}')}'),
                ),
            ],
          );
        },
      ),
    );
  }
}

class _Notice extends StatelessWidget {
  const _Notice({required this.text, this.error = false});
  final String text;
  final bool error;

  @override
  Widget build(BuildContext context) {
    final dark = Theme.of(context).brightness == Brightness.dark;
    final color = error ? Theme.of(context).colorScheme.error : (dark ? DarkColors.warning : LightColors.warning);
    return Container(
      margin: const EdgeInsets.all(Space.s4),
      padding: const EdgeInsets.all(Space.s3),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.08),
        border: Border.all(color: color.withValues(alpha: 0.4)),
        borderRadius: BorderRadius.circular(Radii.sm),
      ),
      child: Text(text, style: TextStyle(color: color)),
    );
  }
}
