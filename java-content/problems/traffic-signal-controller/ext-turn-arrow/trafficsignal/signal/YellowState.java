package trafficsignal.signal;

import java.util.Objects;
import trafficsignal.model.Light;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

/** The road that had green shows yellow; the other road still has red. People waiting cross next. */
final class YellowState implements SignalState {
    private final Road road;

    YellowState(Road road) {
        this.road = Objects.requireNonNull(road, "road");
    }

    @Override
    public Phase phase() {
        return road == Road.NORTH_SOUTH ? Phase.NS_YELLOW : Phase.EW_YELLOW;
    }

    @Override
    public Light lightFor(Road asked) {
        return asked == road ? Light.YELLOW : Light.RED;
    }

    @Override
    public int duration(Timings timings) {
        return timings.yellowSeconds();
    }

    @Override
    public SignalState next(TrafficSignal signal) {
        if (signal.isPreempted()) {
            return new GreenState(signal.preemptedRoad());
        }
        if (signal.takeCrossingRequest()) {
            return new WalkState(road.other());
        }
        return LeftTurnState.startOfGreen(road.other());
    }
}
