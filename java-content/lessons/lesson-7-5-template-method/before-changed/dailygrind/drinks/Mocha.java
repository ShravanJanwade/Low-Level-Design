package dailygrind.drinks;

import java.util.ArrayList;
import java.util.List;

/** Makes a mocha. Its steps were copied from the latte, with chocolate and cream added. */
public final class Mocha {
    public List<String> make(String customer) {
        List<String> steps = new ArrayList<>();
        steps.add("grind beans");
        steps.add("pull a double shot with chocolate");
        steps.add("steam milk");
        steps.add("pour into a cup");
        steps.add("label the cup for " + customer);
        steps.add("top with whipped cream");
        steps.add("call " + customer);
        return steps;
    }
}
