package dailygrind.machine;

import java.util.Objects;

/** The counter till. It asks the machine for drinks by name. */
public final class Till {
    private final CoffeeMachine machine;

    public Till(CoffeeMachine machine) {
        this.machine = Objects.requireNonNull(machine, "machine");
    }

    public String espresso() {
        return machine.espresso();
    }

    public String latte() {
        return machine.latte();
    }
}
