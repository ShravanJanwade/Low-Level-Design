import java.util.function.LongUnaryOperator;

public class Main {
    public static void main(String[] args) {
        LongUnaryOperator dollarOff = cents -> cents - 100;
        LongUnaryOperator twentyPercentOff = cents -> cents * 80 / 100;
        long cart = 1_000;

        System.out.println(twentyPercentOff.applyAsLong(dollarOff.applyAsLong(cart)));
        System.out.println(dollarOff.applyAsLong(twentyPercentOff.applyAsLong(cart)));
        System.out.println(Math.min(dollarOff.applyAsLong(cart), twentyPercentOff.applyAsLong(cart)));
    }
}
