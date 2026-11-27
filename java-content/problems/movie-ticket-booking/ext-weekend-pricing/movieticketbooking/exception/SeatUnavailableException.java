package movieticketbooking.exception;

import java.util.List;

/** Thrown when a customer asks for seats that someone else already has; it names every one of them. */
public final class SeatUnavailableException extends RuntimeException {
    public SeatUnavailableException(List<String> seatIds) {
        super("Already taken: " + String.join(", ", seatIds));
    }
}
