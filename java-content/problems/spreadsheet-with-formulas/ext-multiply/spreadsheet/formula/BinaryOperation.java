package spreadsheet.formula;

import java.util.Collections;
import java.util.Objects;
import java.util.Set;
import java.util.TreeSet;
import java.util.function.ToLongFunction;

/** Two expressions joined by an operator, such as A1+3: a branch of the tree whose children may be branches too. */
public record BinaryOperation(Operator operator, Expression left, Expression right) implements Expression {
    public BinaryOperation {
        Objects.requireNonNull(operator, "operator");
        Objects.requireNonNull(left, "left");
        Objects.requireNonNull(right, "right");
    }

    @Override
    public long evaluate(ToLongFunction<String> cellValues) {
        return operator.apply(left.evaluate(cellValues), right.evaluate(cellValues));
    }

    @Override
    public Set<String> references() {
        Set<String> cells = new TreeSet<>(left.references());
        cells.addAll(right.references());
        return Collections.unmodifiableSet(cells);
    }
}
