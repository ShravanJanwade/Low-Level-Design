package dailygrind.layout;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Shapes on the floor plan")
class ShapeTest {
    private static final double TOLERANCE = 1e-9;

    @Test
    @DisplayName("a circle's area is pi times the radius squared")
    void circleArea() {
        assertEquals(Math.PI * 0.25, new Circle("Round table", 0.5).area(), TOLERANCE);
    }

    @Test
    @DisplayName("a rectangle's area is its width times its depth")
    void rectangleArea() {
        assertEquals(1.6, new Rectangle("Long table", 2.0, 0.8).area(), TOLERANCE);
    }

    @Test
    @DisplayName("the planner adds up every table")
    void plannerAddsUp() {
        List<Shape> tables = List.of(new Rectangle("Counter", 3.0, 0.5), new Rectangle("Long table", 2.0, 0.8));
        assertEquals(3.1, new FloorPlanner().totalArea(tables), TOLERANCE);
    }
}
