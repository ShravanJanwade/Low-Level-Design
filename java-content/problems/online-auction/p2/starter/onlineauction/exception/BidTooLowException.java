package onlineauction.exception;

/** Thrown when a bid is below the least the auction will accept next. */
public final class BidTooLowException extends RuntimeException {
    public BidTooLowException(String auctionId, long amountCents, long minimumCents) {
        super("A bid of " + amountCents + " cents on " + auctionId + " is too low: the least is " + minimumCents);
    }
}
