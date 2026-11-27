package dailygrind.stations;

import java.util.Objects;
import java.util.Optional;

/** A station on the bar, staffed by zero or one barista. It owns the two-way link. */
public final class Station {
    private final String name;
    private Barista barista;

    public Station(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String name() {
        return name;
    }

    public Optional<Barista> barista() {
        return Optional.ofNullable(barista);
    }

    public void assign(Barista newBarista) {
        Objects.requireNonNull(newBarista, "barista");
        if (newBarista == barista) {
            return;
        }
        release();
        newBarista.station().ifPresent(Station::release);
        barista = newBarista;
        newBarista.linkTo(this);
    }

    public void release() {
        if (barista == null) {
            return;
        }
        Barista leaving = barista;
        barista = null;
        leaving.linkTo(null);
    }
}
