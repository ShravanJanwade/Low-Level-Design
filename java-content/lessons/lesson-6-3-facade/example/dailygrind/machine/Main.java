package dailygrind.machine;

/** Wires the parts once; after that, anyone can ask the machine for a drink by name. */
public class Main {
    public static void main(String[] args) {
        Boiler boiler = new Boiler();
        CoffeeMachine machine = new CoffeeMachine(new Grinder(), boiler, new Pump(boiler), new MilkSteamer());

        System.out.println(machine.latte());
        System.out.println(machine.espresso());
    }
}
