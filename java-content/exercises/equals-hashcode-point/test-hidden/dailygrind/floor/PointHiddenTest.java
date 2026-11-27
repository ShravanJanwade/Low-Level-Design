package dailygrind.floor;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Point contracts, hidden cases")
class PointHiddenTest {
    @Test
    @DisplayName("equals works through an Object reference")
    void equalsThroughObjectReference() {
        Object other = new Point(1, 2);
        assertTrue(new Point(1, 2).equals(other));
    }

    @Test
    @DisplayName("a point never equals null")
    void neverEqualsNull() {
        assertFalse(new Point(1, 2).equals(null));
    }

    @Test
    @DisplayName("a point never equals an object of another type")
    void neverEqualsAnotherType() {
        assertNotEquals(new Point(2, 0), "Point(2, 0)");
    }

    @Test
    @DisplayName("equals is symmetric")
    void equalsIsSymmetric() {
        Object a = new Point(3, 4);
        Object b = new Point(3, 4);
        assertTrue(a.equals(b));
        assertTrue(b.equals(a));
    }

    @Test
    @DisplayName("a HashSet keeps one copy of equal points")
    void hashSetKeepsOneCopy() {
        Set<Point> cells = new HashSet<>();
        cells.add(new Point(0, 0));
        cells.add(new Point(0, 0));
        assertEquals(1, cells.size());
    }

    @Test
    @DisplayName("negative coordinates work as keys")
    void negativeCoordinates() {
        Map<Point, String> areas = new HashMap<>();
        areas.put(new Point(-1, -5), "patio");
        assertEquals("patio", areas.get(new Point(-1, -5)));
    }

    @Test
    @DisplayName("hashCode stays the same across calls")
    void stableHashCode() {
        Point point = new Point(7, 7);
        assertEquals(point.hashCode(), point.hashCode());
    }
}
