import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/calculators/calculator_screen.dart';
import '../../features/calculators/calculators_screen.dart';
import '../../features/discover/polymers_screen.dart';
import '../../features/home/home_screen.dart';
import '../../features/settings/settings_screen.dart';
import '../../features/shell/app_shell.dart';

/// Tabs only exist for features that work. Learn and Workspace tabs are added when built (Phase 1).
final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/home',
    routes: [
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => AppShell(shell: shell),
        branches: [
          StatefulShellBranch(routes: [GoRoute(path: '/home', builder: (_, __) => const HomeScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/discover', builder: (_, __) => const PolymersScreen())]),
          StatefulShellBranch(routes: [
            GoRoute(
              path: '/calculate',
              builder: (_, __) => const CalculatorsScreen(),
              routes: [
                GoRoute(path: ':key', builder: (_, state) => CalculatorScreen(calcKey: state.pathParameters['key']!)),
              ],
            ),
          ]),
        ],
      ),
      GoRoute(path: '/settings', builder: (_, __) => const SettingsScreen()),
    ],
  );
});
