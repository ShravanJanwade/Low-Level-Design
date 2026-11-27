import java.util.ArrayList;
import java.util.List;

public class Main {
    static final class Line {
        int quantity;

        Line(int quantity) {
            this.quantity = quantity;
        }
    }

    record FixedLine(int quantity) {
        FixedLine withQuantity(int newQuantity) {
            return new FixedLine(newQuantity);
        }
    }

    public static void main(String[] args) {
        List<Line> monday = new ArrayList<>(List.of(new Line(1)));
        List<Line> tuesday = new ArrayList<>(monday);
        tuesday.get(0).quantity = 3;
        System.out.println("mutable: monday " + monday.get(0).quantity + ", tuesday " + tuesday.get(0).quantity);

        List<FixedLine> mon = new ArrayList<>(List.of(new FixedLine(1)));
        List<FixedLine> tue = new ArrayList<>(mon);
        tue.set(0, tue.get(0).withQuantity(3));
        System.out.println("immutable: monday " + mon.get(0).quantity() + ", tuesday " + tue.get(0).quantity());
    }
}
