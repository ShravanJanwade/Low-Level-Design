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
    private Road preemptedFor;

    /** Starts with north-south green, at the beginning of its green time. */
    public TrafficSignal(Timings timings) {
        this.timings = Objects.requireNonNull(timings, "timings");
        enter(new GreenState(Road.NORTH_SOUTH));
    }

    /** One second passes. When the phase's time runs out, the next phase begins; a held green never runs out. */
    public void tick() {
        if (isPreempted() && state.isGreenFor(preemptedFor)) {
            return;
        }
        secondsLeft--;
        if (secondsLeft == 0) {
            endPhaseNow();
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

    /** An emergency vehicle needs this road to have green, and to keep it until release(). */
    public void preempt(Road road) {
        preemptedFor = Objects.requireNonNull(road, "road");
        state.onPreempt(this, road);
    }

    /** The emergency is over. A held green starts again with its full time, or its minimum if someone waits to cross. */
    public void release() {
        if (!isPreempted()) {
            return;
        }
        boolean wasHeld = state.isGreenFor(preemptedFor);
        preemptedFor = null;
        if (wasHeld) {
            secondsLeft = timings.greenSeconds();
            if (crossingRequested) {
                cutGreenToMinimum();
            }
        }
    }

    public boolean isPreempted() {
        return preemptedFor != null;
    }

    /** Switches to flashing lights until leaveNightMode(). */
    public void enterNightMode() {
        crossingRequested = false;
        enter(new FlashingState());
    }

    /** Leaves night mode with a fresh north-south green. */
    public void leaveNightMode() {
        if (state instanceof FlashingState) {
            enter(new GreenState(Road.NORTH_SOUTH));
        }
    }

    Road preemptedRoad() {
        return preemptedFor;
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
            endPhaseNow();
        } else {
            secondsLeft = Math.min(secondsLeft, timings.minGreenSeconds() - elapsed);
        }
    }

    void endPhaseNow() {
        enter(state.next(this));
    }

    private void enter(SignalState next) {
        state = next;
        secondsLeft = next.duration(timings);
    }
}
