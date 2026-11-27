public class Main {
    sealed interface Result permits Approved, Declined {}

    record Approved(long cents) implements Result {}

    record Declined(String reason) implements Result {}

    static String describe(Result result) {
        if (result instanceof Approved approved && approved.cents() > 1_000) {
            return "big " + approved.cents();
        }
        if (result instanceof Approved approved) {
            return "small " + approved.cents();
        }
        return "declined: " + ((Declined) result).reason();
    }

    public static void main(String[] args) {
        System.out.println(describe(new Approved(450)));
        System.out.println(describe(new Approved(1_200)));
        System.out.println(describe(new Declined("expired")));
        System.out.println(new Approved(450).equals(new Approved(450)));
    }
}
