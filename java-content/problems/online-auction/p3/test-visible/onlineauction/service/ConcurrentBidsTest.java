package onlineauction.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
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
import onlineauction.model.AuctionStatus;
import onlineauction.model.Bid;
import onlineauction.strategy.IncrementPolicy;

@DisplayName("AuctionHouse, many bidders at once")
class ConcurrentBidsTest {
    /** Every thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final GatedIncrement increments = new GatedIncrement();
    private final AuctionHouse house = new AuctionHouse(increments, clock);
    private final Queue<String> problems = new ConcurrentLinkedQueue<>();
    private final Queue<String> refusals = new ConcurrentLinkedQueue<>();
    private final List<Thread> threads = new ArrayList<>();

    @Tag("concurrency")
    @Test
    @DisplayName("two bidders bid the same amount at the same moment: one takes the lead and the other is told it is too low")
    void equalBidsAtOnce() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String camera = openWithBid("ana", 5_000);
        Queue<Bid> accepted = new ConcurrentLinkedQueue<>();
        increments.close();
        CountDownLatch start = new CountDownLatch(1);
        try {
            race(start, () -> accepted.add(house.bid(camera, "ben", 5_500)));
            race(start, () -> accepted.add(house.bid(camera, "cy", 5_500)));
            start.countDown();
            waitUntil(() -> increments.settled(threads), "each bid should be checked or wait for the auction");
        } finally {
            increments.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(1, accepted.size(), "only one of two equal bids can take the lead");
        assertEquals(List.of("BidTooLowException"), List.copyOf(refusals));
        assertEquals(2, house.bids(camera).size());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("bids on two different auctions are checked at the same time")
    void differentAuctionsTogether() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String camera = openWithBid("ana", 5_000);
        String lamp = openWithBid("ana", 1_000);
        increments.close();
        boolean together;
        try {
            Thread first = race(null, () -> house.bid(camera, "ben", 6_000));
            waitUntil(() -> increments.arrived(first) || !first.isAlive(), "the bid on the camera should be checked");
            Thread second = race(null, () -> house.bid(lamp, "cy", 2_000));
            waitUntil(
                    () -> increments.arrived(second) || waitingFor(second, first) || !second.isAlive(),
                    "the bid on the lamp should be checked, or wait for the camera's");
            together = increments.arrived(second);
        } finally {
            increments.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertTrue(together, "a bid on the lamp waited for a bid on the camera: lock each auction on its own");
        assertEquals(2_000, house.highestBid(lamp).orElseThrow().amountCents());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a slow listener does not hold up the next bid on the same auction")
    void slowListenerHoldsNobodyUp() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String camera = openWithBid("ana", 5_000);
        SlowListener slow = new SlowListener("ana");
        house.addListener(slow);
        boolean nextBidFinished;
        try {
            Thread first = race(null, () -> house.bid(camera, "ben", 6_000));
            waitUntil(() -> slow.arrived(first) || !first.isAlive(), "the listener should be telling ana she was outbid");
            Thread next = race(null, () -> house.bid(camera, "cy", 7_000));
            waitUntil(
                    () -> !next.isAlive() || waitingFor(next, first),
                    "cy's bid should finish, or wait for the listener");
            nextBidFinished = !next.isAlive();
        } finally {
            slow.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertTrue(nextBidFinished, "cy's bid waited while a listener told ana she was outbid: call listeners after you release the auction's lock");
        assertEquals(7_000, house.highestBid(camera).orElseThrow().amountCents());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("an auction that closes while a bid is being checked waits for that bid, and the bid wins")
    void closingWaitsForBid() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String camera = openWithBid("ana", 5_000);
        Queue<String> sold = new ConcurrentLinkedQueue<>();
        house.addListener(new AuctionListener() {
            @Override
            public void outbid(String bidderId, Bid newLeader) {}

            @Override
            public void sold(String auctionId, String sellerId, Bid winningBid) {
                sold.add(winningBid.bidderId());
            }
        });
        clock.advance(Duration.ofMinutes(59));
        increments.close();
        try {
            Thread bid = race(null, () -> house.bid(camera, "ben", 6_000));
            waitUntil(() -> increments.arrived(bid) || !bid.isAlive(), "ben's bid at 09:59 should be checked");
            clock.advance(Duration.ofMinutes(1));
            Thread closer = race(null, () -> house.closeEnded());
            waitUntil(
                    () -> waitingFor(closer, bid) || !closer.isAlive(),
                    "closing should wait for the bid that is being checked, or finish");
        } finally {
            increments.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of("ben"), List.copyOf(sold), "ben's bid arrived before 10:00, so it must count before the auction closes");
        assertEquals(AuctionStatus.SOLD, house.status(camera));
        assertEquals("ben", house.winner(camera).orElseThrow().bidderId());
    }

    private String openWithBid(String bidderId, long cents) {
        String auction = house.createAuction("sam", "Lot", cents, 0, Duration.ofHours(1));
        house.bid(auction, bidderId, cents);
        return auction;
    }

    /** A house call for a racing thread: a too-low bid is a refusal, and anything else thrown is a problem. */
    private interface Call {
        void run();
    }

    private Thread race(CountDownLatch start, Call call) {
        Thread thread = new Thread(() -> {
            try {
                if (start != null) {
                    start.await();
                }
                call.run();
            } catch (BidTooLowException tooLow) {
                refusals.add("BidTooLowException");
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
        return thread;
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

        boolean arrived(Thread thread) {
            return arrived.contains(thread);
        }

        /** True once every thread is inside the check, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> threads) {
            return threads.stream().allMatch(t -> arrived(t) || waiting(t) || !t.isAlive());
        }
    }

    /** A listener that holds the notice for one bidder until the test opens it. */
    static final class SlowListener implements AuctionListener {
        private final String heldFor;
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);

        SlowListener(String heldFor) {
            this.heldFor = heldFor;
        }

        @Override
        public void outbid(String bidderId, Bid newLeader) {
            if (!bidderId.equals(heldFor)) {
                return;
            }
            arrived.add(Thread.currentThread());
            try {
                gate.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }

        boolean arrived(Thread thread) {
            return arrived.contains(thread);
        }

        void open() {
            gate.countDown();
        }
    }

    private static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED || state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
    }

    /** True when the waiter is blocked on a lock that the holder owns. */
    private static boolean waitingFor(Thread waiter, Thread holder) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        return info != null && info.getLockOwnerId() == holder.getId();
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
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread thread : threads) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (thread.isAlive()) {
                fail("a racing call is still running two seconds after the race: is a lock never released?");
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
