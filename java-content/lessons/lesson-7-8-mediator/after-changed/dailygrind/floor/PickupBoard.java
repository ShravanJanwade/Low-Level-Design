package dailygrind.floor;

import java.util.ArrayList;
import java.util.List;

/** The board customers watch for their number. */
public final class PickupBoard {
    private final List<Integer> ready = new ArrayList<>();

    public void show(int number) {
        ready.add(number);
    }

    public String display() {
        return "board: ready " + ready;
    }
}
