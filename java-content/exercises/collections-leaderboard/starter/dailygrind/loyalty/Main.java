package dailygrind.loyalty;

/** A week of the contest, then the month-end clean-up. */
public class Main {
    public static void main(String[] args) {
        Leaderboard board = new Leaderboard();
        board.addPoints("Ana", 30);
        board.addPoints("Ben", 50);
        board.addPoints("Cy", 30);
        board.addPoints("Dee", 5);
        board.addPoints("Ana", 15);

        for (String customer : board.top(3)) {
            System.out.println(customer + " " + board.pointsOf(customer));
        }
        board.removeBelow(10);
        System.out.println("After clean-up: " + board.top(10));
    }
}
