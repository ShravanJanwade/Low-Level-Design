package dailygrind.orders;

/** Moves one order along with the enum. The payment would have to live somewhere else. */
public class Main {
    public static void main(String[] args) {
        Stage stage = Stage.PLACED;
        stage = stage.pay();
        stage = stage.bump();
        System.out.println(stage);
        try {
            stage.cancel();
        } catch (IllegalStateException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}
