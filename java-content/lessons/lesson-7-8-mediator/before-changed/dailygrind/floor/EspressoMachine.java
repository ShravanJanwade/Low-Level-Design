package dailygrind.floor;

import java.util.Objects;

/** The espresso machine. When the beans run out, it stops the till and alerts the barista itself. */
public final class EspressoMachine {
    private final Till till;
    private final BaristaScreen screen;
    private final CustomerApp app;

    public EspressoMachine(Till till, BaristaScreen screen, CustomerApp app) {
        this.till = Objects.requireNonNull(till, "till");
        this.screen = Objects.requireNonNull(screen, "screen");
        this.app = Objects.requireNonNull(app, "app");
    }

    public void beansOut() {
        till.pauseOrders("out of beans");
        screen.alert("refill the beans");
        app.pauseCoffee();
    }
}
