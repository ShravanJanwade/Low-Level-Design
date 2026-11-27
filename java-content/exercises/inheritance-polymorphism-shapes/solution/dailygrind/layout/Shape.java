package dailygrind.layout;

import java.util.Objects;

/** A table top on Daily Grind's floor plan. Each kind of shape knows its own area. */
public class Shape {
    private final String name;

    public Shape(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public final String name() {
        return name;
    }

    /** The floor space this shape covers, in square meters. */
    public double area() {
        throw new UnsupportedOperationException("Override area() in " + getClass().getSimpleName());
    }
}
