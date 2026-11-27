import java.util.ArrayList;
import java.util.List;

public class Main {
    static final class Drink {
        private final List<String> syrups;

        private Drink(Builder builder) {
            this.syrups = builder.syrups;
        }

        List<String> syrups() {
            return syrups;
        }
    }

    static final class Builder {
        private final List<String> syrups = new ArrayList<>();

        Builder syrup(String syrup) {
            syrups.add(syrup);
            return this;
        }

        Drink build() {
            return new Drink(this);
        }
    }

    public static void main(String[] args) {
        Builder builder = new Builder().syrup("vanilla");
        Drink first = builder.build();
        Drink second = builder.syrup("caramel").build();
        System.out.println(first.syrups());
        System.out.println(second.syrups());
        System.out.println(first == second);
    }
}
