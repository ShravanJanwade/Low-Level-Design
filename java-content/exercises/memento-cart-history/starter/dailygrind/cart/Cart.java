package dailygrind.cart;

import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;

/** A cart that counts cups per drink and holds a tip. It saves and restores its own state. */
public final class Cart {
    private final Map<String, Integer> cups = new TreeMap<>();
    private long tipCents;

    public void add(String drink, int count) {
        Objects.requireNonNull(drink, "drink");
        if (count < 1) {
            throw new IllegalArgumentException("add at least one cup");
        }
        cups.merge(drink, count, Integer::sum);
    }

    public void remove(String drink) {
        cups.remove(drink);
    }

    public void setTip(long cents) {
        if (cents < 0) {
            throw new IllegalArgumentException("a tip cannot be negative");
        }
        tipCents = cents;
    }

    public int cupsOf(String drink) {
        return cups.getOrDefault(drink, 0);
    }

    public long tipCents() {
        return tipCents;
    }

    public String describe() {
        return cups + ", tip " + tipCents;
    }

    /** Returns a snapshot of the cups and the tip that later changes to this cart cannot touch. */
    public Snapshot save() {
        throw new UnsupportedOperationException("Return a new Snapshot holding a copy of the cups and the tip");
    }

    /** Puts the cups and the tip back exactly as they were when the snapshot was taken. */
    public void restore(Snapshot snapshot) {
        throw new UnsupportedOperationException("Replace the cups and the tip with the ones in the snapshot");
    }

    /** A frozen copy of a cart's state. Only Cart may read what is inside. */
    public static final class Snapshot {
        // Add private final fields for the cups and the tip, and take them in this constructor.
        private Snapshot() {}
    }
}
