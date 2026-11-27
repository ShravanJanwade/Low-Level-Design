package dailygrind.stations;

import java.util.Objects;
import java.util.Optional;

/** A barista, who works at zero or one station. Station keeps both ends of that link in step. */
public final class Barista {
    private final String name;
    private Station station;

    public Barista(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String name() {
        return name;
    }

    public Optional<Station> station() {
        return Optional.ofNullable(station);
    }

    /** Package-private, so only Station, the owning side, can change this end of the link. */
    void linkTo(Station newStation) {
        this.station = newStation;
    }
}
