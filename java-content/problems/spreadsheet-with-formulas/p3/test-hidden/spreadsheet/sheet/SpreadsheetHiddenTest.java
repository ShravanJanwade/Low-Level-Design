package spreadsheet.sheet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Spreadsheet, part 1, hidden cases")
class SpreadsheetHiddenTest {
    private final Spreadsheet sheet = new Spreadsheet();

    @Test
    @DisplayName("cell names with several letters and digits work, such as AB12")
    void longNames() {
        sheet.set("AB12", "5");

        assertEquals(5, sheet.get("AB12"));
    }

    @Test
    @DisplayName("an invalid cell name is refused")
    void invalidNames() {
        assertThrows(IllegalArgumentException.class, () -> sheet.set("a1", "5"));
        assertThrows(IllegalArgumentException.class, () -> sheet.set("1A", "5"));
        assertThrows(IllegalArgumentException.class, () -> sheet.set("A0", "5"));
        assertThrows(IllegalArgumentException.class, () -> sheet.get(""));
        assertThrows(IllegalArgumentException.class, () -> sheet.contents("A"));
    }

    @Test
    @DisplayName("text that is not a whole number is refused and changes nothing")
    void notANumber() {
        sheet.set("A1", "3");

        assertThrows(IllegalArgumentException.class, () -> sheet.set("A1", "12.5"));
        assertThrows(IllegalArgumentException.class, () -> sheet.set("A1", "ten"));
        assertEquals(3, sheet.get("A1"));
        assertEquals("3", sheet.contents("A1"));
    }

    @Test
    @DisplayName("a number too large for a long is refused")
    void tooLarge() {
        assertThrows(IllegalArgumentException.class, () -> sheet.set("A1", "99999999999999999999"));
    }

    @Test
    @DisplayName("cells are independent of each other")
    void independentCells() {
        sheet.set("A1", "1");
        sheet.set("A2", "2");

        sheet.set("A1", "10");

        assertEquals(10, sheet.get("A1"));
        assertEquals(2, sheet.get("A2"));
    }

    @Test
    @DisplayName("clearing an empty cell is fine")
    void clearEmpty() {
        sheet.set("D4", "");

        assertEquals(0, sheet.get("D4"));
    }

    @Test
    @DisplayName("a null input is refused")
    void nullInput() {
        assertThrows(NullPointerException.class, () -> sheet.set("A1", null));
    }
}
