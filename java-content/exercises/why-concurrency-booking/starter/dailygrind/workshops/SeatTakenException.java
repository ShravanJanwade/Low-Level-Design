package dailygrind.workshops;

/** Thrown when someone asks for a seat that is already booked. Leave this file as it is. */
public class SeatTakenException extends RuntimeException {
    public SeatTakenException(String seat) {
        super("Seat " + seat + " is already booked");
    }
}
