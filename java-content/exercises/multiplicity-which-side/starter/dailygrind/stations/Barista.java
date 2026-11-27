package dailygrind.stations;

import java.util.Objects;
import java.util.Optional;

/** A barista, who works at zero or one station. */
public final class Barista {
    private final String name;

    public Barista(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String name() {
        return name;
    }

    public Optional<Station> station() {
        throw new UnsupportedOperationException("Return the station this barista works at, if any");
    }
}
