package elevator.service;

import elevator.exception.CallRefusedException;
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

/**
 * Takes hall calls for a group of cars from many threads at once. One lock guards the waiting
 * calls, the alarm and every car, so choosing a car and giving it the call are one step.
 */
public final class ElevatorController {
    private final Object lock = new Object();
    private final Map<String, Elevator> cars = new LinkedHashMap<>(); // the cars themselves: guarded by lock
    private DispatchStrategy dispatch; // guarded by lock: the rush-hour switch can change it at any time
    private final int topFloor;
    private final Map<HallCall, Elevator> waiting = new HashMap<>(); // guarded by lock
    private boolean alarm; // guarded by lock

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

    /** A hall button press, from any thread. Returns the car that will come; a waiting call keeps its car. */
    public Elevator call(int floor, Direction direction) {
        HallCall call = checked(new HallCall(floor, direction));
        synchronized (lock) {
            if (alarm) {
                throw new CallRefusedException("The fire alarm is on, so hall calls are off");
            }
            Elevator coming = waiting.get(call);
            if (coming != null) {
                return coming;
            }
            return assign(call);
        }
    }

    /** A button pressed inside a car. */
    public void requestStop(String carId, int floor) {
        synchronized (lock) {
            elevator(carId).request(floor);
        }
    }

    /** One tick for every car; a hall call ends when its car opens the doors on that floor. */
    public void step() {
        synchronized (lock) {
            for (Elevator car : cars.values()) {
                car.step();
                if (car.state() == ElevatorState.DOORS_OPEN) {
                    waiting.entrySet().removeIf(e -> e.getValue() == car && e.getKey().floor() == car.currentFloor());
                }
            }
        }
    }

    /** Takes a car out of service; its waiting hall calls go to the cars still in service. */
    public void startMaintenance(String carId) {
        synchronized (lock) {
            Elevator car = elevator(carId);
            car.startMaintenance();
            List<HallCall> handOver = waiting.entrySet().stream()
                    .filter(e -> e.getValue() == car).map(Map.Entry::getKey).toList();
            handOver.forEach(waiting::remove);
            if (cars.values().stream().anyMatch(Elevator::inService)) {
                handOver.forEach(this::assign);
            }
        }
    }

    /** Puts a car in maintenance back in service. */
    public void endMaintenance(String carId) {
        synchronized (lock) {
            elevator(carId).endMaintenance();
        }
    }

    /** The fire alarm: every car in service heads for floor 0, waiting calls are dropped, and calls stop. */
    public void fireAlarm() {
        synchronized (lock) {
            alarm = true;
            waiting.clear();
            cars.values().forEach(Elevator::recall);
        }
    }

    /** The all clear: calls are taken again, and recalled cars wait in maintenance for an inspection. */
    public void allClear() {
        synchronized (lock) {
            alarm = false;
            cars.values().forEach(Elevator::clearRecall);
        }
    }

    /** Switches the dispatch strategy, for example at the start of the morning rush. */
    public void useDispatch(DispatchStrategy dispatch) {
        Objects.requireNonNull(dispatch, "dispatch");
        synchronized (lock) {
            this.dispatch = dispatch;
        }
    }

    /** The car coming for a hall call that is still waiting, if any. */
    public Optional<Elevator> assignedTo(int floor, Direction direction) {
        synchronized (lock) {
            return Optional.ofNullable(waiting.get(new HallCall(floor, direction)));
        }
    }

    /** The car with this id. The map never changes after construction, so this needs no lock. */
    public Elevator elevator(String id) {
        Elevator car = cars.get(Objects.requireNonNull(id, "id"));
        if (car == null) {
            throw new IllegalArgumentException("No car has the id " + id);
        }
        return car;
    }

    /** Lets the dispatch strategy choose among the cars in service, and gives that car the call. Caller holds lock. */
    private Elevator assign(HallCall call) {
        List<CarStatus> offered = cars.values().stream().filter(Elevator::inService).map(Elevator::status).toList();
        if (offered.isEmpty()) {
            throw new CallRefusedException("No car is in service");
        }
        CarStatus chosen = dispatch.choose(call, offered);
        if (!offered.contains(chosen)) {
            throw new IllegalStateException("The dispatcher chose a car it was not offered: " + chosen);
        }
        Elevator car = cars.get(chosen.id());
        car.request(call.floor());
        waiting.put(call, car);
        return car;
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
