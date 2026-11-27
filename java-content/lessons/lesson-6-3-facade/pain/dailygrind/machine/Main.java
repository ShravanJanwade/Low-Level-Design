package dailygrind.machine;

/** Both screens make a latte by driving the machine's parts themselves. */
public class Main {
    public static void main(String[] args) {
        Grinder grinder = new Grinder();
        Boiler boiler = new Boiler();
        Pump pump = new Pump(boiler);
        MilkSteamer steamer = new MilkSteamer();

        Till till = new Till(grinder, boiler, pump, steamer);
        MobileApp app = new MobileApp(grinder, boiler, pump, steamer);
        System.out.println("till: " + till.latte());
        System.out.println("app:  " + app.latte());
    }
}
