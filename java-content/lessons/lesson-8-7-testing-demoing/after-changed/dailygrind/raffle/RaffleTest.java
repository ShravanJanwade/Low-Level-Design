package dailygrind.raffle;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Raffle")
class RaffleTest {
    private static final List<String> MEMBERS = List.of("Maya", "Sam", "Ada", "Ben");

    private final FakeClock clock = new FakeClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final Raffle raffle = new Raffle(clock, new Random(42));

    @Test
    @DisplayName("the same seed draws the same winner")
    void sameSeedSameWinner() {
        Raffle again = new Raffle(clock, new Random(42));

        assertEquals(raffle.draw(MEMBERS).winner(), again.draw(MEMBERS).winner());
    }

    @Test
    @DisplayName("the winner is always one of the members")
    void winnerIsAMember() {
        for (int week = 0; week < 20; week++) {
            assertTrue(MEMBERS.contains(raffle.draw(MEMBERS).winner()));
        }
    }

    @Test
    @DisplayName("a voucher drawn on Monday lasts until the next Monday")
    void lastsAWeek() {
        Voucher voucher = raffle.draw(MEMBERS);

        assertEquals(LocalDate.of(2026, 3, 9), voucher.lastDay());
    }

    @Test
    @DisplayName("a voucher is accepted on its last day")
    void acceptedOnLastDay() {
        Voucher voucher = raffle.draw(MEMBERS);
        clock.advance(Duration.ofDays(7));

        assertEquals(Redemption.ACCEPTED, raffle.redeem(voucher.code()));
    }

    @Test
    @DisplayName("a voucher is refused the day after its last day")
    void refusedTheDayAfter() {
        Voucher voucher = raffle.draw(MEMBERS);
        clock.advance(Duration.ofDays(8));

        assertEquals(Redemption.EXPIRED, raffle.redeem(voucher.code()));
    }

    @Test
    @DisplayName("a voucher can be used only once")
    void usedOnlyOnce() {
        Voucher voucher = raffle.draw(MEMBERS);
        raffle.redeem(voucher.code());

        assertEquals(Redemption.ALREADY_USED, raffle.redeem(voucher.code()));
    }

    @Test
    @DisplayName("a draw with no members is rejected")
    void noMembers() {
        assertThrows(IllegalArgumentException.class, () -> raffle.draw(List.of()));
    }
}
