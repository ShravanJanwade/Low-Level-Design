package chess.command;

/** An action as an object, so it can be done now and taken back later. Leave this file as it is. */
public interface Command {
    void execute();

    void undo();
}
