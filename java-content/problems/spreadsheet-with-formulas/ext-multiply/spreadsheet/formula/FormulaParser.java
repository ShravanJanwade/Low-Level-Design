package spreadsheet.formula;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import spreadsheet.exception.FormulaException;

/**
 * Turns formula text such as "=(A1+2)*B2" into a tree of Expression objects. One method per rule of
 * the grammar, so * binds tighter than + and -, and brackets group:
 * sum = product (("+" | "-") product)*, product = operand ("*" operand)*, operand = number | cell | "(" sum ")".
 */
public final class FormulaParser {
    private static final Pattern TOKEN = Pattern.compile("\\s*([A-Za-z0-9]+|[-+*()])\\s*");
    private static final Pattern DIGITS = Pattern.compile("[0-9]+");

    private final String formula;
    private final List<String> tokens;
    private int next;

    private FormulaParser(String formula) {
        this.formula = formula;
        this.tokens = tokens(formula);
    }

    /** Parses "=" followed by numbers, cell names, + - * and brackets. */
    public static Expression parse(String formula) {
        Objects.requireNonNull(formula, "formula");
        if (!formula.startsWith("=")) {
            throw new FormulaException(formula, "a formula starts with =");
        }
        FormulaParser parser = new FormulaParser(formula);
        Expression tree = parser.sum();
        if (parser.next < parser.tokens.size()) {
            throw new FormulaException(formula, "unexpected " + parser.tokens.get(parser.next));
        }
        return tree;
    }

    private Expression sum() {
        Expression tree = product();
        while (nextIs("+") || nextIs("-")) {
            Operator operator = Operator.of(tokens.get(next++)).orElseThrow();
            tree = new BinaryOperation(operator, tree, product());
        }
        return tree;
    }

    private Expression product() {
        Expression tree = operand();
        while (nextIs("*")) {
            next++;
            tree = new BinaryOperation(Operator.TIMES, tree, operand());
        }
        return tree;
    }

    private Expression operand() {
        if (next >= tokens.size()) {
            throw new FormulaException(formula, "it ends where a value should be");
        }
        String token = tokens.get(next++);
        if (token.equals("(")) {
            Expression inside = sum();
            if (!nextIs(")")) {
                throw new FormulaException(formula, "a bracket is never closed");
            }
            next++;
            return inside;
        }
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
        throw new FormulaException(formula, token + " is neither a whole number nor a cell name");
    }

    private boolean nextIs(String symbol) {
        return next < tokens.size() && tokens.get(next).equals(symbol);
    }

    /** Splits the text after "=" into values, operators and brackets, ignoring spaces. */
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
}
