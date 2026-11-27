package dailygrind.music;

import java.util.Objects;

/** One song on the café's background playlist. */
public record Track(String title, int seconds) {
    public Track {
        Objects.requireNonNull(title, "title");
        if (seconds <= 0) {
            throw new IllegalArgumentException("a track must have a length");
        }
    }
}
