package dailygrind.reservations;

import java.time.LocalTime;
import java.util.Objects;

/** One booking: who, how many people, and which time slot. */
public record Reservation(String name, int partySize, LocalTime time) {
    public Reservation {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(time, "time");
        if (partySize < 1) {
            throw new IllegalArgumentException("A party needs at least one person");
        }
    }
}
