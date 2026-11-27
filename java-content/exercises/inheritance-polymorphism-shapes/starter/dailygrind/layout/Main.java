package dailygrind.layout;

import java.util.List;
import java.util.Locale;

/** Plans the new patio and prints the floor space each table takes. */
public class Main {
    public static void main(String[] args) {
        List<Shape> tables =
                List.of(
                        new Circle("Window table", 0.4),
                        new Rectangle("Long table", 2.0, 0.8),
                        new Rectangle("Counter", 3.0, 0.5));
        for (Shape table : tables) {
            System.out.println(String.format(Locale.ROOT, "%s: %.2f sq m", table.name(), table.area()));
        }
        double total = new FloorPlanner().totalArea(tables);
        System.out.println(String.format(Locale.ROOT, "Total: %.2f sq m", total));
    }
}
