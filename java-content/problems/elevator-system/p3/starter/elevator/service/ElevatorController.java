package elevator.service;

import elevator.model.CarStatus;
import elevator.model.Direction;
import elevator.model.HallCall;
import elevator.strategy.DispatchStrategy;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Takes hall calls for a group of cars, picks a car for each, and moves them all one tick at a time. */
public final class ElevatorController {
    private final Map<String, Elevator> cars = new LinkedHashMap<>();
    private final DispatchStrategy dispatch;
    private final int topFloor;
    private final Map<HallCall, Elevator> waiting = new HashMap<>();

    public ElevatorController(List<Elevator> cars, DispatchStrategy dispatch) {
        Objects.requireNonNull(cars, "cars");
        if (cars.isEmpty()) {
            throw new IllegalArgumentException("A building needs at least one car");
        }
        this.topFloor = cars.get(0).topFloor();
        for (Elevator car : cars) {
            if (this.cars.putIfAbsent(car.id(), car) != null || car.topFloor() != topFloor) {
                throw new IllegalArgumentException("Car " + car.id() + " is listed twice or serves other floors");
            }
        }
        this.dispatch = Objects.requireNonNull(dispatch, "dispatch");
    }

    /** A hall button press. Returns the car that will come; a call already waiting keeps its car. */
    public Elevator call(int floor, Direction direction) {
        HallCall call = checked(new HallCall(floor, direction));
        Elevator coming = waiting.get(call);
        if (coming != null) {
            return coming;
        }
        Elevator car = choose(call);
        car.request(floor);
        waiting.put(call, car);
        return car;
    }

    /** A button pressed inside a car. */
    public void requestStop(String carId, int floor) {
        elevator(carId).request(floor);
    }

    /** One tick for every car; a hall call ends when its car opens the doors on that floor. */
    public void step() {
        for (Elevator car : cars.values()) {
            car.step();
            if (car.state() == ElevatorState.DOORS_OPEN) {
                waiting.entrySet().removeIf(e -> e.getValue() == car && e.getKey().floor() == car.currentFloor());
            }
        }
    }

    /** Part 3: takes a car out of service; its waiting hall calls go to the other cars. */
    public void startMaintenance(String carId) {
        throw new UnsupportedOperationException("Part 3: put the car in MAINTENANCE and hand its calls on");
    }

    /** Part 3: puts a car in maintenance back in service. */
    public void endMaintenance(String carId) {
        throw new UnsupportedOperationException("Part 3: put the car back in service, IDLE");
    }

    /** Part 3: the fire alarm: every car in service is recalled to floor 0, and calls stop. */
    public void fireAlarm() {
        throw new UnsupportedOperationException("Part 3: recall every car in service and refuse calls");
    }

    /** Part 3: the all clear: calls are taken again, and recalled cars wait in maintenance. */
    public void allClear() {
        throw new UnsupportedOperationException("Part 3: end the alarm and send recalled cars to MAINTENANCE");
    }

    /** The car coming for a hall call that is still waiting, if any. */
    public Optional<Elevator> assignedTo(int floor, Direction direction) {
        return Optional.ofNullable(waiting.get(new HallCall(floor, direction)));
    }

    /** The car with this id. */
    public Elevator elevator(String id) {
        Elevator car = cars.get(Objects.requireNonNull(id, "id"));
        if (car == null) {
            throw new IllegalArgumentException("No car has the id " + id);
        }
        return car;
    }

    /** Asks the dispatch strategy for a car and checks that it chose one of the cars offered. */
    private Elevator choose(HallCall call) {
        List<CarStatus> offered = cars.values().stream().map(Elevator::status).toList();
        CarStatus chosen = dispatch.choose(call, offered);
        if (!offered.contains(chosen)) {
            throw new IllegalStateException("The dispatcher chose a car it was not offered: " + chosen);
        }
        return cars.get(chosen.id());
    }

    private HallCall checked(HallCall call) {
        boolean noSuchButton = call.floor() == topFloor && call.direction() == Direction.UP
                || call.floor() == 0 && call.direction() == Direction.DOWN;
        if (call.floor() < 0 || call.floor() > topFloor || noSuchButton) {
            throw new IllegalArgumentException("There is no " + call.direction() + " button on floor " + call.floor());
        }
        return call;
    }
}
