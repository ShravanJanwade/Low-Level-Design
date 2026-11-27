import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

public class Main {
    enum Size {
        SMALL,
        MEDIUM,
        LARGE
    }

    public static void main(String[] args) {
        Set<Size> soldOut = EnumSet.of(Size.LARGE, Size.SMALL);
        Map<Size, Integer> cups = new EnumMap<>(Size.class);
        cups.put(Size.LARGE, 12);
        cups.put(Size.SMALL, 40);
        cups.put(Size.LARGE, 9);
        System.out.println(soldOut);
        System.out.println(cups);
    }
}
