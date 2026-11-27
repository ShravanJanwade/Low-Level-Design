package spreadsheet.formula;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import spreadsheet.exception.FormulaException;

@DisplayName("Multiplication and brackets")
class MultiplyTest {
    private static final Map<String, Long> CELLS = Map.of("A1", 3L, "B1", 4L);

    @Test
    @DisplayName("* binds tighter than + and -")
    void precedence() {
        assertEquals(11, evaluate("=A1+B1*2"));
        assertEquals(10, evaluate("=A1*B1-2"));
    }

    @Test
    @DisplayName("brackets group a sum before it is multiplied")
    void brackets() {
        assertEquals(14, evaluate("=(A1+B1)*2"));
        assertEquals(5, evaluate("=10-(A1+2)"));
    }

    @Test
    @DisplayName("an unclosed bracket or a missing value is refused")
    void malformed() {
        assertThrows(FormulaException.class, () -> FormulaParser.parse("=(A1+B1"));
        assertThrows(FormulaException.class, () -> FormulaParser.parse("=A1*"));
        assertThrows(FormulaException.class, () -> FormulaParser.parse("=A1)"));
    }

    private static long evaluate(String formula) {
        return FormulaParser.parse(formula).evaluate(cell -> CELLS.getOrDefault(cell, 0L));
    }
}
