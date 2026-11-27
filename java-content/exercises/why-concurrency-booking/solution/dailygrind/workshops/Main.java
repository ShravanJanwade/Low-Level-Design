package dailygrind.workshops;

import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;

/** Maya and Sam tap "book seat A1" in the app at the same moment. */
public class Main {
    private static final long PRICE_CENTS = 1_500;
    private static final long CARD_PROVIDER_DELAY_MS = 20;

    public static void main(String[] args) throws InterruptedException {
        List<String> seats = List.of("A1", "A2", "B1", "B2");
        BookingService service = new BookingService(seats, PRICE_CENTS, Main::slowCharge);
        CountDownLatch tap = new CountDownLatch(1);
        AtomicInteger refused = new AtomicInteger(); // a counter that is safe to share between threads

        Thread maya = customer(service, "Maya", tap, refused);
        Thread sam = customer(service, "Sam", tap, refused);
        tap.countDown();
        maya.join();
        sam.join();

        System.out.println("Requests refused: " + refused.get());
        System.out.println("Takings: " + service.takingsCents() + " cents");
    }

    private static Thread customer(
            BookingService service, String name, CountDownLatch tap, AtomicInteger refused) {
        Thread thread =
                new Thread(
                        () -> {
                            try {
                                tap.await();
                                service.book("A1", name);
                            } catch (SeatTakenException e) {
                                refused.incrementAndGet();
                            } catch (InterruptedException e) {
                                Thread.currentThread().interrupt();
                            }
                        });
        thread.start();
        return thread;
    }

    /** Stands in for the card provider, which takes a moment to answer. */
    private static void slowCharge(String customer, long amountCents, String reference) {
        try {
            Thread.sleep(CARD_PROVIDER_DELAY_MS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
