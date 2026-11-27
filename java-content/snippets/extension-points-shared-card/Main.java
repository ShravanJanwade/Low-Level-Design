import java.util.Map;
import java.util.function.Supplier;

public class Main {
    static class StampCard {
        private int stamps;

        void stamp() {
            stamps++;
        }

        int stamps() {
            return stamps;
        }
    }

    public static void main(String[] args) {
        Map<String, StampCard> cards = Map.of("classic", new StampCard());
        StampCard maya = cards.get("classic");
        StampCard sam = cards.get("classic");
        maya.stamp();
        sam.stamp();
        System.out.println(maya.stamps() + " " + sam.stamps());

        Map<String, Supplier<StampCard>> makers = Map.of("classic", StampCard::new);
        StampCard ada = makers.get("classic").get();
        StampCard ben = makers.get("classic").get();
        ada.stamp();
        ben.stamp();
        System.out.println(ada.stamps() + " " + ben.stamps());
    }
}
