package elevator.service;

/** What a car is doing between two ticks. Each state decides what the next tick does. */
public enum ElevatorState {
    /** Doors closed, no stop to reach. */
    IDLE {
        @Override
        ElevatorState tick(Elevator car) {
            return car.hasStops() ? car.advance() : IDLE;
        }
    },
    /** Moved up one floor on the last tick. */
    MOVING_UP {
        @Override
        ElevatorState tick(Elevator car) {
            return car.advance();
        }
    },
    /** Moved down one floor on the last tick. */
    MOVING_DOWN {
        @Override
        ElevatorState tick(Elevator car) {
            return car.advance();
        }
    },
    /** Opened its doors at a stop on the last tick; they close on the next one. */
    DOORS_OPEN {
        @Override
        ElevatorState tick(Elevator car) {
            return IDLE;
        }
    },
    /** Part 3: out of service for a technician. It takes no calls and does not move. */
    MAINTENANCE {
        @Override
        ElevatorState tick(Elevator car) {
            throw new UnsupportedOperationException("Part 3: a car in maintenance stays where it is");
        }
    },
    /** Part 3: recalled by the fire alarm. It heads for floor 0 and waits there with its doors open. */
    EMERGENCY {
        @Override
        ElevatorState tick(Elevator car) {
            throw new UnsupportedOperationException("Part 3: move down one floor a tick until floor 0, then wait");
        }
    };

    /** What one tick does in this state; returns the state after the tick. */
    abstract ElevatorState tick(Elevator car);
}
