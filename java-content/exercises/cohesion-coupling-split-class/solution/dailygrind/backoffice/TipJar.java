package dailygrind.backoffice;

import java.util.ArrayList;
import java.util.List;

/** The tip jar: tips in cents, shared evenly between the staff on shift. */
public final class TipJar {
    private long totalCents;

    public void addTip(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("A tip must be positive");
        }
        totalCents += cents;
    }

    public long totalCents() {
        return totalCents;
    }

    /** Splits the jar evenly; the first shares get any leftover cents. */
    public List<Long> split(int staff) {
        if (staff <= 0) {
            throw new IllegalArgumentException("Split between at least one person");
        }
        List<Long> shares = new ArrayList<>();
        for (int i = 0; i < staff; i++) {
            shares.add(totalCents / staff + (i < totalCents % staff ? 1 : 0));
        }
        return shares;
    }
}
