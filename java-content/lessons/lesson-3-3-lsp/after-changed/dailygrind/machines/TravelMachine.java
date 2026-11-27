package dailygrind.machines;

import java.util.EnumSet;
import java.util.Set;

/** The bike cart's travel machine. It says up front that only a small cup fits. */
public class TravelMachine extends CoffeeMachine {
    @Override
    public Set<Size> sizes() {
        return EnumSet.of(Size.SMALL);
    }
}
