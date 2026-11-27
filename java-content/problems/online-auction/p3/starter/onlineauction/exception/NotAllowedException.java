package onlineauction.exception;

/** Thrown when someone tries what the rules forbid, such as bidding on their own auction. */
public final class NotAllowedException extends RuntimeException {
    public NotAllowedException(String message) {
        super(message);
    }
}
