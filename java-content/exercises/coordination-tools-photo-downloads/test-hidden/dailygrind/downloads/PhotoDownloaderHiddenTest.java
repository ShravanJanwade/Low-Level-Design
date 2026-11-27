package dailygrind.downloads;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("PhotoDownloader, hidden cases")
class PhotoDownloaderHiddenTest {
    @Test
    @DisplayName("rejects a limit below one")
    void rejectsBadLimit() {
        assertThrows(IllegalArgumentException.class, () -> new PhotoDownloader(PhotoDownloaderHiddenTest::photo, 0));
    }

    @Test
    @DisplayName("freeSlots counts the slots that are not in use")
    void freeSlotsCountsBusySlots() throws InterruptedException {
        HoldingServer server = new HoldingServer();
        PhotoDownloader downloader = new PhotoDownloader(server, 3);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        List<Thread> busy = new ArrayList<>();
        int free;
        try {
            busy.add(startDaemon(() -> downloader.download("held-1.jpg"), problems));
            busy.add(startDaemon(() -> downloader.download("held-2.jpg"), problems));
            waitUntil(() -> server.inside() == 2, "two downloads should reach the server");
            free = downloader.freeSlots();
        } finally {
            server.open();
        }
        joinAll(busy);

        assertEquals(1, free, "three slots with two downloads running leaves one free");
        assertEquals(List.of(), List.copyOf(problems));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a download that has to wait starts as soon as the busy one finishes")
    void waitingDownloadStartsWhenSlotFrees() throws InterruptedException {
        HoldingServer server = new HoldingServer();
        PhotoDownloader downloader = new PhotoDownloader(server, 1);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicBoolean asking = new AtomicBoolean();
        AtomicBoolean finished = new AtomicBoolean();
        Thread first = null;
        Thread second = null;
        boolean finishedEarly;
        try {
            first = startDaemon(() -> downloader.download("held-big.jpg"), problems);
            waitUntil(() -> server.inside() == 1, "the first download should reach the server");
            Thread waiting =
                    startDaemon(
                            () -> {
                                asking.set(true);
                                downloader.download("small.jpg");
                                finished.set(true);
                            },
                            problems);
            second = waiting;
            waitUntil(
                    () -> finished.get() || (asking.get() && parked(waiting)) || !waiting.isAlive(),
                    "the second download should either finish or wait for the only slot");
            finishedEarly = finished.get();
        } finally {
            server.open();
        }
        joinAll(List.of(first, second));

        assertFalse(finishedEarly, "with one slot, the second download must wait for the first");
        assertTrue(finished.get(), "the second download should run once the slot frees up");
        assertEquals(List.of(), List.copyOf(problems));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight threads, forty downloads each: never more than three at the server")
    void manyDownloadsStayUnderTheLimit() throws InterruptedException {
        AtomicInteger inside = new AtomicInteger();
        AtomicInteger mostInside = new AtomicInteger();
        PhotoServer server =
                name -> {
                    mostInside.accumulateAndGet(inside.incrementAndGet(), Math::max);
                    Thread.yield();
                    inside.decrementAndGet();
                    return photo(name);
                };
        PhotoDownloader downloader = new PhotoDownloader(server, 3);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> threads = new ArrayList<>();
        for (int t = 0; t < 8; t++) {
            int thread = t;
            threads.add(
                    startDaemon(
                            () -> {
                                start.await();
                                for (int i = 0; i < 40; i++) {
                                    String name = "photo-" + thread + "-" + i + ".jpg";
                                    if (!Arrays.equals(photo(name), downloader.download(name))) {
                                        problems.add("wrong bytes for " + name);
                                    }
                                }
                            },
                            problems));
        }

        start.countDown();
        joinAll(threads);

        assertEquals(List.of(), problems.stream().distinct().limit(3).toList());
        assertTrue(mostInside.get() <= 3, mostInside.get() + " downloads reached the server at once; the limit is 3");
        assertEquals(3, downloader.freeSlots());
    }

    @Test
    @DisplayName("tryDownload returns the photo at once when a slot is free")
    void tryDownloadWhenFree() throws InterruptedException {
        PhotoDownloader downloader = new PhotoDownloader(PhotoDownloaderHiddenTest::photo, 1);

        assertArrayEquals(photo("tea.jpg"), downloader.tryDownload("tea.jpg", 0, TimeUnit.MILLISECONDS).orElseThrow());
    }

    private static byte[] photo(String name) {
        return ("photo:" + name).getBytes(StandardCharsets.UTF_8);
    }

    /** A fake server that holds every request for a photo named held-... until the test opens it. */
    private static final class HoldingServer implements PhotoServer {
        private final AtomicInteger inside = new AtomicInteger();
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public byte[] fetch(String name) {
            inside.incrementAndGet();
            try {
                if (name.startsWith("held-")) {
                    gate.await(5, TimeUnit.SECONDS);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } finally {
                inside.decrementAndGet();
            }
            return photo(name);
        }

        int inside() {
            return inside.get();
        }

        void open() {
            gate.countDown();
        }
    }

    /** Work for a helper thread; anything it throws is recorded as a problem. */
    private interface Work {
        void run() throws Exception;
    }

    private static Thread startDaemon(Work work, Queue<String> problems) {
        Thread thread =
                new Thread(
                        () -> {
                            try {
                                work.run();
                            } catch (Exception e) {
                                problems.add(e.toString());
                            }
                        });
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    private static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
    }

    private static void waitUntil(BooleanSupplier condition, String message)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    private static void joinAll(List<Thread> threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread thread : threads) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            assertFalse(thread.isAlive(), "a download is stuck; does every slot come back?");
        }
    }
}
