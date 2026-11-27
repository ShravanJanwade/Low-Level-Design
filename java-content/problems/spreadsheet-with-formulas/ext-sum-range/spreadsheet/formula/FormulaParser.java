package spreadsheet.formula;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import spreadsheet.exception.FormulaException;

/** Turns formula text such as "=A1+SUM(B1:B3)-3" into a tree of Expression objects. */
public final class FormulaParser {
    private static final Pattern TOKEN = Pattern.compile("\\s*(SUM\\([^)]*\\)|[A-Za-z0-9]+|[+-])\\s*");
    private static final Pattern DIGITS = Pattern.compile("[0-9]+");
    private static final Pattern SUM = Pattern.compile("SUM\\(\\s*([A-Z0-9]+)\\s*:\\s*([A-Z0-9]+)\\s*\\)");

    private FormulaParser() {}

    /** Parses "=" followed by whole numbers and cell names joined by + and -, read left to right. */
    public static Expression parse(String formula) {
        Objects.requireNonNull(formula, "formula");
        if (!formula.startsWith("=")) {
            throw new FormulaException(formula, "a formula starts with =");
        }
        List<String> tokens = tokens(formula);
        if (tokens.size() % 2 == 0) {
            throw new FormulaException(formula, "values and the + or - between them must take turns");
        }
        Expression tree = operand(tokens.get(0), formula);
        for (int i = 1; i < tokens.size(); i += 2) {
            String symbol = tokens.get(i);
            Operator operator = Operator.of(symbol)
                    .orElseThrow(() -> new FormulaException(formula, "expected + or - but found " + symbol));
            tree = new BinaryOperation(operator, tree, operand(tokens.get(i + 1), formula));
        }
        return tree;
    }

    /** Splits the text after "=" into values and operators, ignoring spaces. */
    private static List<String> tokens(String formula) {
        List<String> tokens = new ArrayList<>();
        Matcher matcher = TOKEN.matcher(formula);
        int at = 1;
        while (at < formula.length()) {
            if (!matcher.find(at) || matcher.start() != at) {
                throw new FormulaException(formula, "unexpected character at position " + at);
            }
            tokens.add(matcher.group(1));
            at = matcher.end();
        }
        return tokens;
    }

    /** A leaf of the tree: a whole number, the name of a cell, or the SUM of a range of cells. */
    private static Expression operand(String token, String formula) {
        if (DIGITS.matcher(token).matches()) {
            try {
                return new Constant(Long.parseLong(token));
            } catch (NumberFormatException tooLarge) {
                throw new FormulaException(formula, token + " is too large");
            }
        }
        if (CellRef.isCellName(token)) {
            return new CellRef(token);
        }
        Matcher range = SUM.matcher(token);
        if (range.matches() && CellRef.isCellName(range.group(1)) && CellRef.isCellName(range.group(2))) {
            return new SumRange(range.group(1), range.group(2));
        }
        throw new FormulaException(formula, token + " is not a whole number, a cell name or a SUM of a range");
    }
}
