package dailygrind.refunds;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;

/** A morning at the refund desk: four requests, four answers. */
public class Main {
    public static void main(String[] args) {
        Instant now = Instant.parse("2026-11-21T09:00:00Z");
        RefundDesk desk = new RefundDesk(Clock.fixed(now, ZoneOffset.UTC));
        desk.record(new Sale("R-101", 900, now.minus(Duration.ofHours(2))));
        desk.record(new Sale("R-102", 4_500, now.minus(Duration.ofHours(3))));
        desk.record(new Sale("R-099", 450, now.minus(Duration.ofDays(3))));

        System.out.println(desk.refund(new RefundRequest("R-101", 450, false)));
        System.out.println(desk.refund(new RefundRequest("R-101", 450, false)));
        System.out.println(desk.refund(new RefundRequest("R-102", 4_500, false)));
        System.out.println(desk.refund(new RefundRequest("R-099", 450, false)));
    }
}
