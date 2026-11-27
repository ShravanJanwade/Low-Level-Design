package meetingroomscheduler.exception;

/** Thrown when no room that seats everyone is free for the whole meeting. */
public final class NoRoomAvailableException extends RuntimeException {
    public NoRoomAvailableException(String message) {
        super(message);
    }
}
