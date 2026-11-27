package tictactoe;

import tictactoe.exception.InvalidMoveException;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;
import tictactoe.model.Position;
import tictactoe.service.Game;
import tictactoe.strategy.MoveStrategy;
import tictactoe.strategy.RuleBasedBot;

/** Runs all three parts: a 3x3 game, a 4x4 game that needs four in a row, then Ana against the bot with undo. */
public final class Main {

    public static void main(String[] args) {
        Player ana = new Player("Ana", Mark.X);

        System.out.println("Ana (X) and Bo (O) on a 3x3 board");
        Game small = new Game(ana, new Player("Bo", Mark.O));
        playAll(small, 1, 1, 0, 1, 0, 1, 0, 0, 2, 1, 2, 2);
        finish(small);

        System.out.println("A 4x4 board, where three in a row is not enough");
        Game big = new Game(4, ana, new Player("Bo", Mark.O));
        playAll(big, 0, 0, 1, 0, 0, 1, 1, 1, 0, 2, 1, 2, 0, 3);
        finish(big);

        System.out.println("Ana (X) against the bot (O), with undo");
        Game versusBot = new Game(ana, new Player("Bot", Mark.O));
        MoveStrategy bot = new RuleBasedBot();
        play(versusBot, 0, 0);
        botTurn(versusBot, bot);
        play(versusBot, 0, 1);
        botTurn(versusBot, bot);
        versusBot.undo();
        versusBot.undo();
        System.out.println("Ana takes back the last two moves, the bot's block and her own");
        play(versusBot, 2, 2);
        botTurn(versusBot, bot);
        play(versusBot, 2, 0);
        botTurn(versusBot, bot);
        finish(versusBot);
    }

    private static void playAll(Game game, int... cells) {
        for (int i = 0; i < cells.length; i += 2) {
            play(game, cells[i], cells[i + 1]);
        }
    }

    private static void play(Game game, int row, int column) {
        String who = game.currentPlayer().name();
        try {
            GameStatus status = game.play(row, column);
            System.out.println(who + " plays " + row + "," + column + ": " + status);
        } catch (InvalidMoveException refused) {
            System.out.println(who + " tries " + row + "," + column + ": " + refused.getMessage());
        }
    }

    /** Lets the bot choose, remembering its choice so the demo can print it. */
    private static void botTurn(Game game, MoveStrategy bot) {
        Position[] chosen = new Position[1];
        GameStatus status = game.playTurn((board, mark) -> chosen[0] = bot.chooseMove(board, mark));
        System.out.println("Bot plays " + chosen[0].row() + "," + chosen[0].column() + ": " + status);
    }

    private static void finish(Game game) {
        for (int row = 0; row < game.size(); row++) {
            StringBuilder line = new StringBuilder();
            for (int column = 0; column < game.size(); column++) {
                line.append(column == 0 ? "" : " ").append(game.markAt(row, column).map(Mark::name).orElse("."));
            }
            System.out.println(line);
        }
        System.out.println("Winner: " + game.winner().map(Player::name).orElse("nobody"));
    }
}
