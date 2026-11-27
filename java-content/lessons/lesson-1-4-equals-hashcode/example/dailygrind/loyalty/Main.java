package dailygrind.loyalty;

/** A barista types an id at the till; equal ids now find the same stamps. */
public class Main {
    public static void main(String[] args) {
        StampBook book = new StampBook();
        book.addStamp(new CustomerId("C-42")); // at sign-up
        book.addStamp(new CustomerId("C-42")); // typed at the till: a new object

        CustomerId typed = new CustomerId("C-42");
        System.out.println(book.stampsFor(typed));
        System.out.println(typed.equals(new CustomerId("C-42")));
        System.out.println(typed == new CustomerId("C-42"));
        System.out.println(typed);
    }
}
