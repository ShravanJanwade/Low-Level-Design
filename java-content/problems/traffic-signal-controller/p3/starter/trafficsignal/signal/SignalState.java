package trafficsignal.signal;

import trafficsignal.model.Light;
import trafficsignal.model.PedestrianLight;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

/** One phase of the cycle: what each road sees, how long the phase lasts, and which phase follows it. */
interface SignalState {
    Phase phase();

    Light lightFor(Road road);

    int duration(Timings timings);

    /** The phase that follows this one; it may depend on what the signal remembers, such as a crossing request. */
    SignalState next(TrafficSignal signal);

    default PedestrianLight pedestrianLight() {
        return PedestrianLight.DONT_WALK;
    }

    /** What a press of the crossing button does in this phase. By default the signal remembers it. */
    default void onCrossingRequest(TrafficSignal signal) {
        signal.rememberCrossing();
    }
}
