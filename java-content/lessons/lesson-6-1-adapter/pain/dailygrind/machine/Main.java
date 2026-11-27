package dailygrind.machine;

/** Reads the new boiler probe on the screen and in the brew controller, then unplugs it. */
public class Main {
    public static void main(String[] args) {
        FahrenheitProbe probe = new FahrenheitProbe(1994);
        System.out.println(new MachineDisplay(probe).text());
        System.out.println("Ready to brew: " + new BrewController(probe).isReadyToBrew());

        FahrenheitProbe unplugged = new FahrenheitProbe(FahrenheitProbe.DISCONNECTED);
        System.out.println(new MachineDisplay(unplugged).text());
    }
}
