package dailygrind.layout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Shapes, hidden cases")
class ShapeHiddenTest {
    private static final double TOLERANCE = 1e-9;

    /** A kind of shape the planner has never heard of. */
    private static final class Booth extends Shape {
        Booth() {
            super("Corner booth");
        }

        @Override
        public double area() {
            return 2.5;
        }
    }

    @Test
    @DisplayName("the planner counts a kind of shape it has never seen")
    void plannerCountsNewShapes() {
        assertEquals(2.5, new FloorPlanner().totalArea(List.of(new Booth())), TOLERANCE);
    }

    @Test
    @DisplayName("an empty floor plan has no area")
    void emptyPlanHasNoArea() {
        assertEquals(0.0, new FloorPlanner().totalArea(List.of()), TOLERANCE);
    }

    @Test
    @DisplayName("area works through a Shape variable")
    void areaThroughShapeVariable() {
        Shape table = new Circle("Round table", 1.0);
        assertEquals(Math.PI, table.area(), TOLERANCE);
    }

    @Test
    @DisplayName("the planner mixes circles and rectangles")
    void plannerMixesShapes() {
        List<Shape> tables = List.of(new Circle("Round table", 1.0), new Rectangle("Counter", 3.0, 0.5));
        assertEquals(Math.PI + 1.5, new FloorPlanner().totalArea(tables), TOLERANCE);
    }

    @Test
    @DisplayName("a circle with a radius of zero is rejected")
    void zeroRadiusIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> new Circle("Dot", 0));
    }
}
