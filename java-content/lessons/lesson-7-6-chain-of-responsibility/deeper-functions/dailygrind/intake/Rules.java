package dailygrind.intake;

import java.util.List;
import java.util.Optional;
import java.util.function.Function;

/** Rules as functions: each returns a rejection, or nothing to let the order through. */
public final class Rules {
    private Rules() {}

    /** Runs the rules in order and stops at the first one that answers. */
    public static String check(Order order, List<Function<Order, Optional<String>>> rules) {
        return rules.stream()
                .map(rule -> rule.apply(order))
                .flatMap(Optional::stream)
                .findFirst()
                .orElse("#" + order.number() + " sent to the kitchen");
    }
}
