package onlineauction.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import onlineauction.exception.AuctionClosedException;
import onlineauction.exception.BidTooLowException;
import onlineauction.exception.NotAllowedException;
import onlineauction.strategy.IncrementPolicy;

/** One item for sale: its prices, its end time, where it is in its life, and every bid it accepted. */
public final class Auction {
    private final String id;
    private final String sellerId;
    private final String item;
    private final long startingPriceCents;
    private final long reservePriceCents;
    private final Instant endsAt;
    private final List<Bid> bids = new ArrayList<>();
    private AuctionStatus status = AuctionStatus.OPEN;

    public Auction(String id, String sellerId, String item, long startingPriceCents, long reservePriceCents, Instant endsAt) {
        this.id = Objects.requireNonNull(id, "id");
        this.sellerId = Objects.requireNonNull(sellerId, "sellerId");
        this.item = Objects.requireNonNull(item, "item");
        this.endsAt = Objects.requireNonNull(endsAt, "endsAt");
        if (startingPriceCents < 1) {
            throw new IllegalArgumentException("A starting price must be at least one cent, got " + startingPriceCents);
        }
        if (reservePriceCents < 0) {
            throw new IllegalArgumentException("A reserve price cannot be negative, got " + reservePriceCents);
        }
        this.startingPriceCents = startingPriceCents;
        this.reservePriceCents = reservePriceCents;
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

    public Instant endsAt() {
        return endsAt;
    }

    public AuctionStatus status() {
        return status;
    }

    public Optional<Bid> highestBid() {
        return bids.isEmpty() ? Optional.empty() : Optional.of(bids.get(bids.size() - 1));
    }

    public List<Bid> bids() {
        return List.copyOf(bids);
    }

    /** The highest bid, once the auction has closed as SOLD. */
    public Optional<Bid> winningBid() {
        return status == AuctionStatus.SOLD ? highestBid() : Optional.empty();
    }

    /** The least the next bid may be: the starting price, then the highest bid plus the policy's increment. */
    public long minimumBid(IncrementPolicy increments) {
        return highestBid()
                .map(top -> top.amountCents() + increments.minimumIncrement(top.amountCents()))
                .orElse(startingPriceCents);
    }

    /** Checks a bid that arrived at the given moment against the rules, and records it as the new highest. */
    public Bid accept(String bidderId, long amountCents, IncrementPolicy increments, Instant arrivedAt) {
        if (status != AuctionStatus.OPEN || !arrivedAt.isBefore(endsAt)) {
            throw new AuctionClosedException(id);
        }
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

    /** Closes the auction if it is still open and its end time has come: SOLD when the reserve is met, else UNSOLD. */
    public boolean closeIfEndedAt(Instant now) {
        if (status != AuctionStatus.OPEN || now.isBefore(endsAt)) {
            return false;
        }
        boolean reserveMet = highestBid().filter(top -> top.amountCents() >= reservePriceCents).isPresent();
        status = reserveMet ? AuctionStatus.SOLD : AuctionStatus.UNSOLD;
        return true;
    }

    /** Withdraws the auction, which is allowed only while it is open and nobody has bid. */
    public void cancel() {
        if (status != AuctionStatus.OPEN) {
            throw new AuctionClosedException(id);
        }
        if (!bids.isEmpty()) {
            throw new IllegalStateException(id + " has bids, so it can no longer be cancelled");
        }
        status = AuctionStatus.CANCELLED;
    }
}
