package onlineauction.exception;

/** Thrown when an auction has ended, closed or been cancelled, and so takes no more bids. */
public final class AuctionClosedException extends RuntimeException {
    public AuctionClosedException(String auctionId) {
        super(auctionId + " is not taking bids");
    }
}
