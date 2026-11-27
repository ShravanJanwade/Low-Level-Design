package onlineauction.model;

/** Where an auction is in its life. Only an open auction takes bids; the other three are final. */
public enum AuctionStatus {
    /** Taking bids until its end time. */
    OPEN,
    /** Closed with a highest bid that met the reserve. */
    SOLD,
    /** Closed with no bid, or no bid that met the reserve. */
    UNSOLD,
    /** Withdrawn by the seller before anyone bid. */
    CANCELLED
}
