package trafficsignal.signal;

import trafficsignal.model.Light;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

/** Night mode: north-south flashes yellow and east-west flashes red until the signal leaves night mode. */
final class FlashingState implements SignalState {

    @Override
    public Phase phase() {
        return Phase.FLASHING;
    }

    @Override
    public Light lightFor(Road asked) {
        return asked == Road.NORTH_SOUTH ? Light.FLASHING_YELLOW : Light.FLASHING_RED;
    }

    @Override
    public int duration(Timings timings) {
        return timings.greenSeconds();
    }

    @Override
    public SignalState next(TrafficSignal signal) {
        return this;
    }

    @Override
    public void onCrossingRequest(TrafficSignal signal) {
        // At night the crossing is uncontrolled, so the button does nothing.
    }
}
