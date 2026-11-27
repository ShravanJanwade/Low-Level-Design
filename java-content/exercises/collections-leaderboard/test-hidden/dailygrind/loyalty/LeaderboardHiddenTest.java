package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Leaderboard, hidden cases")
class LeaderboardHiddenTest {
    @Test
    @DisplayName("asking for more customers than exist returns them all")
    void moreThanExist() {
        Leaderboard board = new Leaderboard();
        board.addPoints("Ana", 30);
        board.addPoints("Ben", 50);
        assertEquals(List.of("Ben", "Ana"), board.top(5));
    }

    @Test
    @DisplayName("top(0) returns an empty list")
    void topZero() {
        Leaderboard board = new Leaderboard();
        board.addPoints("Ana", 30);
        assertTrue(board.top(0).isEmpty());
    }

    @Test
    @DisplayName("a negative count is rejected")
    void negativeCount() {
        Leaderboard board = new Leaderboard();
        assertThrows(IllegalArgumentException.class, () -> board.top(-1));
    }

    @Test
    @DisplayName("calling top twice gives the same answer")
    void topDoesNotChangeTheBoard() {
        Leaderboard board = new Leaderboard();
        board.addPoints("Ana", 30);
        board.addPoints("Ben", 50);
        board.addPoints("Cy", 40);
        List<String> first = board.top(3);
        assertEquals(first, board.top(3));
    }

    @Test
    @DisplayName("ten customers are ranked in full order")
    void fullOrder() {
        Leaderboard board = new Leaderboard();
        int[] scores = {12, 90, 33, 47, 5, 61, 28, 74, 19, 56};
        List<String> expected = List.of("C1", "C7", "C5", "C9", "C3", "C2", "C6", "C8", "C0", "C4");
        for (int i = 0; i < scores.length; i++) {
            board.addPoints("C" + i, scores[i]);
        }
        assertEquals(expected, board.top(10));
    }

    @Test
    @DisplayName("removeBelow keeps a customer exactly at the minimum")
    void keepsTheMinimum() {
        Leaderboard board = new Leaderboard();
        board.addPoints("Ana", 10);
        board.removeBelow(10);
        assertEquals(10, board.pointsOf("Ana"));
    }

    @Test
    @DisplayName("removeBelow on a hundred customers does not throw")
    void removeManyCustomers() {
        Leaderboard board = new Leaderboard();
        List<String> keep = new ArrayList<>();
        for (int i = 0; i < 100; i++) {
            String name = "Customer" + (100 + i);
            board.addPoints(name, i % 2 == 0 ? 3 : 30);
            if (i % 2 != 0) {
                keep.add(name);
            }
        }
        board.removeBelow(10);
        assertEquals(keep, board.top(100));
    }

    @Test
    @DisplayName("an unknown customer has 0 points")
    void unknownCustomer() {
        assertEquals(0, new Leaderboard().pointsOf("Zed"));
    }
}
