package dailygrind.floor;

import java.util.Objects;

/** The espresso machine. It reports its problems to the hub and knows nothing else. */
public final class EspressoMachine {
    private final FloorHub hub;

    public EspressoMachine(FloorHub hub) {
        this.hub = Objects.requireNonNull(hub, "hub");
    }

    public void beansOut() {
        hub.beansOut();
    }
}
