package tictactoe.model;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LineCounters, part 2")
class LineCountersTest {
    @Test
    @DisplayName("a row is complete on its n-th mark, not before")
    void rowCompletesOnLastMark() {
        LineCounters counters = new LineCounters(3);

        assertFalse(counters.record(0, 0, Mark.X));
        assertFalse(counters.record(0, 1, Mark.X));
        assertTrue(counters.record(0, 2, Mark.X));
    }

    @Test
    @DisplayName("a line that holds both marks is never complete")
    void mixedLine() {
        LineCounters counters = new LineCounters(3);

        assertFalse(counters.record(0, 0, Mark.X));
        assertFalse(counters.record(0, 1, Mark.O));
        assertFalse(counters.record(0, 2, Mark.X));
    }

    @Test
    @DisplayName("O marks complete a column too")
    void oColumn() {
        LineCounters counters = new LineCounters(4);
        for (int row = 0; row < 3; row++) {
            assertFalse(counters.record(row, 2, Mark.O));
        }

        assertTrue(counters.record(3, 2, Mark.O));
    }
}
