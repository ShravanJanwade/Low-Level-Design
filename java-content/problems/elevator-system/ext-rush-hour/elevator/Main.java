package elevator;

import elevator.exception.CallRefusedException;
import elevator.model.Direction;
import elevator.service.Elevator;
import elevator.service.ElevatorController;
import elevator.strategy.LookScheduler;
import elevator.strategy.FewestStopsDispatch;
import elevator.strategy.NearestCarDispatch;
import java.util.ArrayList;
import java.util.List;

/** Runs every part, then the morning rush: the building switches to fewest-stops dispatch while it runs. */
public final class Main {
    private static final int TOP_FLOOR = 9;

    public static void main(String[] args) throws InterruptedException {
        Elevator a = new Elevator("A", TOP_FLOOR, new LookScheduler());
        Elevator b = new Elevator("B", TOP_FLOOR, new LookScheduler());
        ElevatorController building = new ElevatorController(List.of(a, b), new NearestCarDispatch());

        building.requestStop("B", 8);
        ticks(building, 10);
        System.out.println("A is on floor " + a.currentFloor() + ", B is on floor " + b.currentFloor());

        List<Thread> panels = new ArrayList<>();
        for (int floor : new int[] {2, 3, 6, 7}) {
            panels.add(new Thread(() -> building.call(floor, Direction.UP)));
        }
        panels.forEach(Thread::start);
        for (Thread panel : panels) {
            panel.join();
        }
        System.out.println("Four panels called at once: A will stop at " + sorted(a.stops())
                + ", B at " + sorted(b.stops()));

        building.startMaintenance("B");
        System.out.println("B goes into " + b.state() + "; A now stops at " + sorted(a.stops()));
        building.endMaintenance("B");

        building.fireAlarm();
        try {
            building.call(4, Direction.UP);
        } catch (CallRefusedException refused) {
            System.out.println("Fire alarm: " + refused.getMessage());
        }
        ticks(building, TOP_FLOOR);
        System.out.println("A is " + a.state() + " on floor " + a.currentFloor() + ", B is " + b.state()
                + " on floor " + b.currentFloor());
        building.allClear();
        System.out.println("All clear: A is " + a.state() + ", B is " + b.state());

        building.endMaintenance("A");
        building.endMaintenance("B");
        building.useDispatch(new FewestStopsDispatch());
        building.requestStop("A", 9);
        System.out.println("Rush hour: UP on floor 1 goes to car " + building.call(1, Direction.UP).id()
                + ", because A already has a stop");
    }

    private static List<Integer> sorted(List<Integer> floors) {
        return floors.stream().sorted().toList();
    }

    private static void ticks(ElevatorController building, int count) {
        for (int i = 0; i < count; i++) {
            building.step();
        }
    }
}
