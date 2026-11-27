package onlineauction;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import onlineauction.exception.BidTooLowException;
import onlineauction.model.Bid;
import onlineauction.service.AuctionHouse;
import onlineauction.service.Inbox;
import onlineauction.strategy.TieredIncrement;

/** Runs every part: a first bid, four bidders racing at the same moment, and closing picks the winner. */
public final class Main {
    public static void main(String[] args) throws InterruptedException {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        AuctionHouse house = new AuctionHouse(new TieredIncrement(), clock);
        Inbox inbox = new Inbox();
        house.addListener(inbox);
        String camera = house.createAuction("sam", "Vintage camera", 5_000, 8_000, Duration.ofHours(1));
        house.bid(camera, "ana", 5_000);
        System.out.println(camera + ": ana opens at 50.00. Ben, Cy, Dee and Eve now bid at the same moment");

        CountDownLatch start = new CountDownLatch(1);
        List<Thread> bidders = new ArrayList<>();
        Map<String, Long> offers = Map.of("ben", 6_000L, "cy", 7_000L, "dee", 9_000L, "eve", 8_000L);
        offers.forEach((bidder, cents) -> bidders.add(bidder(house, camera, bidder, cents, start)));
        start.countDown();
        for (Thread bidder : bidders) {
            bidder.join(TimeUnit.SECONDS.toMillis(5));
        }

        Bid top = house.highestBid(camera).orElseThrow();
        System.out.println("The lead went to " + top.bidderId() + " at " + money(top.amountCents())
                + ", and every accepted bid beat the one before: " + risesEveryTime(house.bids(camera)));
        clock.advance(Duration.ofHours(1));
        System.out.println("10:00 closing: " + house.closeEnded() + ", " + camera + " is " + house.status(camera));
        System.out.println("dee's inbox: " + inbox.messagesFor("dee"));
        System.out.println("sam's inbox: " + inbox.messagesFor("sam"));

        String painting = house.createAuction("sam", "Oil painting", 90_000, 0, Duration.ofHours(1));
        house.bid(painting, "ana", 99_000);
        System.out.println(painting + ": after a bid of 990.00 the next must be " + money(house.minimumBid(painting))
                + "; after 1,000.00 it must be 25.00 more");
    }

    private static Thread bidder(AuctionHouse house, String auctionId, String bidderId, long cents, CountDownLatch start) {
        Thread thread = new Thread(() -> {
            try {
                start.await();
                house.bid(auctionId, bidderId, cents);
            } catch (BidTooLowException outpaced) {
                // a higher bid got there first; this one changes nothing
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    private static boolean risesEveryTime(List<Bid> bids) {
        for (int i = 1; i < bids.size(); i++) {
            if (bids.get(i).amountCents() <= bids.get(i - 1).amountCents()) {
                return false;
            }
        }
        return true;
    }

    static String money(long cents) {
        return String.format("%d.%02d", cents / 100, cents % 100);
    }
}
