package workflow.exception;

import workflow.model.Event;

/** Thrown when an event cannot be replayed; position counts from 1, and the cause says why. */
public final class ReplayException extends RuntimeException {
    private final int position;
    private final Event event;

    public ReplayException(int position, Event event, RuntimeException cause) {
        super("Event " + position + " (" + event.name() + ") could not be replayed: " + cause.getMessage(), cause);
        this.position = position;
        this.event = event;
    }

    public int position() {
        return position;
    }

    public Event event() {
        return event;
    }
}
