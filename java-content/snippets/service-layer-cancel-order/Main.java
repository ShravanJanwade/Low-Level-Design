import java.time.Duration;
import java.time.LocalDateTime;

public class Main {
    record Booking(String id, LocalDateTime start, long depositCents) {
        boolean hasStarted(LocalDateTime now) {
            return !now.isBefore(start);
        }

        long refundCents(LocalDateTime now) {
            return Duration.between(now, start).toHours() >= 24 ? depositCents : 0;
        }
    }

    static long cancel(Booking booking, LocalDateTime now) {
        System.out.println("found " + booking.id());
        if (booking.hasStarted(now)) {
            throw new IllegalStateException(booking.id() + " has started");
        }
        long refund = booking.refundCents(now);
        System.out.println("deleted " + booking.id());
        if (refund > 0) {
            System.out.println("refunded " + refund);
        }
        return refund;
    }

    public static void main(String[] args) {
        LocalDateTime now = LocalDateTime.of(2026, 11, 27, 19, 0);
        cancel(new Booking("B-1", now.plusHours(30), 3000), now);
        cancel(new Booking("B-2", now.plusHours(2), 3000), now);
        try {
            cancel(new Booking("B-3", now.minusHours(1), 3000), now);
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}
