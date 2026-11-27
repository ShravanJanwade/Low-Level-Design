package dailygrind.machines;

import java.util.List;
import java.util.Objects;

/** Shows the sizes a customer can order at this counter: whatever the machine says it can make. */
public class MenuBoard {
    private final CoffeeMachine machine;

    public MenuBoard(CoffeeMachine machine) {
        this.machine = Objects.requireNonNull(machine, "machine");
    }

    public List<Size> sizes() {
        return List.copyOf(machine.sizes());
    }
}
