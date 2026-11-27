package dailygrind.layout;

import java.util.List;

/** Adds up the floor space that Daily Grind's tables take. */
public final class FloorPlanner {
    public double totalArea(List<Shape> tables) {
        double total = 0;
        for (Shape table : tables) {
            if (table instanceof Circle circle) {
                total += Math.PI * circle.radius() * circle.radius();
            } else if (table instanceof Rectangle rectangle) {
                total += rectangle.width() * rectangle.depth();
            }
        }
        return total;
    }
}
