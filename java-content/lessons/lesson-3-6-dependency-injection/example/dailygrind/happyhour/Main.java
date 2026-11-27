package dailygrind.happyhour;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;

/** The composition root: it creates every object the till needs and wires them together. */
public class Main {
    private static final ZoneId LONDON = ZoneId.of("Europe/London");

    public static void main(String[] args) {
        Till afternoon = openTill(Clock.fixed(Instant.parse("2026-11-20T15:30:00Z"), LONDON));
        Till evening = openTill(Clock.fixed(Instant.parse("2026-11-20T18:00:00Z"), LONDON));

        System.out.println(afternoon.ring("latte", 450));
        System.out.println(evening.ring("latte", 450));
        try {
            evening.ring("bacon roll", 350);
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }

    /** Builds the object graph. A live café passes Clock.system(LONDON) instead of a fixed clock. */
    static Till openTill(Clock clock) {
        return new Till(new BreakfastMenu(clock), new HappyHour(clock), new ReceiptPrinter(clock));
    }
}
