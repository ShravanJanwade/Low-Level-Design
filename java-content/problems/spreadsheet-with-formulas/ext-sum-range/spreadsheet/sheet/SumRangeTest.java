package spreadsheet.sheet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import spreadsheet.exception.CycleException;
import spreadsheet.formula.FormulaParser;

@DisplayName("SUM over a range")
class SumRangeTest {
    private final List<String> evaluated = new ArrayList<>();
    private final Spreadsheet sheet = new Spreadsheet(evaluated::add);

    @Test
    @DisplayName("SUM adds every cell in the rectangle")
    void sums() {
        sheet.set("A1", "1");
        sheet.set("A2", "2");
        sheet.set("B1", "3");

        sheet.set("C1", "=SUM(A1:B2)+10");

        assertEquals(16, sheet.get("C1"));
        assertEquals(Set.of("A1", "A2", "B1", "B2"), FormulaParser.parse("=SUM(A1:B2)").references());
    }

    @Test
    @DisplayName("changing any cell in the range recalculates the SUM, and only it")
    void recalculates() {
        sheet.set("C1", "=SUM(A1:A3)");
        sheet.set("D1", "=B9+1");
        evaluated.clear();

        sheet.set("A2", "5");

        assertEquals(List.of("C1"), evaluated);
        assertEquals(5, sheet.get("C1"));
    }

    @Test
    @DisplayName("a SUM over a range that holds its own cell is a cycle")
    void rangeCycle() {
        assertThrows(CycleException.class, () -> sheet.set("A2", "=SUM(A1:A3)"));
    }
}
