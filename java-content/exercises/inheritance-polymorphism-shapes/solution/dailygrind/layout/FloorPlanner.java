package dailygrind.layout;

import java.util.List;

/** Adds up the floor space that Daily Grind's tables take, whatever their shape. */
public final class FloorPlanner {
    public double totalArea(List<Shape> tables) {
        double total = 0;
        for (Shape table : tables) {
            total += table.area();
        }
        return total;
    }
}
