package dailygrind.edits;

/** The command: one change to an order that can be applied and reversed. */
public interface OrderEdit {
    void execute();

    /** Reverses what execute did, using what the edit saved when it ran. */
    void undo();

    String description();
}
