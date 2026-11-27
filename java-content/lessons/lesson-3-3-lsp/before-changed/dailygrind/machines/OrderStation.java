package dailygrind.machines;

import java.util.Locale;
import java.util.Objects;

/** Makes each order on the machine it was given, after checking which machine that is. */
public class OrderStation {
    private final CoffeeMachine machine;

    public OrderStation(CoffeeMachine machine) {
        this.machine = Objects.requireNonNull(machine, "machine");
    }

    public String serve(Size size) {
        if ((machine instanceof CompactMachine && size == Size.LARGE)
                || (machine instanceof TravelMachine && size != Size.SMALL)) {
            return "sorry, no " + size.name().toLowerCase(Locale.ROOT) + " cups here";
        }
        return machine.brew(size);
    }
}
