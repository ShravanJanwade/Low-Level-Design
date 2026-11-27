package spreadsheet.sheet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import spreadsheet.exception.CycleException;

@DisplayName("Spreadsheet, part 3: cycles and recalculation")
class RecalcTest {
    private final List<String> evaluated = new ArrayList<>();
    private final Spreadsheet sheet = new Spreadsheet(evaluated::add);

    @Test
    @DisplayName("a formula that refers to its own cell is refused")
    void selfReference() {
        assertThrows(CycleException.class, () -> sheet.set("A1", "=A1+1"));
        assertEquals("", sheet.contents("A1"));
    }

    @Test
    @DisplayName("a loop through other cells is refused, and the sheet stays as it was")
    void loopThroughOtherCells() {
        sheet.set("A1", "=B1+1");
        sheet.set("B1", "=C1+1");
        sheet.set("C1", "7");

        assertThrows(CycleException.class, () -> sheet.set("C1", "=A1+1"));

        assertEquals("7", sheet.contents("C1"));
        assertEquals(9, sheet.get("A1"));
    }

    @Test
    @DisplayName("reading cells evaluates nothing")
    void readsAreFree() {
        sheet.set("A1", "1");
        sheet.set("B1", "=A1+1");
        evaluated.clear();

        sheet.get("B1");
        sheet.get("B1");

        assertEquals(List.of(), evaluated);
    }

    @Test
    @DisplayName("changing a cell evaluates only the formulas that depend on it")
    void onlyDependents() {
        sheet.set("A1", "1");
        sheet.set("A2", "2");
        sheet.set("B1", "=A1+1");
        sheet.set("B2", "=A2+1");
        evaluated.clear();

        sheet.set("A1", "5");

        assertEquals(List.of("B1"), evaluated);
        assertEquals(6, sheet.get("B1"));
    }

    @Test
    @DisplayName("a formula reached by two paths is evaluated once, after both")
    void diamond() {
        sheet.set("A1", "1");
        sheet.set("B1", "=A1+1");
        sheet.set("C1", "=A1+2");
        sheet.set("D1", "=B1+C1");
        evaluated.clear();

        sheet.set("A1", "10");

        assertEquals(3, evaluated.size(), "B1, C1 and D1 once each: " + evaluated);
        assertEquals("D1", evaluated.get(2));
        assertTrue(evaluated.containsAll(List.of("B1", "C1")));
        assertEquals(23, sheet.get("D1"));
    }

    @Test
    @DisplayName("setting a formula evaluates it once, then the formulas that use it")
    void newFormula() {
        sheet.set("C1", "=B1+1");
        evaluated.clear();

        sheet.set("B1", "=A1+5");

        assertEquals(List.of("B1", "C1"), evaluated);
        assertEquals(6, sheet.get("C1"));
    }
}
