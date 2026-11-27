package dailygrind.stations;

import java.util.Objects;
import java.util.Optional;

/** A station on the bar, such as the espresso station, staffed by zero or one barista. */
public final class Station {
    private final String name;

    public Station(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String name() {
        return name;
    }

    public Optional<Barista> barista() {
        throw new UnsupportedOperationException("Return the barista at this station, if any");
    }

    public void assign(Barista barista) {
        throw new UnsupportedOperationException("Link this station and the barista both ways, freeing their old links");
    }

    public void release() {
        throw new UnsupportedOperationException("Unlink this station and its barista, on both sides");
    }
}
