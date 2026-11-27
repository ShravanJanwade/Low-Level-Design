package snakeandladder.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Arrays;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakeandladder.dice.Dice;
import snakeandladder.model.Board;
import snakeandladder.model.Move;

@DisplayName("Game, part 1")
class GameTest {
    private static final List<String> PLAYERS = List.of("Ana", "Bo");

    @Test
    @DisplayName("players start at 0, move by their roll, and take turns in order")
    void turnsInOrder() {
        Game game = new Game(new Board(Map.of(), Map.of()), rolls(4, 5), PLAYERS);

        game.playTurn();
        game.playTurn();

        assertEquals(4, game.positionOf("Ana"));
        assertEquals(5, game.positionOf("Bo"));
        assertEquals("Ana", game.currentPlayer());
    }

    @Test
    @DisplayName("landing on a ladder's bottom climbs to its top")
    void ladderClimbs() {
        Game game = new Game(new Board(Map.of(), Map.of(3, 22)), rolls(3), PLAYERS);

        Move move = game.playTurn();

        assertEquals(new Move("Ana", 3, 0, 3, 22), move);
        assertEquals(22, game.positionOf("Ana"));
    }

    @Test
    @DisplayName("landing on a snake's head slides down to its tail")
    void snakeSlides() {
        Game game = new Game(new Board(Map.of(5, 1), Map.of()), rolls(5), PLAYERS);

        Move move = game.playTurn();

        assertEquals(5, move.landedOn());
        assertEquals(1, move.to());
    }

    @Test
    @DisplayName("a roll that would go past 100 is wasted, and the player stays put")
    void overshootIsWasted() {
        Game game = new Game(new Board(Map.of(), Map.of(2, 98)), rolls(2, 1, 3), PLAYERS);
        game.playTurn();
        game.playTurn();

        Move move = game.playTurn();

        assertEquals(new Move("Ana", 3, 98, 98, 98), move);
        assertEquals("Bo", game.currentPlayer());
    }

    @Test
    @DisplayName("landing exactly on 100 wins, and no turn is played after that")
    void exactLandingWins() {
        Game game = new Game(new Board(Map.of(), Map.of(2, 98)), rolls(2, 3, 2), PLAYERS);
        game.playTurn();
        game.playTurn();

        game.playTurn();

        assertEquals(Optional.of("Ana"), game.winner());
        assertEquals(true, game.isOver());
        assertThrows(IllegalStateException.class, game::playTurn);
    }

    /** Dice that roll exactly these numbers, in order. */
    static Dice rolls(Integer... values) {
        Iterator<Integer> next = Arrays.asList(values).iterator();
        return next::next;
    }
}
