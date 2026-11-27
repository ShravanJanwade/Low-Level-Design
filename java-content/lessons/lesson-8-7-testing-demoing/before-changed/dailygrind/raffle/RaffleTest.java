package dailygrind.raffle;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Raffle")
class RaffleTest {
    private final FakeClock clock = new FakeClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final Raffle raffle = new Raffle(clock);
    private final List<String> members = List.of("Maya", "Sam", "Ada", "Ben");

    @Test
    @DisplayName("the winner is one of the members")
    void winnerIsAMember() {
        Voucher voucher = raffle.draw(members);

        assertTrue(members.contains(voucher.winner()));
    }

    @Test
    @DisplayName("a new voucher is accepted once")
    void acceptedOnce() {
        Voucher voucher = raffle.draw(members);

        assertEquals(Redemption.ACCEPTED, raffle.redeem(voucher.code()));
        assertEquals(Redemption.ALREADY_USED, raffle.redeem(voucher.code()));
    }

    @Test
    @DisplayName("a voucher is refused the day after its last day")
    void expired() {
        Voucher voucher = raffle.draw(members);
        clock.advance(Duration.ofDays(8));

        assertEquals(Redemption.EXPIRED, raffle.redeem(voucher.code()));
    }
}
