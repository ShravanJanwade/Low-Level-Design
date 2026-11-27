package spreadsheet.formula;

import java.util.Arrays;
import java.util.Optional;
import java.util.function.LongBinaryOperator;

/** The operators a formula can use, each with the symbol it is written as and the arithmetic it does. */
public enum Operator {
    PLUS("+", (left, right) -> left + right),
    MINUS("-", (left, right) -> left - right),
    TIMES("*", (left, right) -> left * right);

    private final String symbol;
    private final LongBinaryOperator arithmetic;

    Operator(String symbol, LongBinaryOperator arithmetic) {
        this.symbol = symbol;
        this.arithmetic = arithmetic;
    }

    public long apply(long left, long right) {
        return arithmetic.applyAsLong(left, right);
    }

    /** The operator written as this symbol, if there is one. */
    public static Optional<Operator> of(String symbol) {
        return Arrays.stream(values()).filter(operator -> operator.symbol.equals(symbol)).findFirst();
    }
}
