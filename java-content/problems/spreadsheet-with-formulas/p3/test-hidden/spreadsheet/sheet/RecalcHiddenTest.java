package spreadsheet.sheet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import spreadsheet.exception.CycleException;
import spreadsheet.exception.FormulaException;

@DisplayName("Spreadsheet, part 3: cycles and recalculation, hidden cases")
class RecalcHiddenTest {
    private final List<String> evaluated = new ArrayList<>();
    private final Spreadsheet sheet = new Spreadsheet(evaluated::add);

    @Test
    @DisplayName("a refused loop evaluates nothing, and later edits still recalculate")
    void refusedLoopEvaluatesNothing() {
        sheet.set("A1", "1");
        sheet.set("B1", "=A1+1");
        evaluated.clear();

        assertThrows(CycleException.class, () -> sheet.set("A1", "=B1+1"));
        assertEquals(List.of(), evaluated);

        sheet.set("A1", "4");
        assertEquals(List.of("B1"), evaluated);
        assertEquals(5, sheet.get("B1"));
    }

    @Test
    @DisplayName("a refused formula keeps the cell's old dependencies working")
    void refusedFormulaKeepsOldReads() {
        sheet.set("B1", "=A1+1");
        assertThrows(CycleException.class, () -> sheet.set("B1", "=B1+A1"));
        evaluated.clear();

        sheet.set("A1", "3");

        assertEquals(List.of("B1"), evaluated);
        assertEquals(4, sheet.get("B1"));
    }

    @Test
    @DisplayName("a loop is found however long it is")
    void longLoop() {
        for (int row = 2; row <= 30; row++) {
            sheet.set("A" + row, "=A" + (row - 1) + "+1");
        }

        assertThrows(CycleException.class, () -> sheet.set("A1", "=A30+1"));
    }

    @Test
    @DisplayName("a formula can read a cell that is still empty, and follows it once it is set")
    void readsAnEmptyCell() {
        sheet.set("B1", "=A1+1");
        evaluated.clear();

        sheet.set("A1", "9");

        assertEquals(List.of("B1"), evaluated);
        assertEquals(10, sheet.get("B1"));
    }

    @Test
    @DisplayName("a formula that stops reading a cell is no longer evaluated when that cell changes")
    void oldReadsAreForgotten() {
        sheet.set("B1", "=A1+1");
        sheet.set("B1", "=A2+1");
        evaluated.clear();

        sheet.set("A1", "5");

        assertEquals(List.of(), evaluated);
    }

    @Test
    @DisplayName("clearing a cell evaluates the formulas that read it")
    void clearingRecalculates() {
        sheet.set("A1", "6");
        sheet.set("B1", "=A1+1");
        evaluated.clear();

        sheet.set("A1", "");

        assertEquals(List.of("B1"), evaluated);
        assertEquals(1, sheet.get("B1"));
    }

    @Test
    @DisplayName("a chain is evaluated in order, each formula once")
    void chainInOrder() {
        sheet.set("A1", "0");
        for (int row = 2; row <= 6; row++) {
            sheet.set("A" + row, "=A" + (row - 1) + "+1");
        }
        evaluated.clear();

        sheet.set("A1", "10");

        assertEquals(List.of("A2", "A3", "A4", "A5", "A6"), evaluated);
        assertEquals(15, sheet.get("A6"));
    }

    @Test
    @DisplayName("an invalid formula evaluates nothing and changes nothing")
    void invalidFormulaEvaluatesNothing() {
        sheet.set("A1", "2");
        sheet.set("B1", "=A1+1");
        evaluated.clear();

        assertThrows(FormulaException.class, () -> sheet.set("A1", "=+"));

        assertEquals(List.of(), evaluated);
        assertEquals(3, sheet.get("B1"));
    }

    @Test
    @DisplayName("a number replacing a formula is not counted as an evaluation")
    void numbersAreNotEvaluations() {
        sheet.set("A1", "=5");
        evaluated.clear();

        sheet.set("A1", "6");

        assertEquals(List.of(), evaluated);
        assertEquals(6, sheet.get("A1"));
    }
}
