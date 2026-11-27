package chess.strategy;

import chess.service.Game;

/** A computer player: picks one legal move for the side to move, using only the game's public methods. */
public interface MoveChooser {
    Move choose(Game game);
}
