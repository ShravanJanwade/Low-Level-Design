package dailygrind.training;

/** Reviews one card six times, with one miss, and prints when it comes back each time. */
public class Main {
    public static void main(String[] args) {
        RecipeCard card = new RecipeCard("How many espresso shots go in a flat white?");
        boolean[] answers = {true, true, false, true, true, true};

        for (boolean knewIt : answers) {
            int days = card.review(knewIt);
            String result = knewIt ? "Knew it" : "Missed it";
            System.out.println(result + ": back in " + days + (days == 1 ? " day" : " days"));
        }
        System.out.println("Reached a week: " + card.reachedAWeek());
    }
}
