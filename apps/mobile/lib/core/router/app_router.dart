import 'package:flutter/widgets.dart' show ValueKey;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/calculators/calculator_screen.dart';
import '../../features/calculators/calculators_screen.dart';
import '../../features/compare/compare_screen.dart';
import '../../features/home/home_screen.dart';
import '../../features/learn/additives_screen.dart';
import '../../features/learn/glossary_screen.dart';
import '../../features/learn/markets_screen.dart';
import '../../features/learn/trade_names_screen.dart';
import '../../features/learn/process_deep_screen.dart';
import '../../features/learn/processes_screen.dart';
import '../../features/learn/qc_form_screen.dart';
import '../../features/learn/recycling_screen.dart';
import '../../features/materials/materials_screen.dart';
import '../../features/materials/polymer_detail_screen.dart';
import '../../features/quality/quality_screens.dart';
import '../../features/recommend/recommend_screen.dart';
import '../../features/search/search_screen.dart';
import '../../features/settings/settings_screen.dart';
import '../../features/shell/app_shell.dart';
import '../../features/testing/specimen_prep_screen.dart';
import '../../features/testing/test_method_screen.dart';
import '../../features/testing/testing_screen.dart';

/// Five bottom tabs (see AppShell); calculators, manufacturing, glossary and settings open on top.
final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/home',
    routes: [
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => AppShell(shell: shell),
        branches: [
          StatefulShellBranch(routes: [GoRoute(path: '/home', builder: (_, __) => const HomeScreen())]),
          StatefulShellBranch(routes: [
            GoRoute(
              path: '/materials',
              builder: (_, __) => const MaterialsScreen(),
              routes: [GoRoute(path: ':slug', builder: (_, state) => PolymerDetailScreen(slug: state.pathParameters['slug']!))],
            ),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(
              path: '/testing',
              builder: (_, __) => const TestingScreen(),
              routes: [
                GoRoute(path: 'specimen-preparation', builder: (_, __) => const SpecimenPrepScreen()),
                GoRoute(path: ':slug', builder: (_, state) => TestMethodScreen(slug: state.pathParameters['slug']!)),
              ],
            ),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(
              path: '/compare',
              builder: (_, state) => CompareScreen(
                initial: (state.uri.queryParameters['p'] ?? '').split(',').where((x) => x.isNotEmpty).toList(),
              ),
            ),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(
              path: '/recommend',
              // key: a new ?q= from the home search box starts a fresh recommender
              builder: (_, state) {
                final q = state.uri.queryParameters['q'] ?? '';
                final need = state.uri.queryParameters['need'] ?? '';
                return RecommendScreen(key: ValueKey('$q|$need'), initialQuery: q, initialNeeds: need.isEmpty ? const [] : need.split(','));
              },
            ),
          ]),
        ],
      ),
      GoRoute(
        path: '/calculate',
        builder: (_, __) => const CalculatorsScreen(),
        routes: [GoRoute(path: ':key', builder: (_, state) => CalculatorScreen(calcKey: state.pathParameters['key']!))],
      ),
      GoRoute(
        path: '/processes',
        builder: (_, __) => const ProcessesScreen(),
        routes: [
          GoRoute(path: 'troubleshooting', builder: (_, __) => const ProcessTroubleshootingScreen()),
          GoRoute(path: ':slug', builder: (_, state) => ProcessDeepScreen(slug: state.pathParameters['slug']!)),
        ],
      ),
      GoRoute(
        path: '/additives',
        builder: (_, __) => const AdditivesScreen(),
        routes: [GoRoute(path: ':slug', builder: (_, state) => AdditiveDetailScreen(slug: state.pathParameters['slug']!))],
      ),
      GoRoute(
        path: '/recycling',
        builder: (_, __) => const RecyclingScreen(),
        routes: [
          GoRoute(path: 'troubleshooting', builder: (_, __) => const RecyclingTroubleshootingScreen()),
          GoRoute(path: 'mfi-guide', builder: (_, __) => const MfiGuideScreen()),
          GoRoute(path: 'qc-form', builder: (_, __) => const QcFormScreen()),
          GoRoute(path: ':slug', builder: (_, state) => RecycledPolymerScreen(slug: state.pathParameters['slug']!)),
        ],
      ),
      GoRoute(
        path: '/markets',
        builder: (_, __) => const MarketsScreen(),
        routes: [GoRoute(path: ':slug', builder: (_, state) => MarketScreen(slug: state.pathParameters['slug']!))],
      ),
      GoRoute(
        path: '/quality',
        builder: (_, __) => const QualityScreen(),
        routes: [
          GoRoute(path: 'cases/:slug', builder: (_, state) => QualityCaseScreen(slug: state.pathParameters['slug']!)),
          GoRoute(path: ':slug', builder: (_, state) => QualityDetailScreen(slug: state.pathParameters['slug']!)),
        ],
      ),
      GoRoute(path: '/trade-names', builder: (_, state) => TradeNamesScreen(initialQuery: state.uri.queryParameters['q'] ?? '')),
      GoRoute(path: '/glossary', builder: (_, state) => GlossaryScreen(initialQuery: state.uri.queryParameters['q'] ?? '')),
      GoRoute(path: '/search', builder: (_, state) => SearchScreen(initialQuery: state.uri.queryParameters['q'] ?? '')),
      GoRoute(path: '/settings', builder: (_, __) => const SettingsScreen()),
    ],
  );
});
