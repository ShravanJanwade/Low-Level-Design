package dailygrind.shifts;

/** Gets the morning shift ready. Build a Shift here once its constructor exists. */
public class Main {
    public static void main(String[] args) {
        Manager maya = new Manager("Maya");
        Barista ana = new Barista("Ana");
        Grinder grinder = new Grinder("G-7");
        System.out.println(maya.name() + " runs the shift; " + ana.name() + " is on bar");
        System.out.println("Grinder " + grinder.serialNumber() + " is clean");
    }
}
