package onlineauction.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import onlineauction.model.Bid;

/** A listener that keeps a message for each user, in the order the events happened. */
public final class Inbox implements AuctionListener {
    private final Map<String, List<String>> messagesByUser = new HashMap<>(); // guarded by this

    @Override
    public synchronized void outbid(String bidderId, Bid newLeader) {
        add(bidderId, "outbid on " + newLeader.auctionId() + " by " + newLeader.bidderId() + " at " + money(newLeader.amountCents()));
    }

    @Override
    public synchronized void sold(String auctionId, String sellerId, Bid winningBid) {
        add(winningBid.bidderId(), "won " + auctionId + " for " + money(winningBid.amountCents()));
        add(sellerId, auctionId + " sold to " + winningBid.bidderId() + " for " + money(winningBid.amountCents()));
    }

    @Override
    public synchronized void unsold(String auctionId, String sellerId) {
        add(sellerId, auctionId + " did not sell");
    }

    public synchronized List<String> messagesFor(String userId) {
        return List.copyOf(messagesByUser.getOrDefault(userId, List.of()));
    }

    private void add(String userId, String message) {
        messagesByUser.computeIfAbsent(userId, id -> new ArrayList<>()).add(message);
    }

    static String money(long cents) {
        return String.format("%d.%02d", cents / 100, cents % 100);
    }
}
