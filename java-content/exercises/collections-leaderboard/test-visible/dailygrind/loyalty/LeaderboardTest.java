package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Leaderboard")
class LeaderboardTest {
    @Test
    @DisplayName("top lists customers from most points to fewest")
    void mostPointsFirst() {
        Leaderboard board = new Leaderboard();
        board.addPoints("Ana", 30);
        board.addPoints("Ben", 50);
        board.addPoints("Cy", 40);
        assertEquals(List.of("Ben", "Cy", "Ana"), board.top(3));
    }

    @Test
    @DisplayName("top returns only as many customers as asked for")
    void onlyAsMany() {
        Leaderboard board = new Leaderboard();
        board.addPoints("Ana", 30);
        board.addPoints("Ben", 50);
        board.addPoints("Cy", 40);
        assertEquals(List.of("Ben", "Cy"), board.top(2));
    }

    @Test
    @DisplayName("points from several visits add up")
    void pointsAddUp() {
        Leaderboard board = new Leaderboard();
        board.addPoints("Ana", 10);
        board.addPoints("Ben", 20);
        board.addPoints("Ana", 15);
        assertEquals(List.of("Ana", "Ben"), board.top(2));
    }

    @Test
    @DisplayName("ties are broken alphabetically by name")
    void tiesByName() {
        Leaderboard board = new Leaderboard();
        board.addPoints("Dee", 20);
        board.addPoints("Ben", 20);
        board.addPoints("Cy", 20);
        assertEquals(List.of("Ben", "Cy", "Dee"), board.top(3));
    }

    @Test
    @DisplayName("removeBelow drops the customers under the minimum")
    void removeBelow() {
        Leaderboard board = new Leaderboard();
        board.addPoints("Ana", 5);
        board.addPoints("Ben", 50);
        board.addPoints("Cy", 8);
        board.addPoints("Dee", 12);
        board.removeBelow(10);
        assertEquals(List.of("Ben", "Dee"), board.top(10));
        assertEquals(0, board.pointsOf("Ana"));
    }
}
