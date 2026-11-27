package trafficsignal.signal;

import trafficsignal.model.Light;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

/** The signal at one intersection. Time moves only when tick() is called, one second per tick. */
public final class TrafficSignal {

    /** Starts with north-south green, at the beginning of its green time. */
    public TrafficSignal(Timings timings) {
        throw new UnsupportedOperationException("Part 1: keep the timings and start in north-south green");
    }

    /** One second passes. When the phase's time runs out, the next phase begins. */
    public void tick() {
        throw new UnsupportedOperationException("Part 1: count the second down and move to the next phase at zero");
    }

    public Phase phase() {
        throw new UnsupportedOperationException("Part 1: report the current phase");
    }

    public Light lightFor(Road road) {
        throw new UnsupportedOperationException("Part 1: report what this road's light shows");
    }

    /** Seconds until the current phase ends. */
    public int secondsLeft() {
        throw new UnsupportedOperationException("Part 1: report the seconds left in this phase");
    }
}
