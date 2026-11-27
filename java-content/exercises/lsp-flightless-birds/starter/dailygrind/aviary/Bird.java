package dailygrind.aviary;

import java.util.Objects;

/** A bird in the garden café's aviary. Every bird is assumed to fly. */
public class Bird {
    private final String name;

    public Bird(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String name() {
        return name;
    }

    public String fly() {
        return name + " flies a lap";
    }
}
