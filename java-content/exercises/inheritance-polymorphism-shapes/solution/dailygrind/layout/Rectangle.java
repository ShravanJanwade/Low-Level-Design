package dailygrind.layout;

/** A rectangular table or counter, measured in meters. */
public final class Rectangle extends Shape {
    private final double width;
    private final double depth;

    public Rectangle(String name, double width, double depth) {
        super(name);
        if (width <= 0 || depth <= 0) {
            throw new IllegalArgumentException("sides must be positive: " + width + " x " + depth);
        }
        this.width = width;
        this.depth = depth;
    }

    public double width() {
        return width;
    }

    public double depth() {
        return depth;
    }

    @Override
    public double area() {
        return width * depth;
    }
}
