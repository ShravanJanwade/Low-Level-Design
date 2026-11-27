package trafficsignal.signal;

import java.util.Objects;
import trafficsignal.model.Light;
import trafficsignal.model.PedestrianLight;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

/** The signal at one intersection. Time moves only when tick() is called, one second per tick. */
public final class TrafficSignal {
    private final Timings timings;
    private SignalState state;
    private int secondsLeft;

    /** Starts with north-south green, at the beginning of its green time. */
    public TrafficSignal(Timings timings) {
        this.timings = Objects.requireNonNull(timings, "timings");
        enter(new GreenState(Road.NORTH_SOUTH));
    }

    /** One second passes. When the phase's time runs out, the next phase begins. */
    public void tick() {
        secondsLeft--;
        if (secondsLeft == 0) {
            enter(state.next());
        }
    }

    public Phase phase() {
        return state.phase();
    }

    public Light lightFor(Road road) {
        return state.lightFor(Objects.requireNonNull(road, "road"));
    }

    /** Seconds until the current phase ends. */
    public int secondsLeft() {
        return secondsLeft;
    }

    /** Part 2: someone pressed the crossing button. */
    public void requestCrossing() {
        throw new UnsupportedOperationException("Part 2: remember the request, and cut a long-running green short");
    }

    /** Part 2: WALK during the walk phase, DONT_WALK at every other time. */
    public PedestrianLight pedestrianLight() {
        throw new UnsupportedOperationException("Part 2: report what the people waiting to cross see");
    }

    private void enter(SignalState next) {
        state = next;
        secondsLeft = next.duration(timings);
    }
}
