package dailygrind.floor;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Point as a map key")
class PointTest {
    @Test
    @DisplayName("finds a table using a new Point with the same coordinates")
    void findsTableWithEqualPoint() {
        FloorPlan plan = new FloorPlan();
        plan.placeTable(new Point(2, 0), 7);
        assertEquals(Optional.of(7), plan.tableAt(new Point(2, 0)));
    }

    @Test
    @DisplayName("placing a table on the same cell twice keeps one entry")
    void sameCellTwice() {
        FloorPlan plan = new FloorPlan();
        plan.placeTable(new Point(1, 1), 3);
        plan.placeTable(new Point(1, 1), 4);
        assertEquals(1, plan.tableCount());
        assertEquals(Optional.of(4), plan.tableAt(new Point(1, 1)));
    }

    @Test
    @DisplayName("equal points have equal hash codes")
    void equalPointsHaveEqualHashCodes() {
        assertEquals(new Point(5, 9).hashCode(), new Point(5, 9).hashCode());
    }

    @Test
    @DisplayName("points with swapped coordinates are not equal")
    void swappedCoordinatesAreNotEqual() {
        assertNotEquals(new Point(1, 2), new Point(2, 1));
    }

    @Test
    @DisplayName("toString reads like Point(2, 0)")
    void readableToString() {
        assertEquals("Point(2, 0)", new Point(2, 0).toString());
    }
}
