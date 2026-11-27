package onlineauction;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import onlineauction.exception.AuctionClosedException;
import onlineauction.exception.BidTooLowException;
import onlineauction.exception.NotAllowedException;
import onlineauction.model.Bid;
import onlineauction.service.AuctionHouse;
import onlineauction.service.Inbox;
import onlineauction.strategy.FixedIncrement;

/** Runs part 2: three auctions that end at set times, a reserve that is missed, a cancellation and two closings. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        AuctionHouse house = new AuctionHouse(new FixedIncrement(100), clock);
        Inbox inbox = new Inbox();
        house.addListener(inbox);
        String camera = house.createAuction("sam", "Vintage camera", 5_000, 8_000, Duration.ofHours(1));
        String lamp = house.createAuction("sam", "Desk lamp", 1_000, 1_500, Duration.ofMinutes(30));
        String radio = house.createAuction("ted", "Old radio", 2_000, 0, Duration.ofHours(1));
        System.out.println(camera + " camera ends 10:00 (reserve 80.00), " + lamp + " lamp ends 09:30 (reserve 15.00), "
                + radio + " radio ends 10:00");

        bid(house, clock, camera, "ana", 6_000);
        bid(house, clock, camera, "ben", 9_000);
        bid(house, clock, lamp, "cy", 1_200);
        clock.advance(Duration.ofMinutes(15));
        house.cancel("ted", radio);
        System.out.println(time(clock) + " ted cancels " + radio);
        clock.advance(Duration.ofMinutes(15));
        System.out.println(time(clock) + " closing: " + house.closeEnded());
        clock.advance(Duration.ofMinutes(15));
        bid(house, clock, camera, "dee", 9_500);
        clock.advance(Duration.ofMinutes(15));
        bid(house, clock, camera, "ana", 10_000);
        System.out.println(time(clock) + " closing: " + house.closeEnded());
        System.out.println("Statuses: " + camera + " " + house.status(camera) + ", " + lamp + " " + house.status(lamp)
                + ", " + radio + " " + house.status(radio));
        for (String user : new String[] {"ben", "dee", "sam"}) {
            System.out.println(user + "'s inbox: " + inbox.messagesFor(user));
        }
    }

    private static void bid(AuctionHouse house, ManualClock clock, String auctionId, String bidderId, long cents) {
        try {
            Bid bid = house.bid(auctionId, bidderId, cents);
            System.out.println(time(clock) + " " + bidderId + " bids " + money(cents) + " on " + auctionId + ": bid " + bid.sequence());
        } catch (AuctionClosedException | BidTooLowException | NotAllowedException refused) {
            System.out.println(time(clock) + " " + bidderId + " bids " + money(cents) + ": refused, " + refused.getMessage());
        }
    }

    static LocalTime time(ManualClock clock) {
        return LocalTime.ofInstant(clock.instant(), ZoneOffset.UTC);
    }

    static String money(long cents) {
        return String.format("%d.%02d", cents / 100, cents % 100);
    }
}
