package trafficsignal.signal;

import java.util.Objects;
import trafficsignal.model.Light;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

/** One road has green and the other has red. */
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
    public SignalState next() {
        return new YellowState(road);
    }
}
