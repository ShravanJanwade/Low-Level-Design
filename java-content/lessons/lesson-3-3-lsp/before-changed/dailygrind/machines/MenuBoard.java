package dailygrind.machines;

import java.util.List;
import java.util.Objects;

/** Shows the sizes a customer can order at this counter, after checking which machine it has. */
public class MenuBoard {
    private final CoffeeMachine machine;

    public MenuBoard(CoffeeMachine machine) {
        this.machine = Objects.requireNonNull(machine, "machine");
    }

    public List<Size> sizes() {
        if (machine instanceof CompactMachine) {
            return List.of(Size.SMALL, Size.MEDIUM);
        }
        if (machine instanceof TravelMachine) {
            return List.of(Size.SMALL);
        }
        return List.of(Size.values());
    }
}
