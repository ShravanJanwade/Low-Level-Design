package trafficsignal.signal;

import trafficsignal.model.Light;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

/** One phase of the cycle: what each road sees, how long the phase lasts, and which phase follows it. */
interface SignalState {
    Phase phase();

    Light lightFor(Road road);

    int duration(Timings timings);

    SignalState next();
}
