import java.util.function.Function;

public class Main {
    public static void main(String[] args) {
        Function<Long, Long> addTax = cents -> cents * 110 / 100;
        Function<Long, Long> takeCoupon = cents -> cents - 50;
        System.out.println(addTax.andThen(takeCoupon).apply(500L));
        System.out.println(addTax.compose(takeCoupon).apply(500L));
    }
}
