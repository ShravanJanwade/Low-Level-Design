package trafficsignal.control;

import java.util.List;
import trafficsignal.signal.TrafficSignal;

/** Coordinates the signals along one north-south road, in the order a northbound vehicle meets them. */
public final class ControlCenter {

    public ControlCenter(List<TrafficSignal> corridor) {
        throw new UnsupportedOperationException("Part 3: keep the signals in corridor order; refuse an empty corridor");
    }

    /** One second passes at every signal. */
    public void tick() {
        throw new UnsupportedOperationException("Part 3: tick every signal once");
    }

    /** An emergency vehicle heading north is approaching the signal at this position. */
    public void emergencyApproaching(int position) {
        throw new UnsupportedOperationException("Part 3: hold north-south green here and at the next signal");
    }

    /** The emergency vehicle has passed the signal at this position. */
    public void emergencyPassed(int position) {
        throw new UnsupportedOperationException("Part 3: release the signal it has passed");
    }
}
