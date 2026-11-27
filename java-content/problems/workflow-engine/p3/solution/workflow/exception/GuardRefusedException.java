package workflow.exception;

/** Thrown when the table has rows for the event in this state, but every one of their guards refuses it. */
public final class GuardRefusedException extends RuntimeException {
    public GuardRefusedException(String event, String state) {
        super(event + " in " + state + " was refused by every guard");
    }
}
