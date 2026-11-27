package trafficsignal.signal;

import java.util.Objects;
import trafficsignal.model.Light;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

/** One road has green and the other has red. A crossing request cuts the green down to its minimum. */
final class GreenState implements SignalState {
    private final Road road;

    GreenState(Road road) {
        this.road = Objects.requireNonNull(road, "road");
    }

    @Override
    public Phase phase() {
        return road == Road.NORTH_SOUTH ? Phase.NS_GREEN : Phase.EW_GREEN;
    }

    @Override
    public Light lightFor(Road asked) {
        return asked == road ? Light.GREEN : Light.RED;
    }

    @Override
    public int duration(Timings timings) {
        return timings.greenSeconds();
    }

    @Override
    public SignalState next(TrafficSignal signal) {
        return new YellowState(road);
    }

    @Override
    public void onCrossingRequest(TrafficSignal signal) {
        signal.rememberCrossing();
        if (!signal.isPreempted()) {
            signal.cutGreenToMinimum();
        }
    }

    @Override
    public void onPreempt(TrafficSignal signal, Road emergencyRoad) {
        if (emergencyRoad != road) {
            signal.endPhaseNow();
        }
    }

    @Override
    public boolean isGreenFor(Road asked) {
        return asked == road;
    }
}
