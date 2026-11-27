package elevator.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import elevator.model.CarStatus;
import elevator.model.Direction;
import elevator.model.HallCall;
import elevator.strategy.DispatchStrategy;
import elevator.strategy.LookScheduler;
import elevator.strategy.NearestCarDispatch;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("ElevatorController, calls from many threads at once")
class ElevatorRacesTest {
    private static final int TOP_FLOOR = 9;

    /** Every panel thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final Elevator a = new Elevator("A", TOP_FLOOR, new LookScheduler());
    private final Elevator b = new Elevator("B", TOP_FLOOR, new LookScheduler());

    @Tag("concurrency")
    @Test
    @DisplayName("two people pressing UP on floor 5 at the same moment bring one car")
    void samePressBringsOneCar() throws InterruptedException {
        warmUp();
        GatedDispatch dispatch = new GatedDispatch(new RoundRobin());
        ElevatorController building = new ElevatorController(List.of(a, b), dispatch);
        Queue<String> cars = new ConcurrentLinkedQueue<>();
        Queue<String> problems = new ConcurrentLinkedQueue<>();

        race(dispatch, problems, List.of(
                () -> cars.add(building.call(5, Direction.UP).id()),
                () -> cars.add(building.call(5, Direction.UP).id())));

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(1, cars.stream().distinct().count(), "both presses should get the same car: " + cars);
        assertEquals(1, a.stops().size() + b.stops().size(), "floor 5 should be one stop on one car");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four floors calling at once are shared out two per car by a fewest-stops dispatcher")
    void fourCallsShareOut() throws InterruptedException {
        warmUp();
        GatedDispatch dispatch = new GatedDispatch(new FewestStops());
        ElevatorController building = new ElevatorController(List.of(a, b), dispatch);
        Queue<String> problems = new ConcurrentLinkedQueue<>();

        race(dispatch, problems, List.of(
                () -> building.call(2, Direction.UP),
                () -> building.call(4, Direction.UP),
                () -> building.call(6, Direction.UP),
                () -> building.call(8, Direction.UP)));

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(2, a.stops().size(), "A should have two of the four calls: " + a.stops());
        assertEquals(2, b.stops().size(), "B should have two of the four calls: " + b.stops());
        for (int floor : new int[] {2, 4, 6, 8}) {
            assertTrue(building.assignedTo(floor, Direction.UP).isPresent(), "the call on floor " + floor + " was lost");
        }
    }

    /** A quiet building answers one call first, so the race never waits on Java loading classes. */
    private static void warmUp() {
        Elevator car = new Elevator("W", TOP_FLOOR, new LookScheduler());
        ElevatorController quiet = new ElevatorController(List.of(car), new NearestCarDispatch());
        quiet.call(3, Direction.UP);
        quiet.step();
    }

    /** Starts one thread per press, holds every press inside the dispatcher, then lets them all finish. */
    private static void race(GatedDispatch dispatch, Queue<String> problems, List<Work> presses)
            throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        List<Thread> panels = new ArrayList<>();
        try {
            for (Work press : presses) {
                panels.add(start(press, problems));
            }
            waitUntil(() -> dispatch.settled(panels), "every press should be choosing a car or waiting for the one that is");
        } finally {
            dispatch.open();
        }
        awaitFinished(panels);
    }

    /** Sends each call to the next car in turn. */
    static final class RoundRobin implements DispatchStrategy {
        private final AtomicInteger next = new AtomicInteger();

        @Override
        public CarStatus choose(HallCall call, List<CarStatus> cars) {
            return cars.get(Math.floorMod(next.getAndIncrement(), cars.size()));
        }
    }

    /** Sends each call to the car with the fewest stops; on a tie, the car listed first. */
    static final class FewestStops implements DispatchStrategy {
        @Override
        public CarStatus choose(HallCall call, List<CarStatus> cars) {
            return cars.stream().min(Comparator.comparingInt(CarStatus::pendingStops)).orElseThrow();
        }
    }

    /**
     * Chooses like the strategy it wraps, then holds the press inside choose() until the test opens
     * the gate. A controller with no guard lets every press choose before any of them is recorded.
     */
    static final class GatedDispatch implements DispatchStrategy {
        private final DispatchStrategy chooser;
        private final Set<Thread> chosen = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);

        GatedDispatch(DispatchStrategy chooser) {
            this.chooser = chooser;
        }

        @Override
        public CarStatus choose(HallCall call, List<CarStatus> cars) {
            CarStatus choice = chooser.choose(call, cars);
            chosen.add(Thread.currentThread());
            try {
                gate.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return choice;
        }

        boolean hasChosen(Thread thread) {
            return chosen.contains(thread);
        }

        /** True once every thread has chosen a car, is waiting for a lock, or has finished. */
        boolean settled(List<Thread> threads) {
            return threads.stream().allMatch(t -> chosen.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            gate.countDown();
        }
    }

    /** A panel's work; anything it throws is recorded as a problem. */
    interface Work {
        void run() throws Exception;
    }

    static Thread start(Work work, Queue<String> problems) {
        Thread thread = new Thread(() -> {
            try {
                work.run();
            } catch (Exception e) {
                problems.add(e.toString());
            }
        });
        thread.setDaemon(true);
        STARTED.add(thread);
        thread.start();
        return thread;
    }

    static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED
                || state == Thread.State.WAITING
                || state == Thread.State.TIMED_WAITING;
    }

    /** Fails at once, starting no threads, if threads from an earlier run are still stuck in the controller. */
    static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck inside the controller: fix that first");
        }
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

    static void awaitFinished(List<Thread> threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread thread : threads) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (thread.isAlive()) {
                fail("A thread is still inside the controller two seconds after the race: is a lock never released?");
            }
        }
    }
}
