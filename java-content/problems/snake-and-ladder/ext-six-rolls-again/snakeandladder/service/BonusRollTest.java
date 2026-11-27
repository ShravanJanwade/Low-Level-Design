package snakeandladder.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Arrays;
import java.util.Iterator;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakeandladder.dice.Dice;
import snakeandladder.model.Board;

@DisplayName("A six rolls again")
class BonusRollTest {
    @Test
    @DisplayName("a player who rolls a six plays again at once")
    void sixRollsAgain() {
        Game game = new Game(Board.builder(30).build(), rolls(6, 2), List.of("Ana", "Bo"));

        game.playTurn();

        assertEquals("Ana", game.currentPlayer());
        assertEquals(8, game.playTurn().to());
        assertEquals("Bo", game.currentPlayer());
    }

    private static Dice rolls(Integer... values) {
        Iterator<Integer> next = Arrays.asList(values).iterator();
        return next::next;
    }
}
