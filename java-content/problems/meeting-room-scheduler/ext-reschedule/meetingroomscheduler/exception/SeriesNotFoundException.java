package meetingroomscheduler.exception;

/** Thrown for a series id that was never booked or is already cancelled. */
public final class SeriesNotFoundException extends RuntimeException {
    public SeriesNotFoundException(String seriesId) {
        super("No booked series has the id " + seriesId);
    }
}
