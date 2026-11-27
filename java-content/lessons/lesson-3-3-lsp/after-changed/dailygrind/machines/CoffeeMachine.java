package dailygrind.machines;

import java.util.Locale;
import java.util.Set;

/** An espresso machine. Its promise, kept by every machine: brew works for any size in sizes(). */
public abstract class CoffeeMachine {
    /** The cup sizes this machine can make. */
    public abstract Set<Size> sizes();

    /** Final, so no subclass can add conditions of its own. */
    public final String brew(Size size) {
        if (!sizes().contains(size)) {
            throw new IllegalArgumentException(size + " is not one of this machine's sizes");
        }
        return size.name().toLowerCase(Locale.ROOT) + " coffee";
    }
}
