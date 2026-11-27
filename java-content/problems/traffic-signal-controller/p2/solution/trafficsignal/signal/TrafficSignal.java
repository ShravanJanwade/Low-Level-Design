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
    private boolean crossingRequested;

    /** Starts with north-south green, at the beginning of its green time. */
    public TrafficSignal(Timings timings) {
        this.timings = Objects.requireNonNull(timings, "timings");
        enter(new GreenState(Road.NORTH_SOUTH));
    }

    /** One second passes. When the phase's time runs out, the next phase begins. */
    public void tick() {
        secondsLeft--;
        if (secondsLeft == 0) {
            enter(state.next(this));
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

    /** Someone pressed the crossing button. What that does depends on the phase. */
    public void requestCrossing() {
        state.onCrossingRequest(this);
    }

    /** WALK during the walk phase, DONT_WALK at every other time. */
    public PedestrianLight pedestrianLight() {
        return state.pedestrianLight();
    }

    void rememberCrossing() {
        crossingRequested = true;
    }

    /** True once for each remembered request, which it clears. */
    boolean takeCrossingRequest() {
        boolean requested = crossingRequested;
        crossingRequested = false;
        return requested;
    }

    /** Ends the current green once it has lasted the minimum green time, or at once if it already has. */
    void cutGreenToMinimum() {
        int elapsed = timings.greenSeconds() - secondsLeft;
        if (elapsed >= timings.minGreenSeconds()) {
            enter(state.next(this));
        } else {
            secondsLeft = Math.min(secondsLeft, timings.minGreenSeconds() - elapsed);
        }
    }

    private void enter(SignalState next) {
        state = next;
        secondsLeft = next.duration(timings);
    }
}
