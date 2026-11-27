package snakeandladder.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Arrays;
import java.util.Iterator;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakeandladder.dice.Dice;
import snakeandladder.dice.SumOfDice;
import snakeandladder.model.Board;

@DisplayName("Configurable boards and several dice, part 2")
class BoardBuilderTest {
    private static final List<String> PLAYERS = List.of("Ana", "Bo");

    @Test
    @DisplayName("a 30-cell board is won by landing exactly on 30")
    void smallBoardWin() {
        Board board = Board.builder(30).ladder(2, 28).build();
        Game game = new Game(board, rolls(2, 1, 2), PLAYERS);

        game.playTurn();
        game.playTurn();
        game.playTurn();

        assertEquals(30, board.size());
        assertEquals(Optional.of("Ana"), game.winner());
    }

    @Test
    @DisplayName("the builder puts snakes and ladders on a smaller board")
    void builderPlacesJumps() {
        Board board = Board.builder(30).ladder(4, 20).snake(5, 1).build();
        Game game = new Game(board, rolls(4, 5), PLAYERS);

        assertEquals(20, game.playTurn().to());
        assertEquals(1, game.playTurn().to());
    }

    @Test
    @DisplayName("any Cell can be placed on the board")
    void anyCell() {
        Board board = Board.builder(30).place(6, landedOn -> landedOn + 3).build();

        assertEquals(9, board.destinationFrom(6));
        assertEquals(7, board.destinationFrom(7));
    }

    @Test
    @DisplayName("several dice roll their sum")
    void sumOfDice() {
        Dice twoDice = new SumOfDice(List.of(rolls(3), rolls(4)));

        assertEquals(7, twoDice.roll());
    }

    @Test
    @DisplayName("a game with two dice moves a token by their sum")
    void gameWithTwoDice() {
        Game game = new Game(Board.builder(30).build(), new SumOfDice(List.of(rolls(3), rolls(4))), PLAYERS);

        assertEquals(7, game.playTurn().to());
    }

    private static Dice rolls(Integer... values) {
        Iterator<Integer> next = Arrays.asList(values).iterator();
        return next::next;
    }
}
