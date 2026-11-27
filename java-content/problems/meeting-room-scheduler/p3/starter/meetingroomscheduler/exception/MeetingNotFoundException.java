package meetingroomscheduler.exception;

/** Thrown for a meeting id that was never booked or is already cancelled. */
public final class MeetingNotFoundException extends RuntimeException {
    public MeetingNotFoundException(String meetingId) {
        super("No booked meeting has the id " + meetingId);
    }
}
