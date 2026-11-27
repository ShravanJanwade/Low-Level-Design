package onlineauction.service;

import onlineauction.model.Bid;

/** Hears what happens in the auction house: a bidder losing the lead, and how each auction ends. */
public interface AuctionListener {
    /** The bidder no longer has the highest bid: newLeader beat it. */
    void outbid(String bidderId, Bid newLeader);

    /** The auction closed and the winning bid met the reserve. */
    default void sold(String auctionId, String sellerId, Bid winningBid) {}

    /** The auction closed without a bid that met the reserve. */
    default void unsold(String auctionId, String sellerId) {}
}
