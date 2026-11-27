package trafficsignal.control;

import java.util.List;
import trafficsignal.model.Road;
import trafficsignal.signal.TrafficSignal;

/**
 * Coordinates the signals along one north-south road, in the order a northbound vehicle meets them.
 * The signals never refer to each other: the rule that links them lives here and only here.
 */
public final class ControlCenter {
    private final List<TrafficSignal> corridor;

    public ControlCenter(List<TrafficSignal> corridor) {
        this.corridor = List.copyOf(corridor);
        if (this.corridor.isEmpty()) {
            throw new IllegalArgumentException("A corridor needs at least one signal");
        }
    }

    /** One second passes at every signal. */
    public void tick() {
        corridor.forEach(TrafficSignal::tick);
    }

    /** An emergency vehicle heading north is approaching this signal: hold green here and at the next one. */
    public void emergencyApproaching(int position) {
        signalAt(position).preempt(Road.NORTH_SOUTH);
        if (position + 1 < corridor.size()) {
            corridor.get(position + 1).preempt(Road.NORTH_SOUTH);
        }
    }

    /** Night mode for the whole corridor at once: every signal flashes, or every signal starts its cycle again. */
    public void nightMode(boolean on) {
        for (TrafficSignal signal : corridor) {
            if (on) {
                signal.enterNightMode();
            } else {
                signal.leaveNightMode();
            }
        }
    }

    /** The emergency vehicle has passed this signal, so it can return to its cycle. */
    public void emergencyPassed(int position) {
        signalAt(position).release();
    }

    private TrafficSignal signalAt(int position) {
        if (position < 0 || position >= corridor.size()) {
            throw new IllegalArgumentException("No signal at position " + position + " in a corridor of " + corridor.size());
        }
        return corridor.get(position);
    }
}
