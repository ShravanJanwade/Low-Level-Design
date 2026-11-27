package spreadsheet.formula;

import java.util.Set;
import java.util.function.ToLongFunction;

/** A whole number written in a formula, such as the 3 in "=A1+3": a leaf of the expression tree. */
public record Constant(long value) implements Expression {
    @Override
    public long evaluate(ToLongFunction<String> cellValues) {
        return value;
    }

    @Override
    public Set<String> references() {
        return Set.of();
    }
}
