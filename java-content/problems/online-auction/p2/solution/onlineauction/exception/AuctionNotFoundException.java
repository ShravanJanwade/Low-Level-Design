package onlineauction.exception;

/** Thrown when an auction id was never created in this house. */
public final class AuctionNotFoundException extends RuntimeException {
    public AuctionNotFoundException(String auctionId) {
        super("No auction " + auctionId);
    }
}
