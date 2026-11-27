package dailygrind.seating;

import java.util.concurrent.atomic.AtomicBoolean;

/** Ben books a seat while Ana is still choosing; Ana's pick must not wipe out Ben's booking. */
public class Main {
    public static void main(String[] args) {
        ShowSeats seats = new ShowSeats(40);
        long cySaw = seats.current().version();

        AtomicBoolean benHasBooked = new AtomicBoolean();
        SeatChooser anaChooses =
                map -> {
                    int seat = map.firstFree();
                    if (benHasBooked.compareAndSet(false, true)) {
                        seats.book(map.version(), seat, "Ben");
                        System.out.println("Ben booked seat " + seat + " while Ana was choosing");
                    }
                    return seat;
                };
        System.out.println("Ana got seat " + seats.bookChosen("Ana", anaChooses));

        Seats now = seats.current();
        System.out.println("Seat 1: " + now.holderOf(1).orElse("free"));
        System.out.println("Seat 2: " + now.holderOf(2).orElse("free"));
        System.out.println("Version: " + now.version());
        try {
            seats.book(cySaw, 10, "Cy");
            System.out.println("Cy booked seat 10 from version " + cySaw);
        } catch (StaleVersionException stale) {
            System.out.println("Cy: " + stale.getMessage());
        }
    }
}
