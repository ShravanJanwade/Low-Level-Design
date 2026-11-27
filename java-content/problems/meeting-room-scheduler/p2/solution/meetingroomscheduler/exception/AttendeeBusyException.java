package meetingroomscheduler.exception;

import meetingroomscheduler.model.Meeting;

/** Thrown when an attendee already has a meeting that overlaps the requested time. */
public final class AttendeeBusyException extends RuntimeException {
    public AttendeeBusyException(String attendee, Meeting clash) {
        super(attendee + " is already in " + clash.title() + " (" + clash.id() + ") at " + clash.slot());
    }
}
