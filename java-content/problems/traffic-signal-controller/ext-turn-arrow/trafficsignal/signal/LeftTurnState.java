package trafficsignal.signal;

import trafficsignal.model.Light;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

/** North-south left turns go on a green arrow while everything else waits; then north-south gets its green. */
final class LeftTurnState implements SignalState {
    private static final int ARROW_SECONDS = 8;

    @Override
    public Phase phase() {
        return Phase.NS_ARROW;
    }

    @Override
    public Light lightFor(Road asked) {
        return asked == Road.NORTH_SOUTH ? Light.GREEN_ARROW : Light.RED;
    }

    @Override
    public int duration(Timings timings) {
        return ARROW_SECONDS;
    }

    @Override
    public SignalState next(TrafficSignal signal) {
        return new GreenState(Road.NORTH_SOUTH);
    }

    /** Where a green for this road begins: north-south starts with its arrow. */
    static SignalState startOfGreen(Road road) {
        return road == Road.NORTH_SOUTH ? new LeftTurnState() : new GreenState(road);
    }
}
