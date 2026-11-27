package dailygrind.machines;

import java.util.Locale;

/** An espresso machine. Its promise: brew works for every size on the menu. */
public class CoffeeMachine {
    public String brew(Size size) {
        return size.name().toLowerCase(Locale.ROOT) + " coffee";
    }
}
