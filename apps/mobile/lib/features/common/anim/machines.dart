import 'extrusion_line.dart';
import 'injection_machine.dart';
import 'machine.dart';

export 'machine.dart';

/// The drawn machine for a process deep dive, or null where only the chips are shown.
MachineScene? machineFor(String slug, List<String> stages) => switch (slug) {
      'injection-molding' => InjectionMachineScene(stages),
      'extrusion' => ExtrusionLineScene(stages),
      _ => null,
    };
