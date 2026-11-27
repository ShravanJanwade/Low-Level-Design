package elevator;

import elevator.service.Elevator;
import elevator.service.ElevatorState;
import elevator.strategy.FirstComeFirstServed;
import elevator.strategy.LookScheduler;
import elevator.strategy.SchedulingStrategy;

/** Runs part 1: one car, moved one tick at a time, serving the same stops under two schedulers. */
public final class Main {
    private static final int TOP_FLOOR = 9;
    private static final int MAX_TICKS = 200;

    public static void main(String[] args) {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());
        car.request(3);
        for (int tick = 1; tick <= 5; tick++) {
            car.step();
            System.out.println("tick " + tick + ": floor " + car.currentFloor() + ", " + car.state());
        }
        ride("LOOK", new LookScheduler());
        ride("First come, first served", new FirstComeFirstServed());
    }

    /** From floor 5, serve stops pressed in the order 7, 2, 9. */
    private static void ride(String name, SchedulingStrategy scheduler) {
        Elevator car = new Elevator("A", TOP_FLOOR, scheduler);
        car.request(5);
        runUntilIdle(car);
        car.request(7);
        car.request(2);
        car.request(9);
        int ticks = runUntilIdle(car);
        System.out.println(name + ": from floor 5, stops 7, 2, 9 are served "
                + car.servedFloors().subList(1, 4) + " in " + ticks + " ticks");
    }

    private static int runUntilIdle(Elevator car) {
        int ticks = 0;
        do {
            car.step();
            ticks++;
        } while (!(car.state() == ElevatorState.IDLE && car.stops().isEmpty()) && ticks < MAX_TICKS);
        return ticks;
    }
}
