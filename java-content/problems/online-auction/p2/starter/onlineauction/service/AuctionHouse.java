package onlineauction.service;

import java.time.Clock;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import onlineauction.exception.AuctionNotFoundException;
import onlineauction.model.Auction;
import onlineauction.model.AuctionStatus;
import onlineauction.model.Bid;
import onlineauction.strategy.IncrementPolicy;

/** The auction house: sellers list items, bidders bid, and a bidder who loses the lead is told. */
public final class AuctionHouse {
    private final IncrementPolicy increments;
    private final Map<String, Auction> auctions = new LinkedHashMap<>();
    private final List<AuctionListener> listeners = new ArrayList<>();

    public AuctionHouse(IncrementPolicy increments) {
        this.increments = Objects.requireNonNull(increments, "increments");
    }

    /** Part 2: a house that reads the time from the clock, so auctions can end. */
    public AuctionHouse(IncrementPolicy increments, Clock clock) {
        throw new UnsupportedOperationException("Part 2: keep the increment policy and the clock");
    }

    /** Part 2: lists an item until now plus the length, and returns the auction's id: "A1", then "A2" and so on. */
    public String createAuction(String sellerId, String item, long startingPriceCents, long reservePriceCents, Duration length) {
        throw new UnsupportedOperationException("Part 2: list the item with its reserve and its end time");
    }

    /** Part 2: closes every open auction whose end time has passed, in id order, and returns their ids. */
    public List<String> closeEnded() {
        throw new UnsupportedOperationException("Part 2: close the ended auctions and announce the results");
    }

    /** Part 2: the seller withdraws an open auction that nobody has bid on. */
    public void cancel(String sellerId, String auctionId) {
        throw new UnsupportedOperationException("Part 2: cancel the auction if the rules allow it");
    }

    /** Part 2: where the auction is in its life. */
    public AuctionStatus status(String auctionId) {
        throw new UnsupportedOperationException("Part 2: the auction's status");
    }

    /** Part 2: the winning bid, once the auction has closed as SOLD. */
    public Optional<Bid> winner(String auctionId) {
        throw new UnsupportedOperationException("Part 2: the winning bid, if the auction sold");
    }

    /** Lists an item and returns the auction's id: "A1", then "A2" and so on. */
    public String createAuction(String sellerId, String item, long startingPriceCents) {
        requireText(sellerId, "seller");
        requireText(item, "item");
        String id = "A" + (auctions.size() + 1);
        auctions.put(id, new Auction(id, sellerId, item, startingPriceCents));
        return id;
    }

    /** Places a bid; if it takes the lead from someone, every listener hears that they were outbid. */
    public Bid bid(String auctionId, String bidderId, long amountCents) {
        requireText(bidderId, "bidder");
        Auction auction = auction(auctionId);
        Optional<Bid> previous = auction.highestBid();
        Bid bid = auction.accept(bidderId, amountCents, increments);
        previous.ifPresent(lost -> listeners.forEach(listener -> listener.outbid(lost.bidderId(), bid)));
        return bid;
    }

    public Optional<Bid> highestBid(String auctionId) {
        return auction(auctionId).highestBid();
    }

    /** The auction's accepted bids, oldest first. */
    public List<Bid> bids(String auctionId) {
        return auction(auctionId).bids();
    }

    /** The least the next bid on the auction may be. */
    public long minimumBid(String auctionId) {
        return auction(auctionId).minimumBid(increments);
    }

    public void addListener(AuctionListener listener) {
        listeners.add(Objects.requireNonNull(listener, "listener"));
    }

    private Auction auction(String auctionId) {
        Auction auction = auctions.get(Objects.requireNonNull(auctionId, "auctionId"));
        if (auction == null) {
            throw new AuctionNotFoundException(auctionId);
        }
        return auction;
    }

    private static void requireText(String text, String what) {
        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException("The " + what + " must not be blank");
        }
    }
}
