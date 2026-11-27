package onlineauction.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import onlineauction.ManualClock;
import onlineauction.exception.AuctionNotFoundException;
import onlineauction.exception.BidTooLowException;
import onlineauction.exception.NotAllowedException;
import onlineauction.strategy.FixedIncrement;

@DisplayName("AuctionHouse, parts 1 and 2, hidden cases")
class AuctionHouseHiddenTest {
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
    @DisplayName("an auction needs a seller, an item and a starting price of at least one cent")
    void auctionValidation() {
        assertThrows(IllegalArgumentException.class, () -> house.createAuction(" ", "Lamp", 1_000, 0, HOUR));
        assertThrows(IllegalArgumentException.class, () -> house.createAuction("sam", "", 1_000, 0, HOUR));
        assertThrows(IllegalArgumentException.class, () -> house.createAuction("sam", "Lamp", 0, 0, HOUR));
        assertEquals("A2", house.createAuction("sam", "Lamp", 1, 0, HOUR), "refused auctions use up no id");
    }

    @Test
    @DisplayName("an unknown auction id throws AuctionNotFoundException")
    void unknownAuction() {
        assertThrows(AuctionNotFoundException.class, () -> house.bid("A9", "ana", 5_000));
        assertThrows(AuctionNotFoundException.class, () -> house.highestBid("A9"));
        assertThrows(AuctionNotFoundException.class, () -> house.bids("A9"));
        assertThrows(AuctionNotFoundException.class, () -> house.minimumBid("A9"));
    }

    @Test
    @DisplayName("a refused bid changes nothing and tells nobody")
    void refusedBidChangesNothing() {
        house.bid(camera, "ana", 5_000);

        assertThrows(BidTooLowException.class, () -> house.bid(camera, "ben", 5_050));
        assertThrows(NotAllowedException.class, () -> house.bid(camera, "sam", 9_000));

        assertEquals(1, house.bids(camera).size());
        assertEquals(List.of(), heard);
        assertEquals("ben", house.bid(camera, "ben", 5_100).bidderId());
    }

    @Test
    @DisplayName("the first bid tells nobody, because nobody was leading")
    void firstBidTellsNobody() {
        house.bid(camera, "ana", 5_000);

        assertEquals(List.of(), heard);
    }

    @Test
    @DisplayName("every listener hears every outbid notice")
    void everyListener() {
        List<String> second = new ArrayList<>();
        house.addListener((bidderId, newLeader) -> second.add(bidderId));
        house.bid(camera, "ana", 5_000);
        house.bid(camera, "ben", 5_500);
        house.bid(camera, "cy", 6_000);

        assertEquals(List.of("ana outbid by ben", "ben outbid by cy"), heard);
        assertEquals(List.of("ana", "ben"), second);
    }

    @Test
    @DisplayName("the increment comes from the policy, priced on the current highest bid")
    void incrementFromPolicy() {
        AuctionHouse tenPercent = new AuctionHouse(highest -> highest / 10, clock);
        String lamp = tenPercent.createAuction("sam", "Lamp", 1_000, 0, HOUR);
        tenPercent.bid(lamp, "ana", 2_000);

        assertEquals(2_200, tenPercent.minimumBid(lamp));
        assertThrows(BidTooLowException.class, () -> tenPercent.bid(lamp, "ben", 2_199));
    }

    @Test
    @DisplayName("bids on different auctions are kept apart")
    void auctionsApart() {
        String lamp = house.createAuction("sam", "Lamp", 1_000, 0, HOUR);
        house.bid(camera, "ana", 5_000);

        house.bid(lamp, "ana", 1_000);

        assertEquals(1, house.bids(camera).size());
        assertEquals(1, house.bids(lamp).size());
        assertEquals(1, house.bids(lamp).get(0).sequence());
    }

    @Test
    @DisplayName("a bidder needs a name, and the house needs a policy")
    void requiredArguments() {
        assertThrows(IllegalArgumentException.class, () -> house.bid(camera, " ", 5_000));
        assertThrows(NullPointerException.class, () -> new AuctionHouse(null, clock));
        assertThrows(NullPointerException.class, () -> house.addListener(null));
    }
}
