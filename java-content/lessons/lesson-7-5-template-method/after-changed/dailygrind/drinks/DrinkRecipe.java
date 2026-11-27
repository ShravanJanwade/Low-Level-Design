package dailygrind.drinks;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** The one way Daily Grind makes every drink. Subclasses fill in the steps that differ. */
public abstract class DrinkRecipe {
    /** The template method: the same steps, in the same order, for every drink. */
    public final List<String> make(String customer) {
        List<String> steps = new ArrayList<>();
        steps.add("grind beans");
        steps.add(brew());
        if (wantsMilk()) {
            steps.add("steam milk");
        }
        steps.add("pour into a cup");
        steps.add("label the cup for " + customer);
        topping().ifPresent(topping -> steps.add("top with " + topping));
        steps.add("call " + customer);
        return List.copyOf(steps);
    }

    /** The step every drink must fill in: how the coffee itself is made. */
    protected abstract String brew();

    /** Hook: drinks with milk override this. */
    protected boolean wantsMilk() {
        return false;
    }

    /** Hook: a topping, for the drinks that have one. */
    protected Optional<String> topping() {
        return Optional.empty();
    }
}
