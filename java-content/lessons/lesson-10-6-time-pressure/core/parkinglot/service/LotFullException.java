package parkinglot.service;

/** Thrown when a car arrives and every spot is taken. */
public final class LotFullException extends RuntimeException {
    public LotFullException(int spots) {
        super("all " + spots + " spots are taken");
    }
}
