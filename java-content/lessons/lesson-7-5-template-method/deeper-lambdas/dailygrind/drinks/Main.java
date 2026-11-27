package dailygrind.drinks;

/** Two drinks from one final class, each built from a lambda and a flag. */
public class Main {
    public static void main(String[] args) {
        Recipe latte = new Recipe(() -> "pull a double shot", true);
        Recipe americano = new Recipe(() -> "pull a shot, add hot water", false);
        System.out.println(String.join(" > ", latte.make("Ana")));
        System.out.println(String.join(" > ", americano.make("Ben")));
    }
}
