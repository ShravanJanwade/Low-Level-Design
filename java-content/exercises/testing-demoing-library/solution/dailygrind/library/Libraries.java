package dailygrind.library;

import java.time.Clock;
import java.util.Objects;
import java.util.Set;
import java.util.function.BiFunction;

/** Opens the library that your tests and your driver use. Leave this file as it is. */
public final class Libraries {
    /** The five books on the café's shelf. */
    public static final Set<String> SHELF = Set.of("Dune", "Emma", "Beloved", "Matilda", "Ulysses");

    private static BiFunction<Clock, Set<String>, Library> opener = StandardLibrary::new;

    private Libraries() {}

    /** A library holding the shelf's five books, running on the given clock. */
    public static Library open(Clock clock) {
        return opener.apply(Objects.requireNonNull(clock, "clock"), SHELF);
    }

    /** Lets the hidden checks run your tests and your driver against other libraries. */
    static void checkWith(BiFunction<Clock, Set<String>, Library> replacement) {
        opener = Objects.requireNonNull(replacement, "replacement");
    }
}
