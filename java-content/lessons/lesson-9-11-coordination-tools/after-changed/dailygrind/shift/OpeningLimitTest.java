package dailygrind.shift;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The opening time limit")
class OpeningLimitTest {
    @Test
    @DisplayName("the doors open anyway when a job is still running at the limit")
    void opensAtTheLimit() throws InterruptedException {
        CountDownLatch stuck = new CountDownLatch(1);
        List<OpeningJob> jobs =
                List.of(new OpeningJob("menu", () -> awaitQuietly(stuck)), new OpeningJob("tills", () -> {}));
        boolean allDone;
        try {
            allDone = new MorningOpening(Duration.ofMillis(50)).open(jobs);
        } finally {
            stuck.countDown();
        }

        assertFalse(allDone);
    }

    @Test
    @DisplayName("open reports true when every job finishes in time")
    void reportsAllDone() throws InterruptedException {
        List<OpeningJob> jobs = List.of(new OpeningJob("tills", () -> {}));

        assertTrue(new MorningOpening(Duration.ofSeconds(5)).open(jobs));
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
