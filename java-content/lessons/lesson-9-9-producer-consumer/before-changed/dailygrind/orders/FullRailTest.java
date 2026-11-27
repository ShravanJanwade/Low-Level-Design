package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("A full rail")
class FullRailTest {
    @Test
    @DisplayName("a sixth order waits until the barista takes a ticket")
    void sixthOrderWaits() throws InterruptedException {
        List<Order> rail = new ArrayList<>();
        Till till = new Till(rail);
        Barista barista = new Barista(rail);
        for (int i = 0; i < 5; i++) {
            till.placeOrder("latte");
        }
        Thread sixth = new Thread(() -> placeQuietly(till));
        sixth.setDaemon(true);
        sixth.start();
        waitUntilWaiting(sixth);

        barista.makeNext();
        sixth.join(5_000);

        assertFalse(sixth.isAlive(), "the sixth order should go on once a space frees up");
        assertEquals(5, rail.size());
    }

    private static void placeQuietly(Till till) {
        try {
            till.placeOrder("mocha");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static void waitUntilWaiting(Thread thread) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (thread.getState() != Thread.State.WAITING) {
            if (System.nanoTime() > deadline) {
                fail("the sixth order should wait while five tickets are on the rail");
            }
            Thread.sleep(1);
        }
    }
}
