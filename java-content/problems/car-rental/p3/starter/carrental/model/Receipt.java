package carrental.model;

import java.util.List;
import java.util.Objects;

/** What a customer pays when they bring a car back: one line per charge, and their total. */
public record Receipt(String reservationId, String plate, List<ChargeLine> lines) {
    public Receipt {
        Objects.requireNonNull(reservationId, "reservationId");
        Objects.requireNonNull(plate, "plate");
        lines = List.copyOf(lines);
    }

    public long totalCents() {
        return lines.stream().mapToLong(ChargeLine::cents).sum();
    }
}
