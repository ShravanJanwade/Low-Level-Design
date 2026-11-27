package dailygrind.loyalty;

/** Today's flow reuses one CustomerId object; a typed id is a new object. */
public class Main {
    public static void main(String[] args) {
        StampBook book = new StampBook();
        CustomerId ana = new CustomerId("C-42"); // created once, at sign-up

        book.addStamp(ana);
        book.addStamp(ana);
        System.out.println(book.stampsFor(ana));

        CustomerId typedAtTill = new CustomerId("C-42"); // the change request
        System.out.println(book.stampsFor(typedAtTill));
    }
}
