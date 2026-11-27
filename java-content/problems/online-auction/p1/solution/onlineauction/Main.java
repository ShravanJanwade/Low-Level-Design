package onlineauction;

import onlineauction.exception.BidTooLowException;
import onlineauction.exception.NotAllowedException;
import onlineauction.model.Bid;
import onlineauction.service.AuctionHouse;
import onlineauction.service.Inbox;
import onlineauction.strategy.FixedIncrement;

/** Runs part 1: one camera for sale, bids that rise and bids that are refused, and an outbid notice. */
public final class Main {
    public static void main(String[] args) {
        AuctionHouse house = new AuctionHouse(new FixedIncrement(100));
        Inbox inbox = new Inbox();
        house.addListener(inbox);
        String camera = house.createAuction("sam", "Vintage camera", 5_000);
        System.out.println(camera + ": vintage camera from sam, starting at 50.00, bids rise by at least 1.00");

        bid(house, camera, "ana", 5_000);
        bid(house, camera, "ben", 5_050);
        bid(house, camera, "ben", 5_500);
        bid(house, camera, "sam", 6_000);
        bid(house, camera, "ben", 6_000);
        System.out.println("ana's inbox: " + inbox.messagesFor("ana"));
        Bid top = house.highestBid(camera).orElseThrow();
        System.out.println("Highest bid: " + top.bidderId() + " at " + money(top.amountCents())
                + ", the next bid must be at least " + money(house.minimumBid(camera)));
    }

    private static void bid(AuctionHouse house, String auctionId, String bidderId, long cents) {
        try {
            Bid bid = house.bid(auctionId, bidderId, cents);
            System.out.println(bidderId + " bids " + money(cents) + ": accepted as bid " + bid.sequence());
        } catch (BidTooLowException | NotAllowedException refused) {
            System.out.println(bidderId + " bids " + money(cents) + ": refused, " + refused.getMessage());
        }
    }

    static String money(long cents) {
        return String.format("%d.%02d", cents / 100, cents % 100);
    }
}
