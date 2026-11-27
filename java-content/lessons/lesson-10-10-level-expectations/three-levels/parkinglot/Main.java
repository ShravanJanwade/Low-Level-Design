package parkinglot;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/** Runs one gate's flow on all three lots, then races four gates against the two thread-safe ones. */
public final class Main {
    private static final int GATES = 4;
    private static final int CARS_PER_GATE = 250;
    private static final int SPOTS = 500;

    public static void main(String[] args) throws Exception {
        for (ParkingLot lot : List.of(new EntryLot(2), new MidLot(2), new SeniorLot(2))) {
            System.out.println(lot.getClass().getSimpleName() + ": " + oneGate(lot));
        }
        System.out.println(GATES + " gates, " + GATES * CARS_PER_GATE + " cars, " + SPOTS + " spots, all at once");
        for (ParkingLot lot : List.of(new MidLot(SPOTS), new SeniorLot(SPOTS))) {
            System.out.println(lot.getClass().getSimpleName() + ": " + gatesAtOnce(lot));
        }
    }

    private static String oneGate(ParkingLot lot) {
        Ticket first = lot.park("KA-01");
        lot.park("KA-02");
        String third;
        try {
            lot.park("KA-03");
            third = "KA-03 parked";
        } catch (LotFullException e) {
            third = "KA-03 turned away";
        }
        lot.unpark(first);
        return "KA-01 in spot " + first.spot() + ", " + third + ", then KA-03 in spot " + lot.park("KA-03").spot();
    }

    /** Starts every gate at the same moment and checks that no spot went to two cars. */
    private static String gatesAtOnce(ParkingLot lot) throws Exception {
        ExecutorService gates = Executors.newFixedThreadPool(GATES);
        Set<Integer> spotsUsed = ConcurrentHashMap.newKeySet();
        CountDownLatch start = new CountDownLatch(1);
        try {
            List<Future<Integer>> parkedPerGate = new ArrayList<>();
            for (int gate = 0; gate < GATES; gate++) {
                String prefix = "G" + gate + "-";
                parkedPerGate.add(gates.submit(() -> {
                    start.await();
                    return parkCars(lot, prefix, spotsUsed);
                }));
            }
            start.countDown();
            int parked = 0;
            for (Future<Integer> result : parkedPerGate) {
                parked += result.get();
            }
            int turnedAway = GATES * CARS_PER_GATE - parked;
            return parked + " parked, " + turnedAway + " turned away, " + (parked - spotsUsed.size()) + " spots given twice";
        } finally {
            gates.shutdownNow();
        }
    }

    private static int parkCars(ParkingLot lot, String prefix, Set<Integer> spotsUsed) {
        int parked = 0;
        for (int car = 0; car < CARS_PER_GATE; car++) {
            try {
                spotsUsed.add(lot.park(prefix + car).spot());
                parked++;
            } catch (LotFullException e) {
                // The lot is full, so this car drives on.
            }
        }
        return parked;
    }
}
