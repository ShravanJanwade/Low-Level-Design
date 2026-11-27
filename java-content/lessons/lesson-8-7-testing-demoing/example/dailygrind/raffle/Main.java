package dailygrind.raffle;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Random;

/** The demo: the raffle's story in the order it happens, the same on every run. */
public class Main {
    private static final long SEED = 42;

    public static void main(String[] args) {
        FakeClock clock = new FakeClock(Instant.parse("2026-03-02T09:00:00Z"));
        Raffle raffle = new Raffle(clock, new Random(SEED));
        List<String> members = List.of("Maya", "Sam", "Ada", "Ben");

        Voucher first = raffle.draw(members);
        say(clock, first.winner() + " wins " + first.code() + ", good until " + first.lastDay());
        clock.advance(Duration.ofDays(7));
        say(clock, "redeem " + first.code() + " on its last day: " + raffle.redeem(first.code()));
        say(clock, "redeem " + first.code() + " again: " + raffle.redeem(first.code()));

        Voucher second = raffle.draw(members);
        say(clock, second.winner() + " wins " + second.code() + ", good until " + second.lastDay());
        clock.advance(Duration.ofDays(8));
        say(clock, "redeem " + second.code() + " a day late: " + raffle.redeem(second.code()));
    }

    private static void say(FakeClock clock, String line) {
        System.out.println(LocalDate.now(clock) + "  " + line);
    }
}
