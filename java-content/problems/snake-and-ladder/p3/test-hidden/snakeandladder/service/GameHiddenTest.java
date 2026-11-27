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

@DisplayName("Game, part 1, hidden cases")
class GameHiddenTest {
    private static final Board EMPTY = new Board(Map.of(), Map.of());

    @Test
    @DisplayName("a game needs at least two players")
    void twoPlayers() {
        assertThrows(IllegalArgumentException.class, () -> new Game(EMPTY, rolls(1), List.of("Ana")));
    }

    @Test
    @DisplayName("two players cannot share a name")
    void uniqueNames() {
        assertThrows(IllegalArgumentException.class, () -> new Game(EMPTY, rolls(1), List.of("Ana", "Ana")));
    }

    @Test
    @DisplayName("a snake must go down and a ladder must go up")
    void directions() {
        assertThrows(IllegalArgumentException.class, () -> new Board(Map.of(10, 20), Map.of()));
        assertThrows(IllegalArgumentException.class, () -> new Board(Map.of(), Map.of(20, 10)));
    }

    @Test
    @DisplayName("no snake or ladder may start on the last cell")
    void notOnTheLastCell() {
        assertThrows(IllegalArgumentException.class, () -> new Board(Map.of(100, 5), Map.of()));
    }

    @Test
    @DisplayName("a cell can hold only one snake or ladder")
    void oneJumpPerCell() {
        assertThrows(IllegalArgumentException.class, () -> new Board(Map.of(10, 2), Map.of(10, 30)));
    }

    @Test
    @DisplayName("a ladder that ends on 100 wins the game")
    void ladderToTheEnd() {
        Game game = new Game(new Board(Map.of(), Map.of(2, 100)), rolls(2), List.of("Ana", "Bo"));

        game.playTurn();

        assertEquals(Optional.of("Ana"), game.winner());
    }

    @Test
    @DisplayName("a jump never chains: a ladder that ends on a snake's head stops there")
    void noChains() {
        Game game = new Game(new Board(Map.of(10, 3), Map.of(2, 10)), rolls(2), List.of("Ana", "Bo"));

        assertEquals(10, game.playTurn().to());
    }

    @Test
    @DisplayName("a roll below 1 is refused, and the player keeps the turn")
    void badRoll() {
        Game game = new Game(EMPTY, rolls(0), List.of("Ana", "Bo"));

        assertThrows(IllegalStateException.class, game::playTurn);
        assertEquals("Ana", game.currentPlayer());
        assertEquals(0, game.positionOf("Ana"));
    }

    @Test
    @DisplayName("positionOf refuses a player who is not in the game")
    void unknownPlayer() {
        Game game = new Game(EMPTY, rolls(1), List.of("Ana", "Bo"));

        assertThrows(IllegalArgumentException.class, () -> game.positionOf("Cy"));
    }

    @Test
    @DisplayName("the turn comes back to the first player after everyone has rolled")
    void turnOrderWrapsAround() {
        Game game = new Game(EMPTY, rolls(1, 2, 3), List.of("Ana", "Bo", "Cy"));

        game.playTurn();
        game.playTurn();
        game.playTurn();

        assertEquals("Ana", game.currentPlayer());
        assertEquals(3, game.positionOf("Cy"));
    }

    private static Dice rolls(Integer... values) {
        Iterator<Integer> next = Arrays.asList(values).iterator();
        return next::next;
    }
}
