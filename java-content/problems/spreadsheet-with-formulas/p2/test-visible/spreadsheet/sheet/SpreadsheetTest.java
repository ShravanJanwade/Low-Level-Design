package spreadsheet.sheet;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Spreadsheet, part 1")
class SpreadsheetTest {
    private final Spreadsheet sheet = new Spreadsheet();

    @Test
    @DisplayName("a new sheet reads 0 in every cell")
    void emptyCellsReadZero() {
        assertEquals(0, sheet.get("A1"));
        assertEquals(0, sheet.get("Z99"));
    }

    @Test
    @DisplayName("set stores a whole number and get reads it back")
    void setThenGet() {
        sheet.set("A1", "42");

        assertEquals(42, sheet.get("A1"));
    }

    @Test
    @DisplayName("contents gives back exactly what was set")
    void contentsAsTyped() {
        sheet.set("B2", "17");

        assertEquals("17", sheet.contents("B2"));
        assertEquals("", sheet.contents("B3"));
    }

    @Test
    @DisplayName("setting a cell again replaces its value")
    void replace() {
        sheet.set("A1", "1");

        sheet.set("A1", "2");

        assertEquals(2, sheet.get("A1"));
    }

    @Test
    @DisplayName("negative numbers are whole numbers too")
    void negative() {
        sheet.set("C3", "-45");

        assertEquals(-45, sheet.get("C3"));
    }

    @Test
    @DisplayName("setting an empty string clears the cell")
    void clear() {
        sheet.set("A1", "9");

        sheet.set("A1", "");

        assertEquals(0, sheet.get("A1"));
        assertEquals("", sheet.contents("A1"));
    }
}
