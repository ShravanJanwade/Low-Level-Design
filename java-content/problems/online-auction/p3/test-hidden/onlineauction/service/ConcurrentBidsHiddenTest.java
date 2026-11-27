package onlineauction.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import onlineauction.ManualClock;
import onlineauction.exception.BidTooLowException;
import onlineauction.exception.NotAllowedException;
import onlineauction.model.Bid;
import onlineauction.strategy.FixedIncrement;
import onlineauction.strategy.IncrementPolicy;

@DisplayName("AuctionHouse, many bidders at once, hidden cases")
class ConcurrentBidsHiddenTest {
    /** Every thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final Queue<String> problems = new ConcurrentLinkedQueue<>();
    private final List<Thread> threads = new ArrayList<>();

    @Tag("concurrency")
    @Test
    @DisplayName("when two higher bids race, the bidder who was leading is told exactly once")
    void leaderToldOnce() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GatedIncrement increments = new GatedIncrement();
        AuctionHouse house = new AuctionHouse(increments, clock);
        Queue<String> told = new ConcurrentLinkedQueue<>();
        house.addListener((bidderId, newLeader) -> told.add(bidderId));
        String camera = house.createAuction("sam", "Camera", 5_000, 0, Duration.ofHours(1));
        house.bid(camera, "ana", 5_000);
        increments.close();
        CountDownLatch start = new CountDownLatch(1);
        try {
            race(start, () -> house.bid(camera, "ben", 6_000));
            race(start, () -> house.bid(camera, "cy", 7_000));
            start.countDown();
            waitUntil(() -> increments.settled(threads), "each bid should be checked or wait for the auction");
        } finally {
            increments.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(1, told.stream().filter("ana"::equals).count(), "ana lost the lead once, so she is told once: " + told);
        assertEquals("cy", house.highestBid(camera).orElseThrow().bidderId());
        assertEquals(house.bids(camera).size() - 1, told.size(), "every bid after the first outbids exactly one bidder");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four threads bidding on two auctions keep every history rising, with no sequence number skipped")
    void historiesKeepRising() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        AuctionHouse house = new AuctionHouse(new FixedIncrement(100), clock);
        Map<String, Integer> told = new ConcurrentHashMap<>();
        Queue<Object[]> notices = new ConcurrentLinkedQueue<>();
        house.addListener((bidderId, newLeader) -> {
            told.merge(newLeader.auctionId(), 1, Integer::sum);
            notices.add(new Object[] {bidderId, newLeader});
        });
        List<String> auctions = List.of(
                house.createAuction("sam", "Camera", 1_000, 0, Duration.ofHours(1)),
                house.createAuction("sam", "Lamp", 1_000, 0, Duration.ofHours(1)));
        CountDownLatch start = new CountDownLatch(1);
        for (int seed = 0; seed < 4; seed++) {
            Random random = new Random(seed);
            String bidder = "bidder-" + seed;
            race(start, () -> {
                for (int i = 0; i < 60; i++) {
                    bidRandomly(house, auctions, bidder, random);
                }
            });
        }
        start.countDown();
        awaitFinished();

        assertEquals(List.of(), problems.stream().distinct().limit(3).toList());
        for (String auction : auctions) {
            List<Bid> bids = house.bids(auction);
            for (int i = 0; i < bids.size(); i++) {
                assertEquals(i + 1, bids.get(i).sequence(), auction + " skipped or repeated a sequence number");
                if (i > 0 && bids.get(i).amountCents() < bids.get(i - 1).amountCents() + 100) {
                    fail(auction + " accepted " + bids.get(i) + " right after " + bids.get(i - 1));
                }
            }
            assertEquals(Math.max(0, bids.size() - 1), told.getOrDefault(auction, 0), auction + ": one outbid notice per bid after the first");
        }
        for (Object[] notice : notices) {
            Bid newLeader = (Bid) notice[1];
            String before = house.bids(newLeader.auctionId()).get(newLeader.sequence() - 2).bidderId();
            assertEquals(before, notice[0], "the notice for " + newLeader + " must go to the bidder whose bid came just before it");
        }
    }

    private static void bidRandomly(AuctionHouse house, List<String> auctions, String bidder, Random random) {
        String auction = auctions.get(random.nextInt(auctions.size()));
        try {
            house.bid(auction, bidder, house.minimumBid(auction) + random.nextInt(200));
        } catch (BidTooLowException | NotAllowedException beatenOrLeading) {
            // someone bid first, or this bidder already leads; nothing changed
        }
    }

    /** A house call for a racing thread; a too-low bid is expected, and anything else thrown is a problem. */
    private interface Call {
        void run();
    }

    private void race(CountDownLatch start, Call call) {
        Thread thread = new Thread(() -> {
            try {
                start.await();
                call.run();
            } catch (BidTooLowException tooLow) {
                // an expected refusal: a higher bid got there first
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } catch (RuntimeException e) {
                problems.add(e.toString());
            }
        });
        thread.setDaemon(true);
        STARTED.add(thread);
        threads.add(thread);
        thread.start();
    }

    /** An increment of 1.00 that, once closed, holds every bid inside the check until the test opens it. */
    static final class GatedIncrement implements IncrementPolicy {
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);
        private volatile boolean closed;

        @Override
        public long minimumIncrement(long highestCents) {
            if (closed) {
                arrived.add(Thread.currentThread());
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return 100;
        }

        void close() {
            closed = true;
        }

        void open() {
            gate.countDown();
        }

        /** True once every thread is inside the check, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> threads) {
            return threads.stream().allMatch(t -> arrived.contains(t) || waiting(t) || !t.isAlive());
        }
    }

    private static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED || state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
    }

    /** Fails at once, starting no threads, if threads from an earlier run are still stuck in the house. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck in the auction house: fix that first");
        }
    }

    /** Waits for every racing thread to end. */
    private void awaitFinished() throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread thread : threads) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (thread.isAlive()) {
                fail("a racing call is still running five seconds after the race: is a lock never released?");
            }
        }
    }

    private static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }
}
