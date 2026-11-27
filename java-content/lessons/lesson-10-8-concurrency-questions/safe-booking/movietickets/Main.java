package movietickets;

import java.util.List;
import java.util.Set;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/** Two users book seat A7 at the same moment, a thousand times over; each time, exactly one of them wins. */
public final class Main {
    private static final int ROUNDS = 1_000;

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        ExecutorService users = Executors.newFixedThreadPool(2);
        int doubleBookings = 0;
        try {
            for (int round = 0; round < ROUNDS; round++) {
                if (winners(new Show("Dune", Set.of("A7")), users) != 1) {
                    doubleBookings++;
                }
            }
        } finally {
            users.shutdown();
        }
        System.out.println(ROUNDS + " rounds of two users booking seat A7 at once");
        System.out.println("rounds with exactly one booking: " + (ROUNDS - doubleBookings));
        System.out.println("double bookings: " + doubleBookings);
    }

    /** Releases both users together and counts how many bookings succeeded. */
    private static int winners(Show show, ExecutorService users) throws InterruptedException, ExecutionException {
        CountDownLatch start = new CountDownLatch(1);
        List<Future<Boolean>> results = List.of(
                users.submit(() -> bookAfter(start, show, "ana")),
                users.submit(() -> bookAfter(start, show, "bo")));
        start.countDown();
        int wins = 0;
        for (Future<Boolean> result : results) {
            if (result.get()) {
                wins++;
            }
        }
        return wins;
    }

    private static boolean bookAfter(CountDownLatch start, Show show, String user) throws InterruptedException {
        start.await();
        return show.book("A7", user);
    }
}
