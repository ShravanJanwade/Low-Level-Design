package vendingmachine.exception;

/** Thrown when a customer chooses a slot that has nothing left in it. */
public final class SoldOutException extends RuntimeException {
    public SoldOutException(String code) {
        super("Slot " + code + " is sold out");
    }
}
