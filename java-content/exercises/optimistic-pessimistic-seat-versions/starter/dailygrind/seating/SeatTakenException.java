package dailygrind.seating;

/** Thrown when someone tries to book a seat that already has a holder. */
public final class SeatTakenException extends IllegalStateException {
    public SeatTakenException(int seat, String holder) {
        super("Seat " + seat + " is taken by " + holder);
    }
}
