package spreadsheet.sheet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import spreadsheet.exception.FormulaException;
import spreadsheet.formula.FormulaParser;

@DisplayName("Spreadsheet, part 2: formulas")
class FormulaTest {
    private final Spreadsheet sheet = new Spreadsheet();

    @Test
    @DisplayName("a formula adds the values of the cells it names")
    void addsCells() {
        sheet.set("A1", "5");
        sheet.set("B2", "7");

        sheet.set("C1", "=A1+B2");

        assertEquals(12, sheet.get("C1"));
    }

    @Test
    @DisplayName("a formula adds and subtracts from left to right")
    void leftToRight() {
        sheet.set("A1", "20");
        sheet.set("B1", "8");

        sheet.set("C1", "=A1-B1+10");

        assertEquals(22, sheet.get("C1"));
    }

    @Test
    @DisplayName("an empty cell counts as 0 in a formula")
    void emptyIsZero() {
        sheet.set("A1", "4");

        sheet.set("C1", "=A1+Z9");

        assertEquals(4, sheet.get("C1"));
    }

    @Test
    @DisplayName("changing a cell changes every formula that uses it")
    void followsChanges() {
        sheet.set("A1", "1");
        sheet.set("B1", "=A1+1");
        sheet.set("C1", "=A1+A1");

        sheet.set("A1", "10");

        assertEquals(11, sheet.get("B1"));
        assertEquals(20, sheet.get("C1"));
    }

    @Test
    @DisplayName("a formula can use the value of another formula")
    void formulaOfFormula() {
        sheet.set("A1", "2");
        sheet.set("A2", "=A1+3");
        sheet.set("A3", "=A2+A1");

        sheet.set("A1", "4");

        assertEquals(11, sheet.get("A3"));
    }

    @Test
    @DisplayName("contents gives back a formula exactly as it was typed")
    void contentsKeepsTheFormula() {
        sheet.set("C1", "=A1 + B2");

        assertEquals("=A1 + B2", sheet.contents("C1"));
    }

    @Test
    @DisplayName("the parser lists the cells a formula reads")
    void parserListsReferences() {
        assertEquals(Set.of("A1", "B2"), FormulaParser.parse("=A1+B2-A1+3").references());
        assertEquals(Set.of(), FormulaParser.parse("=4-1").references());
    }

    @Test
    @DisplayName("an invalid formula throws FormulaException and leaves the cell as it was")
    void invalidFormula() {
        sheet.set("C1", "=A1+1");

        assertThrows(FormulaException.class, () -> sheet.set("C1", "=A1+"));
        assertEquals("=A1+1", sheet.contents("C1"));
    }
}
