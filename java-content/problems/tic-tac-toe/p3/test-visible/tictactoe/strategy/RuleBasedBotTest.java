package tictactoe.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tictactoe.model.Mark;
import tictactoe.model.Player;
import tictactoe.model.Position;
import tictactoe.service.Game;

@DisplayName("RuleBasedBot, part 3")
class RuleBasedBotTest {
    private final RuleBasedBot bot = new RuleBasedBot();

    @Test
    @DisplayName("the bot takes a winning move when it has one")
    void takesTheWin() {
        Game game = game(0, 0, 1, 0, 2, 2, 1, 1, 2, 1);

        assertEquals(new Position(1, 2), bot.chooseMove(game.board(), Mark.O));
    }

    @Test
    @DisplayName("the bot blocks the opponent's winning move")
    void blocks() {
        Game game = game(0, 0, 1, 1, 0, 1);

        assertEquals(new Position(0, 2), bot.chooseMove(game.board(), Mark.O));
    }

    @Test
    @DisplayName("the bot takes the center of an empty 3x3 board")
    void takesTheCenter() {
        assertEquals(new Position(1, 1), bot.chooseMove(game().board(), Mark.X));
    }

    @Test
    @DisplayName("two bots playing each other reach the same final board every time")
    void deterministic() {
        String first = botAgainstBot();

        assertEquals(first, botAgainstBot());
        assertTrue(first.startsWith("O_WON"), "this bot cannot block two threats at once, so O wins: " + first);
    }

    private String botAgainstBot() {
        Game game = game();
        while (!game.status().isOver()) {
            game.playTurn(bot);
        }
        StringBuilder board = new StringBuilder(game.status().name());
        for (int row = 0; row < 3; row++) {
            for (int column = 0; column < 3; column++) {
                board.append(game.markAt(row, column).map(Mark::name).orElse("."));
            }
        }
        return board.toString();
    }

    /** A 3x3 game with these row and column pairs already played, X first. */
    private static Game game(int... cells) {
        Game game = new Game(new Player("Ana", Mark.X), new Player("Bot", Mark.O));
        for (int i = 0; i < cells.length; i += 2) {
            game.play(cells[i], cells[i + 1]);
        }
        return game;
    }
}
