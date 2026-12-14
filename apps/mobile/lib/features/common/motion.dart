import 'package:flutter/widgets.dart';

/// Whether teaching animations (defects, tests, machines, scenes, figures)
/// should stand still.
///
/// They are the content, not decoration, so they keep playing even when the
/// phone asks for reduced motion (Remove animations / battery saver), which
/// otherwise froze every one of them. Same rule as the web app.
bool teachingMotionOff(BuildContext context) => false;
