package dailygrind.raffle;

import java.time.Clock;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;

/** A candidate's demo. It runs, but its output can change from one run to the next. */
public final class RaffleDemo {
    private RaffleDemo() {}

    public static void show(List<String> members) {
        Raffle raffle = new Raffle(Clock.systemDefaultZone(), new Random());
        Set<String> entrants = new HashSet<>(members);
        for (String member : entrants) {
            System.out.println("Entered: " + member);
        }
        Voucher voucher = raffle.draw(List.copyOf(entrants));
        System.out.println(voucher.winner() + " wins, good until " + voucher.lastDay());
        System.out.println("Raffle object: " + raffle);
    }
}
