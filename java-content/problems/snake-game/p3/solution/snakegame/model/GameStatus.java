package snakegame.model;

/** Where a game stands. Leave this file as it is. */
public enum GameStatus {
    /** The snake is still moving. */
    RUNNING,
    /** The snake hit a wall or its own body. */
    CRASHED,
    /** The snake covers every cell, so no food is left. */
    WON;

    public boolean isOver() {
        return this != RUNNING;
    }
}
