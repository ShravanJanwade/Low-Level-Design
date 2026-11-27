package dailygrind.drinks;

import java.util.ArrayList;
import java.util.List;

/** Makes an americano. Its steps were copied from the latte and edited by hand. */
public final class Americano {
    public List<String> make(String customer) {
        List<String> steps = new ArrayList<>();
        steps.add("grind beans");
        steps.add("pull a shot, add hot water");
        steps.add("pour into a cup");
        steps.add("label the cup for " + customer);
        steps.add("call " + customer);
        return steps;
    }
}
