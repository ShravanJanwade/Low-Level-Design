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
        return new Snapshot(Map.copyOf(cups), tipCents);
    }

    /** Puts the cups and the tip back exactly as they were when the snapshot was taken. */
    public void restore(Snapshot snapshot) {
        Objects.requireNonNull(snapshot, "snapshot");
        cups.clear();
        cups.putAll(snapshot.cups);
        tipCents = snapshot.tipCents;
    }

    /** A frozen copy of a cart's state. Only Cart may read what is inside. */
    public static final class Snapshot {
        private final Map<String, Integer> cups;
        private final long tipCents;

        private Snapshot(Map<String, Integer> cups, long tipCents) {
            this.cups = cups;
            this.tipCents = tipCents;
        }
    }
}
