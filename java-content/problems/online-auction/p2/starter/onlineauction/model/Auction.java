package onlineauction.model;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import onlineauction.exception.BidTooLowException;
import onlineauction.exception.NotAllowedException;
import onlineauction.strategy.IncrementPolicy;

/** One item for sale: who sells it, its starting price and every bid it accepted, lowest first. */
public final class Auction {
    private final String id;
    private final String sellerId;
    private final String item;
    private final long startingPriceCents;
    private final List<Bid> bids = new ArrayList<>();

    public Auction(String id, String sellerId, String item, long startingPriceCents) {
        this.id = Objects.requireNonNull(id, "id");
        this.sellerId = Objects.requireNonNull(sellerId, "sellerId");
        this.item = Objects.requireNonNull(item, "item");
        if (startingPriceCents < 1) {
            throw new IllegalArgumentException("A starting price must be at least one cent, got " + startingPriceCents);
        }
        this.startingPriceCents = startingPriceCents;
    }

    public String id() {
        return id;
    }

    public String sellerId() {
        return sellerId;
    }

    public String item() {
        return item;
    }

    public Optional<Bid> highestBid() {
        return bids.isEmpty() ? Optional.empty() : Optional.of(bids.get(bids.size() - 1));
    }

    public List<Bid> bids() {
        return List.copyOf(bids);
    }

    /** The least the next bid may be: the starting price, then the highest bid plus the policy's increment. */
    public long minimumBid(IncrementPolicy increments) {
        return highestBid()
                .map(top -> top.amountCents() + increments.minimumIncrement(top.amountCents()))
                .orElse(startingPriceCents);
    }

    /** Checks the bid against the rules and records it as the new highest bid. */
    public Bid accept(String bidderId, long amountCents, IncrementPolicy increments) {
        if (sellerId.equals(bidderId)) {
            throw new NotAllowedException(bidderId + " is selling " + id + " and cannot bid on it");
        }
        if (highestBid().filter(top -> top.bidderId().equals(bidderId)).isPresent()) {
            throw new NotAllowedException(bidderId + " already has the highest bid on " + id);
        }
        long minimum = minimumBid(increments);
        if (amountCents < minimum) {
            throw new BidTooLowException(id, amountCents, minimum);
        }
        Bid bid = new Bid(id, bids.size() + 1, bidderId, amountCents);
        bids.add(bid);
        return bid;
    }
}
