package dailygrind.downloads;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicIntegerArray;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("PhotoDownloader")
class PhotoDownloaderTest {
    @Test
    @DisplayName("a download returns the photo the server sends")
    void returnsThePhoto() throws InterruptedException {
        PhotoDownloader downloader = new PhotoDownloader(PhotoDownloaderTest::photo, 3);

        assertArrayEquals(photo("latte.jpg"), downloader.download("latte.jpg"));
    }

    @Test
    @DisplayName("a download that fails still frees its slot")
    void failedDownloadFreesItsSlot() throws InterruptedException {
        PhotoServer server =
                name -> {
                    if (name.equals("broken.jpg")) {
                        throw new IllegalStateException("server error");
                    }
                    return photo(name);
                };
        PhotoDownloader downloader = new PhotoDownloader(server, 1);

        assertThrows(IllegalStateException.class, () -> downloader.download("broken.jpg"));
        assertEquals(1, downloader.freeSlots());
        assertTrue(
                downloader.tryDownload("latte.jpg", 1, TimeUnit.SECONDS).isPresent(),
                "the failed download should have given its slot back");
    }

    @Test
    @DisplayName("tryDownload gives up after the timeout when every slot is busy")
    void tryDownloadTimesOut() throws InterruptedException {
        GateServer server = new GateServer();
        PhotoDownloader downloader = new PhotoDownloader(server, 2);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        List<Thread> busy = new ArrayList<>();
        Optional<byte[]> extra;
        try {
            busy.add(startDaemon(() -> downloader.download("held-1.jpg"), problems));
            busy.add(startDaemon(() -> downloader.download("held-2.jpg"), problems));
            waitUntil(() -> server.inside() == 2, "two downloads should reach the server");
            extra = downloader.tryDownload("menu.jpg", 20, TimeUnit.MILLISECONDS);
        } finally {
            server.open();
        }
        joinAll(busy);

        assertTrue(extra.isEmpty(), "both slots are busy, so tryDownload should give up");
        assertEquals(List.of(), List.copyOf(problems));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("six downloads at once: three reach the server, three wait, and all six finish")
    void sixDownloadsAtOnce() throws InterruptedException {
        GateServer server = new GateServer();
        PhotoDownloader downloader = new PhotoDownloader(server, 3);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        AtomicIntegerArray asking = new AtomicIntegerArray(6);
        Map<Integer, byte[]> got = new ConcurrentHashMap<>();
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < 6; i++) {
            int number = i;
            threads.add(
                    startDaemon(
                            () -> {
                                start.await();
                                asking.set(number, 1);
                                got.put(number, downloader.download("held-" + number + ".jpg"));
                            },
                            problems));
        }

        start.countDown();
        int atServer;
        try {
            waitUntil(
                    () -> settled(threads, asking, server),
                    "each download should either reach the server or wait for a slot");
            atServer = server.inside();
        } finally {
            server.open();
        }
        joinAll(threads);

        assertEquals(3, atServer, "three slots: three downloads reach the server and three wait");
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(6, got.size(), "every waiting download should run once a slot frees up");
        assertEquals(3, server.mostInside());
    }

    static byte[] photo(String name) {
        return ("photo:" + name).getBytes(StandardCharsets.UTF_8);
    }

    /** A fake server that holds every request for a photo named held-... until the test opens it. */
    static final class GateServer implements PhotoServer {
        private final AtomicInteger inside = new AtomicInteger();
        private final AtomicInteger mostInside = new AtomicInteger();
        private final Set<Thread> fetching = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public byte[] fetch(String name) {
            mostInside.accumulateAndGet(inside.incrementAndGet(), Math::max);
            fetching.add(Thread.currentThread());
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

        int mostInside() {
            return mostInside.get();
        }

        boolean isFetching(Thread thread) {
            return fetching.contains(thread);
        }

        void open() {
            gate.countDown();
        }
    }

    /** True once every download is at the server, is waiting for a slot, or has stopped. */
    static boolean settled(List<Thread> threads, AtomicIntegerArray asking, GateServer server) {
        for (int i = 0; i < threads.size(); i++) {
            Thread thread = threads.get(i);
            boolean waiting = asking.get(i) == 1 && parked(thread);
            if (!server.isFetching(thread) && !waiting && thread.isAlive()) {
                return false;
            }
        }
        return true;
    }

    /** Work for a helper thread; anything it throws is recorded as a problem. */
    interface Work {
        void run() throws Exception;
    }

    static Thread startDaemon(Work work, Queue<String> problems) {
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

    static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
    }

    static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    static void joinAll(List<Thread> threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread thread : threads) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            assertFalse(thread.isAlive(), "a download is stuck; does every slot come back?");
        }
    }
}
