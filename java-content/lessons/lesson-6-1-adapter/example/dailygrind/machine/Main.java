package dailygrind.machine;

/** Runs the brew controller on the supplier's probe through the adapter, then unplugs the probe. */
public class Main {
    public static void main(String[] args) {
        for (int tenths : new int[] {1994, 1400}) {
            BoilerThermometer thermometer = new FahrenheitProbeAdapter(new FahrenheitProbe(tenths));
            boolean ready = new BrewController(thermometer).isReadyToBrew();
            System.out.println("Boiler at " + thermometer.celsius() + " C, ready to brew: " + ready);
        }

        FahrenheitProbe unplugged = new FahrenheitProbe(FahrenheitProbe.DISCONNECTED);
        BrewController controller = new BrewController(new FahrenheitProbeAdapter(unplugged));
        try {
            controller.isReadyToBrew();
        } catch (IllegalStateException e) {
            System.out.println("Probe problem: " + e.getMessage());
        }
    }
}
