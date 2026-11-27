package dailygrind.machines;

import java.util.EnumSet;
import java.util.Set;

/** The pop-up stand's compact machine. It says up front that a large cup does not fit. */
public class CompactMachine extends CoffeeMachine {
    @Override
    public Set<Size> sizes() {
        return EnumSet.of(Size.SMALL, Size.MEDIUM);
    }
}
