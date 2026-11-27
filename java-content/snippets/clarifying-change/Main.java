import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class Main {
    static final int[] COINS = {25, 10, 5};

    /** Greedy change from a limited supply of each coin: always take the biggest coin that still fits. */
    static Optional<List<Integer>> change(int amount, int[] supply) {
        int[] left = supply.clone();
        List<Integer> given = new ArrayList<>();
        for (int i = 0; i < COINS.length; i++) {
            while (amount >= COINS[i] && left[i] > 0) {
                amount -= COINS[i];
                left[i]--;
                given.add(COINS[i]);
            }
        }
        return amount == 0 ? Optional.of(given) : Optional.empty();
    }

    public static void main(String[] args) {
        int[][] supplies = {{9, 9, 9}, {1, 3, 0}, {0, 3, 0}};
        for (int[] supply : supplies) {
            System.out.println(change(30, supply).map(Object::toString).orElse("cannot make change"));
        }
    }
}
