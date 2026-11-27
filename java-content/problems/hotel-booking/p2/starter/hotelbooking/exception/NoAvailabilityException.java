package hotelbooking.exception;

import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;

/** Thrown when some night of a stay has no room of the type left to sell. */
public final class NoAvailabilityException extends RuntimeException {
    public NoAvailabilityException(RoomType type, Stay stay) {
        super("No " + type + " room is free for every night from " + stay);
    }
}
