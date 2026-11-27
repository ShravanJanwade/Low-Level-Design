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

@DisplayName("ElevatorController, calls from many threads at once, hidden cases")
class ElevatorRacesHiddenTest {
    private static final int TOP_FLOOR = 9;

    /** Every thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final Elevator a = new Elevator("A", TOP_FLOOR, new LookScheduler());
    private final Elevator b = new Elevator("B", TOP_FLOOR, new LookScheduler());

    @Tag("concurrency")
    @Test
    @DisplayName("a car sent into maintenance while a call is being given to it hands the call to the other car")
    void maintenanceDuringAChoice() throws InterruptedException {
        warmUp();
        GatedDispatch dispatch = new GatedDispatch(new PreferB());
        ElevatorController building = new ElevatorController(List.of(a, b), dispatch);
        Queue<String> problems = new ConcurrentLinkedQueue<>();

        raceAfterChoice(
                dispatch, problems, () -> building.call(7, Direction.UP), () -> building.startMaintenance("B"));

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(ElevatorState.MAINTENANCE, b.state());
        assertEquals(List.of(), b.stops(), "a car in maintenance must hold no stops");
        assertEquals(List.of(7), a.stops());
        assertEquals("A", building.assignedTo(7, Direction.UP).map(Elevator::id).orElse("nobody"));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a fire alarm while a call is being given out leaves no car holding a call")
    void alarmDuringAChoice() throws InterruptedException {
        warmUp();
        GatedDispatch dispatch = new GatedDispatch(new NearestCarDispatch());
        ElevatorController building = new ElevatorController(List.of(a, b), dispatch);
        Queue<String> problems = new ConcurrentLinkedQueue<>();

        raceAfterChoice(dispatch, problems, () -> building.call(7, Direction.UP), building::fireAlarm);

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of(), a.stops());
        assertEquals(List.of(), b.stops());
        assertTrue(building.assignedTo(7, Direction.UP).isEmpty(), "the alarm drops every waiting call");
        assertEquals(ElevatorState.EMERGENCY, a.state());
    }

    /** A quiet building answers one call first, so the race never waits on Java loading classes. */
    private static void warmUp() {
        Elevator car = new Elevator("W", TOP_FLOOR, new LookScheduler());
        ElevatorController quiet = new ElevatorController(List.of(car), new NearestCarDispatch());
        quiet.call(3, Direction.UP);
        quiet.step();
    }

    /**
     * Starts the call, waits until it has chosen a car inside the dispatcher, then starts the second
     * action. Only then does the test open the gate and let both finish.
     */
    private static void raceAfterChoice(GatedDispatch dispatch, Queue<String> problems, Work call, Work action)
            throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        List<Thread> threads = new ArrayList<>();
        try {
            Thread caller = start(call, problems);
            threads.add(caller);
            waitUntil(() -> dispatch.hasChosen(caller) || !caller.isAlive(), "the call should reach the dispatcher");
            threads.add(start(action, problems));
            waitUntil(() -> dispatch.settled(threads), "the second action should finish or wait for the lock");
        } finally {
            dispatch.open();
        }
        awaitFinished(threads);
    }

    /** Chooses car B whenever it is offered, otherwise the first car. */
    static final class PreferB implements DispatchStrategy {
        @Override
        public CarStatus choose(HallCall call, List<CarStatus> cars) {
            return cars.stream().filter(car -> car.id().equals("B")).findFirst().orElse(cars.get(0));
        }
    }

    /**
     * Chooses like the strategy it wraps, then holds the caller inside choose() until the test opens
     * the gate. A controller with no guard lets the second action run before the call is recorded.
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

    /** A thread's work; anything it throws is recorded as a problem. */
    interface Work {
        void run() throws Exception;
    }

    private static Thread start(Work work, Queue<String> problems) {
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

    private static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED
                || state == Thread.State.WAITING
                || state == Thread.State.TIMED_WAITING;
    }

    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck inside the controller: fix that first");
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

    private static void awaitFinished(List<Thread> threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread thread : threads) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (thread.isAlive()) {
                fail("A thread is still inside the controller two seconds after the race: is a lock never released?");
            }
        }
    }
}
