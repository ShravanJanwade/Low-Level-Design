import java.util.ArrayList;
import java.util.List;

public class Main {
    static final class Player {
        private int goals;

        void score() {
            goals++;
        }

        int goals() {
            return goals;
        }
    }

    static final class Team {
        private final List<Player> players;

        Team(List<Player> players) {
            this.players = new ArrayList<>(players);
        }

        void everyoneScores() {
            for (Player player : players) {
                player.score();
            }
        }
    }

    public static void main(String[] args) {
        Player ana = new Player();
        Team club = new Team(List.of(ana));
        Team country = new Team(List.of(ana));
        club.everyoneScores();
        country.everyoneScores();
        System.out.println(ana.goals());
    }
}
