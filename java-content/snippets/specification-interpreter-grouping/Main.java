import java.util.function.Predicate;

public class Main {
    record Bean(String origin, long priceCents, boolean inStock) {}

    public static void main(String[] args) {
        Predicate<Bean> cheap = bean -> bean.priceCents() < 2_000;
        Predicate<Bean> kenyan = bean -> bean.origin().equals("Kenya");
        Predicate<Bean> inStock = Bean::inStock;

        Bean bean = new Bean("Brazil", 1_500, false);
        System.out.println(cheap.or(kenyan).and(inStock).test(bean));
        System.out.println(cheap.or(kenyan.and(inStock)).test(bean));
    }
}
