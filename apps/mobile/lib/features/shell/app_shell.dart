import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';

/// Bottom tab bar, food-delivery-app style. Tabs: Home, Materials, Test equipment, Compare, Recommender.
/// To add a tab later: add a branch in app_router.dart and a destination here (same order).
class AppShell extends StatelessWidget {
  const AppShell({super.key, required this.shell});
  final StatefulNavigationShell shell;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    return Scaffold(
      body: shell,
      bottomNavigationBar: NavigationBar(
        selectedIndex: shell.currentIndex,
        labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
        onDestinationSelected: (i) => shell.goBranch(i, initialLocation: i == shell.currentIndex),
        destinations: [
          NavigationDestination(icon: const Icon(Icons.home_outlined), selectedIcon: const Icon(Icons.home), label: s('tabs.home')),
          NavigationDestination(icon: const Icon(Icons.hexagon_outlined), selectedIcon: const Icon(Icons.hexagon), label: s('tabs.materials')),
          NavigationDestination(icon: const Icon(Icons.science_outlined), selectedIcon: const Icon(Icons.science), label: s('tabs.testing')),
          NavigationDestination(icon: const Icon(Icons.compare_arrows), label: s('tabs.compare')),
          NavigationDestination(icon: const Icon(Icons.auto_awesome_outlined), selectedIcon: const Icon(Icons.auto_awesome), label: s('tabs.recommend')),
        ],
      ),
    );
  }
}
