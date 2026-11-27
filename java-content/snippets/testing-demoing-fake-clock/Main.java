import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;

public class Main {
    static class FakeClock extends Clock {
        private Instant now;

        FakeClock(Instant start) {
            now = start;
        }

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            throw new UnsupportedOperationException();
        }
    }

    public static void main(String[] args) {
        FakeClock clock = new FakeClock(Instant.parse("2026-03-02T09:00:00Z"));
        LocalDate lastDay = LocalDate.now(clock).plusDays(7);

        clock.advance(Duration.ofDays(7));
        System.out.println(!LocalDate.now(clock).isAfter(lastDay));
        clock.advance(Duration.ofHours(15));
        System.out.println(!LocalDate.now(clock).isAfter(lastDay));
        System.out.println(LocalDate.now(clock));
    }
}
