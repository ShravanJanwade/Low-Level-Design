import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Supplier;

public class Main {
    public static void main(String[] args) {
        AtomicInteger guestsBuilt = new AtomicInteger();
        Supplier<String> walkIn =
                () -> {
                    guestsBuilt.incrementAndGet();
                    return "Guest";
                };

        Optional<String> found = Optional.of("Ana");
        System.out.println(found.orElse(walkIn.get()));
        System.out.println(found.orElseGet(walkIn));
        System.out.println(Optional.<String>empty().orElseGet(walkIn));
        System.out.println(guestsBuilt.get());
    }
}
