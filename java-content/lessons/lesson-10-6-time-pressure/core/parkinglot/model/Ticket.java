package parkinglot.model;

import java.util.Objects;

/** A parking ticket: its number, the car's plate and the spot the car was given. */
public record Ticket(int number, String plate, int spot) {
    public Ticket {
        Objects.requireNonNull(plate, "plate");
        if (number < 1 || spot < 1) {
            throw new IllegalArgumentException("ticket and spot numbers start at 1");
        }
    }
}
