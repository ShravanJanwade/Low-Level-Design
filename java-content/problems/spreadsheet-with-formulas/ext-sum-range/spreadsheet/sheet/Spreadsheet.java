package spreadsheet.sheet;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import spreadsheet.exception.CycleException;
import spreadsheet.formula.CellRef;
import spreadsheet.formula.Constant;
import spreadsheet.formula.Expression;
import spreadsheet.formula.FormulaParser;

/**
 * A grid of cells named like A1 holding numbers or formulas. Values are worked out when a cell
 * changes, only for the formulas that depend on it, so reading a cell costs one lookup.
 */
public final class Spreadsheet {
    private final Map<String, Cell> cells = new HashMap<>();
    private final Map<String, Long> values = new HashMap<>();
    private final DependencyGraph graph = new DependencyGraph();
    private final RecalcListener listener;

    public Spreadsheet() {
        this(cell -> { });
    }

    /** A sheet that tells the listener about every formula it evaluates. */
    public Spreadsheet(RecalcListener listener) {
        this.listener = Objects.requireNonNull(listener, "listener");
    }

    /** Stores a number or a formula in the cell, or clears it when the input is empty, then recalculates. */
    public void set(String cell, String input) {
        CellRef.requireCellName(cell);
        Objects.requireNonNull(input, "input");
        Cell next = input.isEmpty() ? null : new Cell(input, parse(cell, input));
        Set<String> reads = next == null ? Set.of() : next.expression().references();
        if (graph.wouldCycle(cell, reads)) {
            throw new CycleException(cell, input);
        }
        graph.setReads(cell, reads);
        if (next == null) {
            cells.remove(cell);
        } else {
            cells.put(cell, next);
        }
        recalculate(cell);
    }

    /** The cell's latest value; an empty cell reads as 0. Reading never evaluates anything. */
    public long get(String cell) {
        CellRef.requireCellName(cell);
        return values.getOrDefault(cell, 0L);
    }

    /** Exactly what was set in the cell, or "" for an empty cell. */
    public String contents(String cell) {
        CellRef.requireCellName(cell);
        Cell found = cells.get(cell);
        return found == null ? "" : found.contents();
    }

    /** Works out the changed cell, then each formula that depends on it, once, after its inputs. */
    private void recalculate(String changed) {
        for (String name : graph.recalculationOrder(changed)) {
            Cell cell = cells.get(name);
            if (cell == null) {
                values.remove(name);
                continue;
            }
            values.put(name, cell.expression().evaluate(this::get));
            if (cell.isFormula()) {
                listener.evaluated(name);
            }
        }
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
