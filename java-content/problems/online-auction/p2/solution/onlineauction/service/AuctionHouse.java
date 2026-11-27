package onlineauction.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import onlineauction.exception.AuctionNotFoundException;
import onlineauction.exception.NotAllowedException;
import onlineauction.model.Auction;
import onlineauction.model.AuctionStatus;
import onlineauction.model.Bid;
import onlineauction.strategy.IncrementPolicy;

/** The auction house: sellers list items, bidders bid until the end time, and closing picks the winners. */
public final class AuctionHouse {
    private final IncrementPolicy increments;
    private final Clock clock;
    private final Map<String, Auction> auctions = new LinkedHashMap<>();
    private final List<AuctionListener> listeners = new ArrayList<>();

    public AuctionHouse(IncrementPolicy increments, Clock clock) {
        this.increments = Objects.requireNonNull(increments, "increments");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Lists an item until now plus the length, and returns the auction's id: "A1", then "A2" and so on. */
    public String createAuction(String sellerId, String item, long startingPriceCents, long reservePriceCents, Duration length) {
        requireText(sellerId, "seller");
        requireText(item, "item");
        if (length == null || length.isZero() || length.isNegative()) {
            throw new IllegalArgumentException("An auction must last a while, got " + length);
        }
        String id = "A" + (auctions.size() + 1);
        auctions.put(id, new Auction(id, sellerId, item, startingPriceCents, reservePriceCents, clock.instant().plus(length)));
        return id;
    }

    /** Places a bid that counts from the moment it arrives; the bidder who loses the lead is told. */
    public Bid bid(String auctionId, String bidderId, long amountCents) {
        Instant arrivedAt = clock.instant();
        requireText(bidderId, "bidder");
        Auction auction = auction(auctionId);
        Optional<Bid> previous = auction.highestBid();
        Bid bid = auction.accept(bidderId, amountCents, increments, arrivedAt);
        previous.ifPresent(lost -> listeners.forEach(listener -> listener.outbid(lost.bidderId(), bid)));
        return bid;
    }

    /** Closes every open auction whose end time has passed, in id order, and returns their ids. */
    public List<String> closeEnded() {
        Instant now = clock.instant();
        List<String> closed = new ArrayList<>();
        for (Auction auction : auctions.values()) {
            if (auction.closeIfEndedAt(now)) {
                announce(auction);
                closed.add(auction.id());
            }
        }
        return closed;
    }

    /** The seller withdraws an open auction that nobody has bid on. */
    public void cancel(String sellerId, String auctionId) {
        Auction auction = auction(auctionId);
        if (!auction.sellerId().equals(sellerId)) {
            throw new NotAllowedException(sellerId + " is not selling " + auctionId);
        }
        auction.cancel();
    }

    public AuctionStatus status(String auctionId) {
        return auction(auctionId).status();
    }

    /** The winning bid, once the auction has closed as SOLD. */
    public Optional<Bid> winner(String auctionId) {
        return auction(auctionId).winningBid();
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

    private void announce(Auction auction) {
        Optional<Bid> winner = auction.winningBid();
        if (winner.isPresent()) {
            listeners.forEach(listener -> listener.sold(auction.id(), auction.sellerId(), winner.get()));
        } else {
            listeners.forEach(listener -> listener.unsold(auction.id(), auction.sellerId()));
        }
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
