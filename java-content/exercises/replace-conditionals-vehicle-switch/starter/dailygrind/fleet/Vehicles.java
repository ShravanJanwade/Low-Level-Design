package dailygrind.fleet;

/** Builds the café's delivery vehicles, by hand or from a line of the fleet list. */
public final class Vehicles {
    private Vehicles() {}

    public static Vehicle bike() {
        return new Vehicle("BIKE", 0);
    }

    public static Vehicle scooter() {
        return new Vehicle("SCOOTER", 0);
    }

    public static Vehicle van(int racks) {
        return new Vehicle("VAN", racks);
    }

    /** Reads one line of the fleet list: a code such as "VAN" and the number of racks fitted. */
    public static Vehicle fromCode(String code, int racks) {
        return new Vehicle(code, racks);
    }
}
