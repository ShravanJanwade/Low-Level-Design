package ridesharing.model;

import java.util.Objects;

/** A free driver as the matcher sees them: who they are and where they last reported being. */
public record Driver(String id, Location location) {
    public Driver {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(location, "location");
    }
}
