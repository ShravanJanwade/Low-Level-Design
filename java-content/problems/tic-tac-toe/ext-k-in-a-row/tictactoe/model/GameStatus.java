package tictactoe.model;

/** Where a game stands: still being played, won by one mark, or drawn. Leave this file as it is. */
public enum GameStatus {
    IN_PROGRESS,
    X_WON,
    O_WON,
    DRAW;

    /** The status that means this mark has won. */
    public static GameStatus wonBy(Mark mark) {
        return mark == Mark.X ? X_WON : O_WON;
    }

    /** True once nobody may move any more. */
    public boolean isOver() {
        return this != IN_PROGRESS;
    }
}
