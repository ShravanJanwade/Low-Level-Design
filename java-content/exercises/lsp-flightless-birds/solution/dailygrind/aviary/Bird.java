package dailygrind.aviary;

import java.util.Objects;

/** A bird in the garden café's aviary. Everything here is true of every bird, penguins included. */
public abstract class Bird {
    private final String name;

    protected Bird(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String name() {
        return name;
    }

    /** How this bird gets its morning exercise. Every bird can keep this promise. */
    public abstract String exercise();
}
