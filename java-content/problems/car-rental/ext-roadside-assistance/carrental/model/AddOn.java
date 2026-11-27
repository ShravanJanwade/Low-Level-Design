package carrental.model;

/** The extras a customer can add to a reservation, each with its receipt label and price. Leave this file as it is. */
public enum AddOn {
    INSURANCE("Insurance", 1_500, true),
    GPS("GPS", 500, true),
    CHILD_SEAT("Child seat", 2_000, false),
    ROADSIDE("Roadside assistance", 300, true);

    private final String label;
    private final long cents;
    private final boolean perDay;

    AddOn(String label, long cents, boolean perDay) {
        this.label = label;
        this.cents = cents;
        this.perDay = perDay;
    }

    /** The item name on the receipt. */
    public String label() {
        return label;
    }

    /** The price for a rental of so many days: per day for insurance, GPS and roadside help, once for a child seat. */
    public long priceCents(int days) {
        return perDay ? cents * days : cents;
    }
}
