package dailygrind.cards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("A busy card")
class BusyCardTest {
    @Test
    @DisplayName("a transfer gives up when another thread keeps a card locked")
    void givesUpWhenBusy() throws InterruptedException {
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);
        CountDownLatch holding = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        Thread other = new Thread(() -> holdLock(ben, holding, release));
        other.setDaemon(true);
        other.start();
        holding.await(5, TimeUnit.SECONDS);

        try {
            assertThrows(CardsBusyException.class, () -> new CardTransfers().transfer(ana, ben, 500));
        } finally {
            release.countDown();
        }
        other.join(5_000);

        assertEquals(2_000, ana.balanceCents());
    }

    private static void holdLock(GiftCard card, CountDownLatch holding, CountDownLatch release) {
        card.lock().lock();
        try {
            holding.countDown();
            release.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            card.lock().unlock();
        }
    }
}
