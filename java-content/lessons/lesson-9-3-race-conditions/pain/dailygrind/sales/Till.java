package dailygrind.sales;

import java.util.Objects;

/** One till. Every customer buys a coffee and asks for a croissant. */
public final class Till {
    private final CupCounter cups;
    private final PastryCase pastries;

    public Till(CupCounter cups, PastryCase pastries) {
        this.cups = Objects.requireNonNull(cups, "cups");
        this.pastries = Objects.requireNonNull(pastries, "pastries");
    }

    /** Rings up one customer; returns true if they got a croissant too. */
    public boolean ringUp() {
        cups.record();
        return pastries.sellCroissant();
    }
}
