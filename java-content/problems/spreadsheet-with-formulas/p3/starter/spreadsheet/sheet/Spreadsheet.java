package spreadsheet.sheet;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import spreadsheet.formula.CellRef;
import spreadsheet.formula.Constant;
import spreadsheet.formula.Expression;
import spreadsheet.formula.FormulaParser;

/** A grid of cells named like A1. A cell holds a whole number or a formula, and an empty cell reads as 0. */
public final class Spreadsheet {
    private final Map<String, Cell> cells = new HashMap<>();

    public Spreadsheet() {}

    /** Part 3: a sheet that tells the listener about every formula it evaluates. */
    public Spreadsheet(RecalcListener listener) {
        throw new UnsupportedOperationException("Part 3: keep the listener and call it for every formula you evaluate");
    }

    /** Stores a number or a formula in the cell, or clears the cell when the input is empty. */
    public void set(String cell, String input) {
        CellRef.requireCellName(cell);
        Objects.requireNonNull(input, "input");
        if (input.isEmpty()) {
            cells.remove(cell);
            return;
        }
        cells.put(cell, new Cell(input, parse(cell, input)));
    }

    /** The cell's value, working out any formula from the values it reads; an empty cell reads as 0. */
    public long get(String cell) {
        CellRef.requireCellName(cell);
        Cell found = cells.get(cell);
        return found == null ? 0 : found.expression().evaluate(this::get);
    }

    /** Exactly what was set in the cell, or "" for an empty cell. */
    public String contents(String cell) {
        CellRef.requireCellName(cell);
        Cell found = cells.get(cell);
        return found == null ? "" : found.contents();
    }

    /** A formula becomes an expression tree once, when it is set; anything else must be a whole number. */
    private static Expression parse(String cell, String input) {
        if (input.startsWith("=")) {
            return FormulaParser.parse(input);
        }
        try {
            return new Constant(Long.parseLong(input));
        } catch (NumberFormatException notANumber) {
            throw new IllegalArgumentException(cell + " needs a whole number or a formula, not " + input);
        }
    }
}
