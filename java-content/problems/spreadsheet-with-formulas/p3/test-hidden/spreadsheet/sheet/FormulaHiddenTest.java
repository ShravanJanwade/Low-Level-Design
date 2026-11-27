package spreadsheet.sheet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import spreadsheet.exception.FormulaException;
import spreadsheet.formula.FormulaParser;

@DisplayName("Spreadsheet, part 2: formulas, hidden cases")
class FormulaHiddenTest {
    private final Spreadsheet sheet = new Spreadsheet();

    @Test
    @DisplayName("spaces in a formula are ignored")
    void spaces() {
        sheet.set("A1", "3");

        sheet.set("B1", "=  A1 +  4 ");

        assertEquals(7, sheet.get("B1"));
    }

    @Test
    @DisplayName("a formula can be a single number or a single cell")
    void singleOperand() {
        sheet.set("A1", "8");
        sheet.set("B1", "=42");
        sheet.set("B2", "=A1");

        assertEquals(42, sheet.get("B1"));
        assertEquals(8, sheet.get("B2"));
    }

    @Test
    @DisplayName("malformed formulas are refused")
    void malformed() {
        for (String formula : List.of("=", "= ", "=A1+", "=+A1", "=A1 B1", "=A1++B1", "=A1*B1", "=-5", "=(A1)")) {
            assertThrows(FormulaException.class, () -> sheet.set("C1", formula), formula);
        }
        assertEquals("", sheet.contents("C1"));
    }

    @Test
    @DisplayName("a formula naming an invalid cell is refused")
    void invalidCellInFormula() {
        assertThrows(FormulaException.class, () -> sheet.set("C1", "=a1+1"));
        assertThrows(FormulaException.class, () -> sheet.set("C1", "=A0+1"));
    }

    @Test
    @DisplayName("text that is neither a number nor a formula is refused")
    void neitherNumberNorFormula() {
        assertThrows(IllegalArgumentException.class, () -> sheet.set("C1", "A1+B1"));
    }

    @Test
    @DisplayName("replacing a formula with a number stops it following its old cells")
    void formulaReplacedByNumber() {
        sheet.set("A1", "1");
        sheet.set("B1", "=A1+1");
        sheet.set("B1", "50");

        sheet.set("A1", "9");

        assertEquals(50, sheet.get("B1"));
    }

    @Test
    @DisplayName("clearing a cell makes the formulas that used it see 0")
    void clearingAnInput() {
        sheet.set("A1", "6");
        sheet.set("B1", "=A1+1");

        sheet.set("A1", "");

        assertEquals(1, sheet.get("B1"));
    }

    @Test
    @DisplayName("a chain of twenty formulas follows a change at its start")
    void longChain() {
        sheet.set("A1", "0");
        for (int row = 2; row <= 20; row++) {
            sheet.set("A" + row, "=A" + (row - 1) + "+1");
        }

        sheet.set("A1", "100");

        assertEquals(119, sheet.get("A20"));
    }

    @Test
    @DisplayName("a parsed formula works with any source of cell values")
    void parserIsIndependent() {
        long value = FormulaParser.parse("=X1-Y1+2").evaluate(cell -> cell.equals("X1") ? 10 : 3);

        assertEquals(9, value);
    }
}
