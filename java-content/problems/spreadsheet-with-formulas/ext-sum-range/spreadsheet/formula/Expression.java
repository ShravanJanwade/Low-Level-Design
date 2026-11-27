package spreadsheet.formula;

import java.util.Set;
import java.util.function.ToLongFunction;

/** A parsed formula, or a part of one, that can work out its value and say which cells it reads. */
public interface Expression {
    /** The value, reading any cell it needs through cellValues. */
    long evaluate(ToLongFunction<String> cellValues);

    /** The names of the cells this expression reads. */
    Set<String> references();
}
