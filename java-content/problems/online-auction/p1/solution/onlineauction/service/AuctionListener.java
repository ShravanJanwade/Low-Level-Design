package onlineauction.service;

import onlineauction.model.Bid;

/** Hears what happens in the auction house, such as a bidder losing the lead. */
public interface AuctionListener {
    /** The bidder no longer has the highest bid: newLeader beat it. */
    void outbid(String bidderId, Bid newLeader);
}
