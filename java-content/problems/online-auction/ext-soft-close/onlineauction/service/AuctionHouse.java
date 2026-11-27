package onlineauction.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import onlineauction.exception.AuctionNotFoundException;
import onlineauction.exception.NotAllowedException;
import onlineauction.model.Auction;
import onlineauction.model.AuctionStatus;
import onlineauction.model.Bid;
import onlineauction.strategy.IncrementPolicy;

/**
 * The auction house: sellers list items, bidders bid until the end time, and closing picks the
 * winners. Safe for many threads: each auction is its own lock, and listeners hear after it is free.
 */
public final class AuctionHouse {
    private final IncrementPolicy increments;
    private final Clock clock;
    private final Map<String, Auction> auctions = new ConcurrentHashMap<>();
    private final List<Auction> inOrder = new CopyOnWriteArrayList<>();
    private final List<AuctionListener> listeners = new CopyOnWriteArrayList<>();
    private final AtomicInteger auctionCount = new AtomicInteger();

    public AuctionHouse(IncrementPolicy increments, Clock clock) {
        this.increments = Objects.requireNonNull(increments, "increments");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Lists an item until now plus the length, and returns the auction's id: "A1", then "A2" and so on. */
    public String createAuction(String sellerId, String item, long startingPriceCents, long reservePriceCents, Duration length) {
        requireText(sellerId, "seller");
        requireText(item, "item");
        if (length == null || length.isZero() || length.isNegative() || startingPriceCents < 1 || reservePriceCents < 0) {
            throw new IllegalArgumentException("An auction needs a positive length, a starting price and a reserve of zero or more");
        }
        String id = "A" + auctionCount.incrementAndGet();
        Auction auction = new Auction(id, sellerId, item, startingPriceCents, reservePriceCents, clock.instant().plus(length));
        auctions.put(id, auction);
        inOrder.add(auction);
        return id;
    }

    /** Places a bid that counts from the moment it arrives; the bidder who loses the lead is told afterwards. */
    public Bid bid(String auctionId, String bidderId, long amountCents) {
        Instant arrivedAt = clock.instant();
        requireText(bidderId, "bidder");
        Auction auction = auction(auctionId);
        Bid bid = auction.accept(bidderId, amountCents, increments, arrivedAt);
        if (bid.sequence() > 1) {
            String lost = auction.bid(bid.sequence() - 1).bidderId();
            listeners.forEach(listener -> listener.outbid(lost, bid));
        }
        return bid;
    }

    /** Closes every open auction whose end time has passed, in id order, and returns their ids. */
    public List<String> closeEnded() {
        Instant now = clock.instant();
        List<Auction> closed = new ArrayList<>();
        for (Auction auction : inOrder) {
            if (auction.closeIfEndedAt(now)) {
                closed.add(auction);
            }
        }
        closed.forEach(this::announce);
        return closed.stream().map(Auction::id).toList();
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
