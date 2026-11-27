package trafficsignal.signal;

import java.util.Objects;
import trafficsignal.model.Light;
import trafficsignal.model.PedestrianLight;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

/** Every vehicle light is red and people cross. Afterwards the road whose turn was next gets green. */
final class WalkState implements SignalState {
    private final Road nextGreen;

    WalkState(Road nextGreen) {
        this.nextGreen = Objects.requireNonNull(nextGreen, "nextGreen");
    }

    @Override
    public Phase phase() {
        return Phase.WALK;
    }

    @Override
    public Light lightFor(Road asked) {
        return Light.RED;
    }

    @Override
    public int duration(Timings timings) {
        return timings.walkSeconds();
    }

    @Override
    public SignalState next(TrafficSignal signal) {
        return signal.isPreempted() ? new GreenState(signal.preemptedRoad()) : LeftTurnState.startOfGreen(nextGreen);
    }

    @Override
    public PedestrianLight pedestrianLight() {
        return PedestrianLight.WALK;
    }

    @Override
    public void onCrossingRequest(TrafficSignal signal) {
        // People are already crossing: this press needs nothing more.
    }
}
