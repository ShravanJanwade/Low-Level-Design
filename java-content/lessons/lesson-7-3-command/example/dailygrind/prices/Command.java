package dailygrind.prices;

/** A request turned into an object: it can run, reverse itself, and describe itself for the log. */
public interface Command {
    void execute();

    /** Reverses what execute did, using what the command saved when it ran. */
    void undo();

    String description();
}
