package dailygrind.machines;

import java.util.Locale;
import java.util.Objects;

/** Makes each order on the machine it was given. It asks the machine, never which class it is. */
public class OrderStation {
    private final CoffeeMachine machine;

    public OrderStation(CoffeeMachine machine) {
        this.machine = Objects.requireNonNull(machine, "machine");
    }

    public String serve(Size size) {
        if (!machine.sizes().contains(size)) {
            return "sorry, no " + size.name().toLowerCase(Locale.ROOT) + " cups here";
        }
        return machine.brew(size);
    }
}
