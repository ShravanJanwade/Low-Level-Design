package onlineauction.model;

import java.util.Objects;

/** An accepted bid: its auction, its place among that auction's bids (1 for the first), the bidder and the amount. */
public record Bid(String auctionId, int sequence, String bidderId, long amountCents) {
    public Bid {
        Objects.requireNonNull(auctionId, "auctionId");
        Objects.requireNonNull(bidderId, "bidderId");
        if (sequence < 1) {
            throw new IllegalArgumentException("A bid's sequence starts at 1, got " + sequence);
        }
        if (amountCents < 1) {
            throw new IllegalArgumentException("A bid must be at least one cent, got " + amountCents);
        }
    }
}
