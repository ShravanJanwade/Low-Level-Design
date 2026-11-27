package dailygrind.machines;

import java.util.EnumSet;
import java.util.Set;

/** The shop's full-size machine: every cup on the menu fits. */
public class ShopMachine extends CoffeeMachine {
    @Override
    public Set<Size> sizes() {
        return EnumSet.allOf(Size.class);
    }
}
