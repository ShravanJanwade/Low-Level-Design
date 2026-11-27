package onlineauction.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import onlineauction.ManualClock;
import onlineauction.exception.AuctionClosedException;
import onlineauction.model.AuctionStatus;
import onlineauction.model.Bid;
import onlineauction.strategy.FixedIncrement;

/** It is 09:00. Sam's camera starts at 50.00 with a reserve of 80.00 and ends at 10:00. */
@DisplayName("AuctionHouse closing, part 2")
class ClosingTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final AuctionHouse house = new AuctionHouse(new FixedIncrement(100), clock);
    private final List<String> heard = new ArrayList<>();
    private String camera;

    @BeforeEach
    void oneAuction() {
        house.addListener(new AuctionListener() {
            @Override
            public void outbid(String bidderId, Bid newLeader) {}

            @Override
            public void sold(String auctionId, String sellerId, Bid winningBid) {
                heard.add(auctionId + " sold by " + sellerId + " to " + winningBid.bidderId());
            }

            @Override
            public void unsold(String auctionId, String sellerId) {
                heard.add(auctionId + " unsold by " + sellerId);
            }
        });
        camera = house.createAuction("sam", "Vintage camera", 5_000, 8_000, Duration.ofHours(1));
    }

    @Test
    @DisplayName("an auction stays open until closeEnded runs at or after its end time")
    void openUntilClosed() {
        clock.advance(Duration.ofMinutes(59));
        assertEquals(List.of(), house.closeEnded());
        assertEquals(AuctionStatus.OPEN, house.status(camera));

        clock.advance(Duration.ofMinutes(1));

        assertEquals(List.of(camera), house.closeEnded());
        assertEquals(AuctionStatus.UNSOLD, house.status(camera));
    }

    @Test
    @DisplayName("closing sells to the highest bidder when the highest bid meets the reserve")
    void soldWhenReserveMet() {
        house.bid(camera, "ana", 6_000);
        Bid top = house.bid(camera, "ben", 8_000);
        clock.advance(Duration.ofHours(1));

        house.closeEnded();

        assertEquals(AuctionStatus.SOLD, house.status(camera));
        assertEquals(Optional.of(top), house.winner(camera));
        assertEquals(List.of(camera + " sold by sam to ben"), heard);
    }

    @Test
    @DisplayName("an auction whose highest bid misses the reserve closes unsold, with no winner")
    void unsoldBelowReserve() {
        house.bid(camera, "ana", 7_999);
        clock.advance(Duration.ofHours(1));

        house.closeEnded();

        assertEquals(AuctionStatus.UNSOLD, house.status(camera));
        assertEquals(Optional.empty(), house.winner(camera));
        assertEquals(List.of(camera + " unsold by sam"), heard);
    }

    @Test
    @DisplayName("a bid at or after the end time is refused, even before closing runs")
    void lateBidRefused() {
        clock.advance(Duration.ofHours(1));

        assertThrows(AuctionClosedException.class, () -> house.bid(camera, "ana", 9_000));
        assertEquals(AuctionStatus.OPEN, house.status(camera));
        assertEquals(List.of(), house.bids(camera));
    }

    @Test
    @DisplayName("closeEnded closes only the auctions that have ended, in id order")
    void closesOnlyEnded() {
        String lamp = house.createAuction("sam", "Lamp", 1_000, 0, Duration.ofMinutes(30));
        String radio = house.createAuction("ted", "Radio", 2_000, 0, Duration.ofMinutes(20));
        clock.advance(Duration.ofMinutes(30));

        assertEquals(List.of(lamp, radio), house.closeEnded());
        assertEquals(AuctionStatus.OPEN, house.status(camera));
    }

    @Test
    @DisplayName("the seller can cancel an open auction that has no bids")
    void cancel() {
        house.cancel("sam", camera);

        assertEquals(AuctionStatus.CANCELLED, house.status(camera));
        assertThrows(AuctionClosedException.class, () -> house.bid(camera, "ana", 6_000));
    }
}
