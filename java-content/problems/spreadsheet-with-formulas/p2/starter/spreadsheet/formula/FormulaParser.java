package spreadsheet.formula;

/** Turns formula text such as "=A1+B2-3" into a tree of Expression objects. */
public final class FormulaParser {
    private FormulaParser() {}

    /** Parses "=" followed by whole numbers and cell names joined by + and -, read left to right. */
    public static Expression parse(String formula) {
        throw new UnsupportedOperationException("Part 2: split the formula into values and operators, then build the tree");
    }
}
