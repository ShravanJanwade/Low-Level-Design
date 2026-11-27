package tictactoe.command;

/** An action as an object, so it can be done now and undone later. Leave this file as it is. */
public interface Command {
    void execute();

    void undo();
}
