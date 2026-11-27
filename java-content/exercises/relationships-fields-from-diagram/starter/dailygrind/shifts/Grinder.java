package dailygrind.shifts;

/** A coffee grinder. A grinder is a kind of equipment. */
public final class Grinder extends Equipment {
    public Grinder(String serialNumber) {
        super(serialNumber);
    }

    public String grind(String drink) {
        return "beans for a " + drink + " (grinder " + serialNumber() + ")";
    }
}
