package dailygrind.fleet;

/** Builds the café's delivery vehicles, by hand or from a line of the fleet list. */
public final class Vehicles {
    private Vehicles() {}

    public static Vehicle bike() {
        return new Bike();
    }

    public static Vehicle scooter() {
        return new Scooter();
    }

    public static Vehicle van(int racks) {
        return new Van(racks);
    }

    /** Reads one line of the fleet list: a code such as "VAN" and the number of racks fitted. */
    public static Vehicle fromCode(String code, int racks) {
        return switch (code) {
            case "BIKE" -> bike();
            case "SCOOTER" -> scooter();
            case "VAN" -> van(racks);
            default -> throw new IllegalArgumentException("Unknown vehicle code: " + code);
        };
    }
}
