package dailygrind.drinks;

import java.util.ArrayList;
import java.util.List;

/** Makes a latte. Its steps were copied from the other drinks, with milk added. */
public final class Latte {
    public List<String> make(String customer) {
        List<String> steps = new ArrayList<>();
        steps.add("grind beans");
        steps.add("pull a double shot");
        steps.add("steam milk");
        steps.add("pour into a cup");
        steps.add("label the cup for " + customer);
        steps.add("call " + customer);
        return steps;
    }
}
