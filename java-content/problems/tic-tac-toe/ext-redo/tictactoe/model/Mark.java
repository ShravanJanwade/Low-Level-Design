package tictactoe.model;

/** The two marks a player can place. Leave this file as it is. */
public enum Mark {
    X,
    O;

    /** The other player's mark. */
    public Mark opponent() {
        return this == X ? O : X;
    }
}
