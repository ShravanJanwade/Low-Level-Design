import java.util.ArrayList;
import java.util.List;

public class Main {
    static final class Line {
        private final String item;
        private int quantity;

        Line(String item, int quantity) {
            this.item = item;
            this.quantity = quantity;
        }

        @Override
        public String toString() {
            return quantity + " " + item;
        }
    }

    public static void main(String[] args) {
        List<Line> template = new ArrayList<>(List.of(new Line("croissants", 10)));
        List<Line> copy = new ArrayList<>(template);

        copy.get(0).quantity = 30;
        copy.add(new Line("coffees", 30));

        System.out.println(template);
        System.out.println(copy);
        System.out.println(template.get(0) == copy.get(0));
    }
}
