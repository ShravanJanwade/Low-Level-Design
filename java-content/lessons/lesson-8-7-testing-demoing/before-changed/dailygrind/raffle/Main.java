package dailygrind.raffle;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

/** The demo. The clock is under control now, but the winner still changes on every run. */
public class Main {
    public static void main(String[] args) {
        FakeClock clock = new FakeClock(Instant.parse("2026-03-02T09:00:00Z"));
        Raffle raffle = new Raffle(clock);
        List<String> members = List.of("Maya", "Sam", "Ada", "Ben");

        Voucher voucher = raffle.draw(members);
        System.out.println("Someone won: " + members.contains(voucher.winner()));
        System.out.println("Redeem now: " + raffle.redeem(voucher.code()));
        System.out.println("Redeem again: " + raffle.redeem(voucher.code()));

        Voucher late = raffle.draw(members);
        clock.advance(Duration.ofDays(8));
        System.out.println("Redeem a day late: " + raffle.redeem(late.code()));
    }
}
