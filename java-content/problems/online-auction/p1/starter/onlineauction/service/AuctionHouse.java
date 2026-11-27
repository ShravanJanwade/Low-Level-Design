package onlineauction.service;

import java.util.List;
import java.util.Optional;
import onlineauction.model.Bid;
import onlineauction.strategy.IncrementPolicy;

/** The auction house: sellers list items, bidders bid, and a bidder who loses the lead is told. */
public final class AuctionHouse {

    public AuctionHouse(IncrementPolicy increments) {
        throw new UnsupportedOperationException("Part 1: keep the increment policy and start with no auctions");
    }

    /** Lists an item and returns the auction's id: "A1", then "A2" and so on. */
    public String createAuction(String sellerId, String item, long startingPriceCents) {
        throw new UnsupportedOperationException("Part 1: list the item and return its auction id");
    }

    /** Places a bid; if it takes the lead from someone, every listener hears that they were outbid. */
    public Bid bid(String auctionId, String bidderId, long amountCents) {
        throw new UnsupportedOperationException("Part 1: check the bid, record it and tell the bidder who lost the lead");
    }

    public Optional<Bid> highestBid(String auctionId) {
        throw new UnsupportedOperationException("Part 1: the highest bid, if there is one");
    }

    /** The auction's accepted bids, oldest first. */
    public List<Bid> bids(String auctionId) {
        throw new UnsupportedOperationException("Part 1: every accepted bid, oldest first");
    }

    /** The least the next bid on the auction may be. */
    public long minimumBid(String auctionId) {
        throw new UnsupportedOperationException("Part 1: the starting price, or the highest bid plus the increment");
    }

    public void addListener(AuctionListener listener) {
        throw new UnsupportedOperationException("Part 1: remember the listener");
    }
}
