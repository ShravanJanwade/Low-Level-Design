package parkinglot;

/** Thrown when a car arrives and every spot is taken. */
public final class LotFullException extends RuntimeException {
    public LotFullException(String plate) {
        super("No free spot for " + plate);
    }
}
