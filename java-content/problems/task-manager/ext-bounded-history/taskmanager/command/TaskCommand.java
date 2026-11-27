package taskmanager.command;

/** One change to the tasks, as an object: it can be done, undone and done again. Leave this file as it is. */
public interface TaskCommand {
    /** Makes the change. Runs the first time, and again on redo. */
    void execute();

    /** Reverses exactly what execute did. */
    void undo();

    /** One line for the activity log, such as: completed T1 */
    String description();
}
