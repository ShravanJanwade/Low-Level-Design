package dailygrind.drinks;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.function.Supplier;

/** The same fixed steps with no subclasses: the step that varies is passed in as a lambda. */
public final class Recipe {
    private final Supplier<String> brew;
    private final boolean milk;

    public Recipe(Supplier<String> brew, boolean milk) {
        this.brew = Objects.requireNonNull(brew, "brew");
        this.milk = milk;
    }

    public List<String> make(String customer) {
        List<String> steps = new ArrayList<>();
        steps.add("grind beans");
        steps.add(brew.get());
        if (milk) {
            steps.add("steam milk");
        }
        steps.add("pour into a cup");
        steps.add("call " + customer);
        return List.copyOf(steps);
    }
}
