package shop;

/** Demo of the cart. */
public class Main {
  public static void main(String[] args) {
    Cart cart = new Cart();
    cart.add(250);
    cart.add(175);
    System.out.println("Total: " + cart.totalCents());
  }
}
