package spreadsheet.sheet;

/** Hears the name of each formula cell the sheet evaluates, in the order it evaluates them. */
@FunctionalInterface
public interface RecalcListener {
    void evaluated(String cell);
}
