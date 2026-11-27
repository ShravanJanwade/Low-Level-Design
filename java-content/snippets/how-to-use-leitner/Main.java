import java.util.List;

public class Main {
    static final List<Integer> INTERVAL_DAYS = List.of(1, 2, 4, 7, 15, 30);

    public static void main(String[] args) {
        int box = 1;
        boolean[] answers = {true, true, true, false, true, true};
        for (boolean knewIt : answers) {
            box = knewIt ? Math.min(box + 1, INTERVAL_DAYS.size()) : 1;
        }
        System.out.println(box);
        System.out.println(INTERVAL_DAYS.get(box - 1));
    }
}
