package spreadsheet.formula;

import java.util.Set;
import java.util.function.ToLongFunction;
import java.util.regex.Pattern;

/** A cell named in a formula, such as the A1 in "=A1+3": a leaf whose value is that cell's value. */
public record CellRef(String cell) implements Expression {
    private static final Pattern CELL_NAME = Pattern.compile("[A-Z]+[1-9][0-9]*");

    public CellRef {
        requireCellName(cell);
    }

    @Override
    public long evaluate(ToLongFunction<String> cellValues) {
        return cellValues.applyAsLong(cell);
    }

    @Override
    public Set<String> references() {
        return Set.of(cell);
    }

    /** Whether the text is a cell name: capital letters, then a row number from 1. */
    public static boolean isCellName(String text) {
        return text != null && CELL_NAME.matcher(text).matches();
    }

    /** Throws IllegalArgumentException unless the text is a cell name. */
    public static void requireCellName(String text) {
        if (!isCellName(text)) {
            throw new IllegalArgumentException("A cell name is capital letters and a row from 1, such as A1, not " + text);
        }
    }
}
