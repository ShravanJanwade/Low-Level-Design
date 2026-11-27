package dailygrind.sizes;

/** Prints the latte row of the menu board. */
public class Main {
    public static void main(String[] args) {
        new MenuBoard().lines("Latte", 400).forEach(System.out::println);
    }
}
