package dailygrind.waitlist.model;

import java.util.Objects;

/** A party waiting for a table: their ticket number, their name and how many they are. */
public record WaitingParty(int ticket, String name, int size) {
    public static final int MAX_SIZE = 8;

    public WaitingParty {
        Objects.requireNonNull(name, "name");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A waiting party needs a name");
        }
        if (size < 1 || size > MAX_SIZE) {
            throw new IllegalArgumentException("Parties of 1 to " + MAX_SIZE + " can wait, got " + size);
        }
    }

    /** True when the party fits around a table with this many free seats. */
    public boolean fits(int freeSeats) {
        return size <= freeSeats;
    }
}
