package elevator;

import elevator.model.Direction;
import elevator.service.Elevator;
import elevator.service.ElevatorController;
import elevator.strategy.LookScheduler;
import elevator.strategy.NearestCarDispatch;
import java.util.List;

/** Runs part 2: two cars share the hall calls, and the nearest car answers each one. */
public final class Main {
    private static final int TOP_FLOOR = 9;

    public static void main(String[] args) {
        Elevator a = new Elevator("A", TOP_FLOOR, new LookScheduler());
        Elevator b = new Elevator("B", TOP_FLOOR, new LookScheduler());
        ElevatorController building = new ElevatorController(List.of(a, b), new NearestCarDispatch());

        building.requestStop("B", 8);
        ticks(building, 10);
        System.out.println("A is on floor " + a.currentFloor() + ", B is on floor " + b.currentFloor());

        System.out.println("UP on floor 6: car " + building.call(6, Direction.UP).id() + " comes");
        System.out.println("UP on floor 1: car " + building.call(1, Direction.UP).id() + " comes");
        System.out.println("UP on floor 6 again: still car " + building.call(6, Direction.UP).id());

        ticks(building, 3);
        System.out.println("After 3 ticks: A served " + a.servedFloors() + ", B served " + b.servedFloors());
        System.out.println("Still waiting on floor 6: "
                + building.assignedTo(6, Direction.UP).map(Elevator::id).orElse("nobody"));
    }

    private static void ticks(ElevatorController building, int count) {
        for (int i = 0; i < count; i++) {
            building.step();
        }
    }
}
