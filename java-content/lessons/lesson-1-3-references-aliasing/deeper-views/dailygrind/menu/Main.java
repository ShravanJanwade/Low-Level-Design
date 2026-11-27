package dailygrind.menu;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

/** Views read through to the list behind them; copies stand on their own. */
public class Main {
    public static void main(String[] args) {
        List<String> board = new ArrayList<>(List.of("latte"));
        List<String> view = Collections.unmodifiableList(board);
        List<String> copy = List.copyOf(board);
        board.add("mocha");
        System.out.println("view: " + view);
        System.out.println("copy: " + copy);

        String[] specials = {"latte", "mocha"};
        List<String> asList = Arrays.asList(specials);
        asList.set(0, "flat white");
        System.out.println("array: " + specials[0]);
    }
}
