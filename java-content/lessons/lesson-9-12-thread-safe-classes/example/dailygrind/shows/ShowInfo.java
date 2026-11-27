package dailygrind.shows;

import java.util.Objects;

/** What a show is. It never changes once announced, so every thread may share it freely. */
public record ShowInfo(String id, String title, int seats, long priceCents) {
    public ShowInfo {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(title, "title");
        if (seats <= 0) {
            throw new IllegalArgumentException("A show needs at least one seat: " + seats);
        }
        if (priceCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative: " + priceCents);
        }
    }
}
