package elevator.service;

/** What a car is doing between two ticks. */
public enum ElevatorState {
    /** Doors closed, no stop to reach. */
    IDLE,
    /** Moved up one floor on the last tick. */
    MOVING_UP,
    /** Moved down one floor on the last tick. */
    MOVING_DOWN,
    /** Opened its doors at a stop on the last tick; they close on the next one. */
    DOORS_OPEN
}
