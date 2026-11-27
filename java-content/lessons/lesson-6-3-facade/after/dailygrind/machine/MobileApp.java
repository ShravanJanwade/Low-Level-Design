package dailygrind.machine;

import java.util.Objects;

/** The mobile ordering app. It asks the same machine for drinks by name. */
public final class MobileApp {
    private final CoffeeMachine machine;

    public MobileApp(CoffeeMachine machine) {
        this.machine = Objects.requireNonNull(machine, "machine");
    }

    public String espresso() {
        return machine.espresso();
    }

    public String latte() {
        return machine.latte();
    }
}
