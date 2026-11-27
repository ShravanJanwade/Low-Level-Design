package movieticketbooking.exception;

/** Thrown when a show id names no listed show. */
public final class ShowNotFoundException extends RuntimeException {
    public ShowNotFoundException(String showId) {
        super("No show with id " + showId);
    }
}
