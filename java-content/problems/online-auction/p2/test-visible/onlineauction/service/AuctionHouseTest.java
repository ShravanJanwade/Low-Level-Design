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
import onlineauction.exception.BidTooLowException;
import onlineauction.exception.NotAllowedException;
import onlineauction.model.Bid;
import onlineauction.strategy.FixedIncrement;

/** Sam sells a camera starting at 50.00, and every bid must beat the highest by at least 1.00. */
@DisplayName("AuctionHouse, parts 1 and 2")
class AuctionHouseTest {
    private static final Duration HOUR = Duration.ofHours(1);

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final AuctionHouse house = new AuctionHouse(new FixedIncrement(100), clock);
    private final List<String> heard = new ArrayList<>();
    private String camera;

    @BeforeEach
    void oneAuction() {
        house.addListener((bidderId, newLeader) -> heard.add(bidderId + " outbid by " + newLeader.bidderId()));
        camera = house.createAuction("sam", "Vintage camera", 5_000, 0, HOUR);
    }

    @Test
    @DisplayName("auctions get the ids A1, A2 and so on, and start with no bids")
    void newAuctions() {
        String lamp = house.createAuction("sam", "Desk lamp", 1_000, 0, HOUR);

        assertEquals("A1", camera);
        assertEquals("A2", lamp);
        assertEquals(Optional.empty(), house.highestBid(camera));
        assertEquals(List.of(), house.bids(camera));
    }

    @Test
    @DisplayName("the first bid must be at least the starting price")
    void firstBidAtLeastStartingPrice() {
        assertThrows(BidTooLowException.class, () -> house.bid(camera, "ana", 4_999));

        Bid bid = house.bid(camera, "ana", 5_000);

        assertEquals(new Bid(camera, 1, "ana", 5_000), bid);
    }

    @Test
    @DisplayName("each later bid must beat the highest bid by at least the increment")
    void laterBidsBeatTheIncrement() {
        house.bid(camera, "ana", 5_000);

        assertThrows(BidTooLowException.class, () -> house.bid(camera, "ben", 5_099));
        Bid bid = house.bid(camera, "ben", 5_100);

        assertEquals(2, bid.sequence());
        assertEquals(Optional.of(bid), house.highestBid(camera));
    }

    @Test
    @DisplayName("minimumBid shows the least the next bid may be")
    void minimumBid() {
        assertEquals(5_000, house.minimumBid(camera));
        house.bid(camera, "ana", 6_000);

        assertEquals(6_100, house.minimumBid(camera));
    }

    @Test
    @DisplayName("bids are kept oldest first, each with the next sequence number")
    void bidHistory() {
        house.bid(camera, "ana", 5_000);
        house.bid(camera, "ben", 5_500);
        house.bid(camera, "ana", 7_000);

        assertEquals(
                List.of(new Bid(camera, 1, "ana", 5_000), new Bid(camera, 2, "ben", 5_500), new Bid(camera, 3, "ana", 7_000)),
                house.bids(camera));
    }

    @Test
    @DisplayName("the seller cannot bid, and the highest bidder cannot bid against themselves")
    void forbiddenBids() {
        assertThrows(NotAllowedException.class, () -> house.bid(camera, "sam", 5_000));
        house.bid(camera, "ana", 5_000);

        assertThrows(NotAllowedException.class, () -> house.bid(camera, "ana", 6_000));
        assertEquals(1, house.bids(camera).size());
    }

    @Test
    @DisplayName("the bidder who was leading is told they were outbid")
    void outbidNotice() {
        house.bid(camera, "ana", 5_000);

        house.bid(camera, "ben", 5_500);

        assertEquals(List.of("ana outbid by ben"), heard);
    }
}
