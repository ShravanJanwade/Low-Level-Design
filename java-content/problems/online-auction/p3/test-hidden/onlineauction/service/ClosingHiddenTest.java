package onlineauction.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import onlineauction.ManualClock;
import onlineauction.exception.AuctionClosedException;
import onlineauction.exception.NotAllowedException;
import onlineauction.model.AuctionStatus;
import onlineauction.strategy.FixedIncrement;

/** It is 09:00. Sam's camera starts at 50.00 with a reserve of 80.00 and ends at 10:00. */
@DisplayName("AuctionHouse closing, part 2, hidden cases")
class ClosingHiddenTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final AuctionHouse house = new AuctionHouse(new FixedIncrement(100), clock);
    private String camera;

    @BeforeEach
    void oneAuction() {
        camera = house.createAuction("sam", "Vintage camera", 5_000, 8_000, Duration.ofHours(1));
    }

    @Test
    @DisplayName("a bid one moment before the end still counts")
    void lastMomentBid() {
        clock.advance(Duration.ofHours(1).minusNanos(1));

        house.bid(camera, "ana", 9_000);
        clock.advance(Duration.ofNanos(1));
        house.closeEnded();

        assertEquals("ana", house.winner(camera).orElseThrow().bidderId());
    }

    @Test
    @DisplayName("a highest bid exactly at the reserve meets it")
    void reserveMetExactly() {
        house.bid(camera, "ana", 8_000);
        clock.advance(Duration.ofHours(1));

        house.closeEnded();

        assertEquals(AuctionStatus.SOLD, house.status(camera));
    }

    @Test
    @DisplayName("a sold or unsold auction refuses bids, and closing twice closes nothing more")
    void closedAuctionsStayClosed() {
        clock.advance(Duration.ofHours(1));
        house.closeEnded();

        assertEquals(List.of(), house.closeEnded());
        assertThrows(AuctionClosedException.class, () -> house.bid(camera, "ana", 9_000));
        assertEquals(AuctionStatus.UNSOLD, house.status(camera));
    }

    @Test
    @DisplayName("only the seller may cancel, only before anyone bids, and only while open")
    void cancelRules() {
        assertThrows(NotAllowedException.class, () -> house.cancel("ana", camera));
        house.bid(camera, "ana", 6_000);
        assertThrows(IllegalStateException.class, () -> house.cancel("sam", camera));

        String lamp = house.createAuction("sam", "Lamp", 1_000, 0, Duration.ofMinutes(30));
        house.cancel("sam", lamp);
        assertThrows(AuctionClosedException.class, () -> house.cancel("sam", lamp));
        assertEquals(AuctionStatus.OPEN, house.status(camera));
    }

    @Test
    @DisplayName("a cancelled auction is never closed and has no winner")
    void cancelledNeverCloses() {
        house.cancel("sam", camera);
        clock.advance(Duration.ofHours(2));

        assertEquals(List.of(), house.closeEnded());
        assertEquals(AuctionStatus.CANCELLED, house.status(camera));
        assertEquals(Optional.empty(), house.winner(camera));
    }

    @Test
    @DisplayName("an auction needs a positive length and a reserve of zero or more")
    void createValidation() {
        assertThrows(IllegalArgumentException.class, () -> house.createAuction("sam", "Lamp", 1_000, 0, Duration.ZERO));
        assertThrows(IllegalArgumentException.class, () -> house.createAuction("sam", "Lamp", 1_000, 0, Duration.ofMinutes(-5)));
        assertThrows(IllegalArgumentException.class, () -> house.createAuction("sam", "Lamp", 1_000, -1, Duration.ofMinutes(5)));
        assertEquals("A2", house.createAuction("sam", "Lamp", 1_000, 0, Duration.ofMinutes(5)));
    }

    @Test
    @DisplayName("an auction with no reserve sells to any bid, and with no bid closes unsold")
    void noReserve() {
        String lamp = house.createAuction("sam", "Lamp", 1_000, 0, Duration.ofMinutes(30));
        String radio = house.createAuction("sam", "Radio", 1_000, 0, Duration.ofMinutes(30));
        house.bid(lamp, "ana", 1_000);
        clock.advance(Duration.ofMinutes(30));

        house.closeEnded();

        assertEquals(AuctionStatus.SOLD, house.status(lamp));
        assertEquals(AuctionStatus.UNSOLD, house.status(radio));
    }

    @Test
    @DisplayName("the end time is measured from when the auction was created")
    void endsRelativeToCreation() {
        clock.advance(Duration.ofMinutes(45));
        String lamp = house.createAuction("sam", "Lamp", 1_000, 0, Duration.ofMinutes(30));
        clock.advance(Duration.ofMinutes(20));

        assertEquals(List.of(camera), house.closeEnded());
        assertEquals(AuctionStatus.OPEN, house.status(lamp));
    }
}
