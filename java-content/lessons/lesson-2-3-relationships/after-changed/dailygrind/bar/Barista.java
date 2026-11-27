package dailygrind.bar;

import java.util.Objects;

/** A barista. Uses whichever espresso machine a drink needs, and keeps none of them. */
public final class Barista {
    private final String name;

    public Barista(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String makeLatte(EspressoMachine machine) {
        return name + " made a latte with " + machine.pullShot();
    }
}
