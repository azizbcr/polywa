import 'blow_machine.dart';
import 'compounding_line.dart';
import 'extrusion_line.dart';
import 'infusion_setup.dart';
import 'injection_machine.dart';
import 'press_machine.dart';
import 'roto_machine.dart';
import 'thermoform_line.dart';
import 'machine.dart';

export 'machine.dart';

/// The drawn machine for a process deep dive (all nine processes), or null for an unknown slug.
MachineScene? machineFor(String slug, List<String> stages) => switch (slug) {
      'injection-molding' => InjectionMachineScene(stages),
      'extrusion' => ExtrusionLineScene(stages),
      'twin-screw-compounding' => CompoundingLineScene(stages),
      'blow-molding' => BlowMachineScene(stages),
      'thermoforming' => ThermoformLineScene(stages),
      'rotational-molding' => RotoMachineScene(stages),
      'compression-molding' => PressMachineScene(stages, transfer: false),
      'transfer-molding' => PressMachineScene(stages, transfer: true),
      'composite-processing' => InfusionSetupScene(stages),
      _ => null,
    };
