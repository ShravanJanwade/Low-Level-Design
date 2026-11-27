public class Main {
    public static void main(String[] args) {
        // Two tills, replayed one step at a time in the order the scheduler picked.
        int cups = 41;
        int frontRead = cups;
        int driveRead = cups;
        cups = frontRead + 1;
        cups = driveRead + 1;
        System.out.println("cups = " + cups);

        int croissants = 1;
        boolean frontSeesOne = croissants > 0;
        boolean driveSeesOne = croissants > 0;
        if (frontSeesOne) {
            croissants--;
        }
        if (driveSeesOne) {
            croissants--;
        }
        System.out.println("croissants = " + croissants);
    }
}
